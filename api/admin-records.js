// GET /api/admin-records — password-protected search records for the admin page.
// Auth: x-admin-password header checked against ADMIN_PASSWORD (timing-safe).
// ?action=status is public and only reports whether setup is complete.
// v3.0 公開 action（在管理員密碼檢查之前處理，皆限流、優雅降級）：
//   market / listings / wants / ratings / namecheck / item
// v4.0 公開 action：sellers / discussions / discussion / price-history /
//   record-prices(POST) / similar / rankings / site-settings / user-page /
//   suggest。v4.0 管理員 action（密碼驗證後）：reports / report-resolve /
//   blacklist / tickets / ticket-resolve / site-settings-admin / backup /
//   analytics。v5.2 公開 action：daily-report（行情日報，依台北日期
//   聚合 listings/trades/offers/search_logs/price_history，無資料誠實
//   回 null，不編造）。v5.1 管理員 action：stats / trend / detail / export / cleanup
//   （搜尋紀錄儀表板；位置為 Vercel IP 地理標頭的城市級約略位置，
//   欄位未建時降級舊欄位）。表未建時公開回 configured:false 200，管理寫入回 503
//   提示執行 supabase-v4.sql。
// 市集表格（listings/wants/ratings）未建立或 Supabase 未設定時回
// {configured:false,...} HTTP 200，絕不讓公開頁面壞掉。
import { sendJson, ipHash, rateHit, ratePeek, passwordOk, readJson, supabase, supabaseConfigured, adminConfigured } from './_records.js';
import { jfetch, pool, rolimons, roliInfo } from '../lib/roblox.mjs';
import {
  THIRDPARTY_CHECKED_AT, GAMEPASS_THIRDPARTY, TOYCODE_PRICES_USD,
  AGE_VALUE_TABLE, MARKETPLACE_SOURCES, ROBUX_MARKET_USD_PER_1000,
} from '../lib/thirdparty-data.mjs';
import { estimateAccounts } from '../lib/valuation.mjs';

const publicRateOk = (req, action, max) => !rateHit(`pub:${action}:` + ipHash(req), max, 60000);
const tooMany = res => sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
// PostgREST ilike 關鍵字清理（與後台搜尋相同規則，另去掉 * 萬用字元）
const cleanKeyword = v => String(v || '').trim().slice(0, 60).replace(/[%(),*]/g, ''); // 保留底線：username 含底線，ilike 中雖為單字元萬用但不會注入
const lower = v => String(v || '').trim().toLowerCase();
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_READY = { configured: false, error: '資料表尚未建立，請站長執行 supabase-v4.sql' };
// 只有表真的不存在才回 503 未設定；其他 DB 錯誤回可重試 502，不誤報（同 user-data v4.0.1 原則）
function isMissingTable(r) {
  const code = r?.body?.code;
  if (code === 'PGRST205' || code === '42P01') return true;
  const msg = String(r?.body?.message || '');
  return r?.status === 404 && /schema cache|relation .* does not exist|could not find the table/i.test(msg);
}
function adminDbFail(res, r, ctx) {
  console.error('[admin-records]', ctx || 'db', 'status=' + (r?.status ?? '?'),
    'code=' + (r?.body?.code || '-'), String(r?.body?.message || '').slice(0, 200));
  if (isMissingTable(r)) return sendJson(res, 503, NOT_READY);
  return sendJson(res, 502, { error: '操作失敗，請稍後再試一次。', retryable: true });
}

// 公開刊登形狀（與 user-data 一致）；本站估價實時重算，不回存的舊值
function publicListing(l) {
  return {
    id: l.id, seller_username: l.seller_username,
    seller_roblox_user_id: l.seller_roblox_user_id ?? null,
    account_username: l.account_username, title: l.title, price_twd: l.price_twd,
    description: l.description, contact: l.contact, created_at: l.created_at,
    status: l.status,
    ownership_verified: lower(l.account_username) === lower(l.seller_username),
    listing_type: l.listing_type || 'sale',
    auction_ends_at: l.auction_ends_at ?? null,
    expires_at: l.expires_at ?? null,
    promoted_until: l.promoted_until ?? null,
    video_url: l.video_url ?? null,
    anomaly: l.anomaly ?? null,
    estimate_twd: null, estimate_pending: true,
  };
}
const listingLive = l => l.status === 'active' &&
  (!l.expires_at || Date.parse(l.expires_at) > Date.now());
function publicWant(w) {
  return {
    id: w.id, buyer_username: w.buyer_username,
    buyer_roblox_user_id: w.buyer_roblox_user_id ?? null,
    seller_roblox_user_id: null, ownership_verified: false,
    title: w.title, budget_twd: w.budget_twd, description: w.description,
    contact: w.contact, created_at: w.created_at, status: w.status,
    listing_type: 'want', auction_ends_at: null, expires_at: null,
    promoted_until: null, video_url: null, anomaly: null,
  };
}
const ratingSummary = rows => {
  const count = rows.length;
  if (!count) return { count: 0, avg: null, positiveRate: null };
  const avg = Math.round(rows.reduce((sum, x) => sum + Number(x.rating || 0), 0) / count * 100) / 100;
  const positiveRate = Math.round(rows.filter(x => Number(x.rating) >= 4).length / count * 1000) / 1000;
  return { count, avg, positiveRate };
};

// 賣家聚合（ratings/trades/listings/blacklist）。names=null 時全量（排行榜用）。
// verified = 曾有「刊登帳號 == 賣家本人」的刊登（防冒名規則下的已驗證賣家）。
async function aggregateSellers(names) {
  if (!supabaseConfigured()) return { configured: false, sellers: new Map() };
  const orFor = col => names && names.length
    ? `&or=(${names.map(n => `${col}.ilike.*${encodeURIComponent(n)}*`).join(',')})` : '';
  const lim = names ? 2000 : 10000;
  const [ratingsR, tradesR, listingsR, blacklistR] = await Promise.all([
    supabase(`/rest/v1/ratings?select=seller_username,rating${orFor('seller_username')}&limit=${lim}`),
    supabase(`/rest/v1/trades?select=counterparty_username${orFor('counterparty_username')}&limit=${lim}`),
    supabase(`/rest/v1/listings?select=seller_username,account_username,status${orFor('seller_username')}&limit=${lim}`),
    supabase('/rest/v1/blacklist?select=username_lower&limit=5000'),
  ]);
  if (!ratingsR.ok || !tradesR.ok || !listingsR.ok) return { configured: false, sellers: new Map() };
  const blacklisted = new Set(blacklistR.ok ? (blacklistR.body || []).map(x => x.username_lower) : []);
  const sellers = new Map();
  const ensure = name => {
    const key = lower(name);
    if (!sellers.has(key)) {
      sellers.set(key, {
        username: name, verified: false, listingCount: 0, ratingCount: 0,
        avg: null, positiveRate: null, tradeCount: 0,
        blacklisted: blacklisted.has(key), _ratingSum: 0, _positive: 0,
      });
    }
    return sellers.get(key);
  };
  if (names) for (const n of names) ensure(n);
  for (const r of ratingsR.body || []) {
    if (names && !names.includes(lower(r.seller_username))) continue;
    const s = ensure(r.seller_username);
    s.ratingCount++; s._ratingSum += Number(r.rating || 0);
    if (Number(r.rating) >= 4) s._positive++;
  }
  for (const t of tradesR.body || []) {
    if (names && !names.includes(lower(t.counterparty_username))) continue;
    ensure(t.counterparty_username).tradeCount++;
  }
  for (const l of listingsR.body || []) {
    if (names && !names.includes(lower(l.seller_username))) continue;
    const s = ensure(l.seller_username);
    if (l.status === 'active') s.listingCount++;
    if (lower(l.account_username) === lower(l.seller_username)) s.verified = true;
  }
  for (const s of sellers.values()) {
    if (s.ratingCount) {
      s.avg = Math.round(s._ratingSum / s.ratingCount * 100) / 100;
      s.positiveRate = Math.round(s._positive / s.ratingCount * 1000) / 1000;
    }
    delete s._ratingSum; delete s._positive;
  }
  return { configured: true, sellers };
}

async function fetchSiteSettings() {
  const out = {
    announcement: { enabled: false, text: '' },
    ad: { enabled: false, text: '', url: '' },
  };
  if (!supabaseConfigured()) return { configured: false, ...out };
  try {
    const r = await supabase('/rest/v1/site_settings?select=key,value&key=in.(announcement,ad)');
    if (!r.ok) return { configured: false, ...out };
    for (const row of r.body || []) {
      const v = row.value && typeof row.value === 'object' ? row.value : {};
      if (row.key === 'announcement') {
        out.announcement = { enabled: !!v.enabled, text: String(v.text || '').slice(0, 500) };
      } else if (row.key === 'ad') {
        const url = String(v.url || '');
        out.ad = {
          enabled: !!v.enabled, text: String(v.text || '').slice(0, 500),
          url: url.startsWith('https://') ? url.slice(0, 500) : '',
        };
      }
    }
    return { configured: true, ...out };
  } catch { return { configured: false, ...out }; }
}

async function activitySeries() {
  // search_logs 近 30 天每日（台北日期）平均估價與次數；無資料回空陣列，
  // 絕不編造歷史。只回有紀錄的日期。
  if (!supabaseConfigured()) return [];
  try {
    const since = new Date(Date.now() - 30 * 86400e3).toISOString();
    const r = await supabase(`/rest/v1/search_logs?select=estimate_twd,created_at&success=eq.true&created_at=gte.${encodeURIComponent(since)}&order=created_at.asc&limit=10000`);
    if (!r.ok || !Array.isArray(r.body)) return [];
    const days = new Map();
    for (const x of r.body) {
      const t = new Date(x.created_at).getTime();
      if (!Number.isFinite(t)) continue;
      const date = new Date(t + 8 * 3600e3).toISOString().slice(0, 10); // Asia/Taipei
      const d = days.get(date) || { date, sum: 0, priced: 0, count: 0 };
      d.count++;
      if (Number(x.estimate_twd) > 0) { d.sum += Number(x.estimate_twd); d.priced++; }
      days.set(date, d);
    }
    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({ date: d.date, avgEstimate: d.priced ? Math.round(d.sum / d.priced) : 0, count: d.count }));
  } catch { return []; }
}

async function collectibleIndex() {
  try {
    const roli = await rolimons();
    const infos = Object.values(roli.items || {}).map(roliInfo).filter(Boolean);
    const values = infos.map(x => x.value).filter(v => v > 0).sort((a, b) => a - b);
    const medianValue = values.length
      ? (values.length % 2 ? values[(values.length - 1) / 2]
        : Math.round((values[values.length / 2 - 1] + values[values.length / 2]) / 2))
      : null;
    const topRap = infos.filter(x => x.rap > 0).sort((a, b) => b.rap - a.rap).slice(0, 10)
      .map(x => ({ name: x.name, rap: x.rap, value: x.value }));
    return { count: infos.length, pricedCount: values.length, medianValue, topRap };
  } catch { return null; }
}

async function publicMarket(req, res) {
  if (!publicRateOk(req, 'market', 60)) return tooMany(res);
  const gamepasses = Object.entries(GAMEPASS_THIRDPARTY)
    .flatMap(([game, passes]) => Object.entries(passes)
      .map(([name, v]) => ({ game, name, usd: v.usd, source: v.sources })));
  const topToycode = Object.entries(TOYCODE_PRICES_USD)
    .map(([name, v]) => ({ name, usd: v.usd, source: v.source }))
    .sort((a, b) => b.usd - a.usd).slice(0, 12);
  const ageSeries = Object.entries(AGE_VALUE_TABLE)
    .map(([year, valueR]) => ({ year: Number(year), valueR }))
    .sort((a, b) => a.year - b.year);
  const [activity, index] = await Promise.all([activitySeries(), collectibleIndex()]);
  return sendJson(res, 200, {
    checkedAt: THIRDPARTY_CHECKED_AT,
    robux: { ...ROBUX_MARKET_USD_PER_1000 },
    gamepasses,
    topToycode,
    ageSeries,
    activitySeries: activity,
    collectibleIndex: index,
    sources: MARKETPLACE_SOURCES,
    note: '刊登價非成交價：第三方市場價格為各平台刊登/掛單價查核整理（' + THIRDPARTY_CHECKED_AT + '），實際成交價通常較低；收藏品指數為 Rolimons 即時資料。',
  });
}

async function publicListings(req, res, q) {
  if (!publicRateOk(req, 'listings', 60)) return tooMany(res);
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, listings: [] });
  const filters = ['status=eq.active'];
  const keyword = cleanKeyword(q.q);
  if (keyword) {
    const enc = encodeURIComponent(keyword);
    filters.push(`or=(title.ilike.*${enc}*,account_username.ilike.*${enc}*,seller_username.ilike.*${enc}*)`);
  }
  const minPrice = Math.floor(Number(q.minPrice));
  if (Number.isFinite(minPrice) && minPrice > 0) filters.push(`price_twd=gte.${Math.min(minPrice, 100000000)}`);
  const maxPrice = Math.floor(Number(q.maxPrice));
  if (Number.isFinite(maxPrice) && maxPrice > 0) filters.push(`price_twd=lte.${Math.min(maxPrice, 100000000)}`);
  // sort=discount 需實時估價、由前端算，後端忽略（以 new 排序回傳）
  const order = q.sort === 'priceAsc' ? 'price_twd.asc'
    : q.sort === 'priceDesc' ? 'price_twd.desc' : 'created_at.desc';
  try {
    const r = await supabase(`/rest/v1/listings?select=*&${filters.join('&')}&order=${order}&limit=200`);
    if (!r.ok || !Array.isArray(r.body)) return sendJson(res, 200, { configured: false, listings: [] });
    const now = Date.now();
    let rows = r.body.filter(listingLive);
    if (q.type === 'sale' || q.type === 'auction') {
      rows = rows.filter(l => (l.listing_type || 'sale') === q.type);
    }
    // 推廣未到期排最前，其餘維持所選排序（穩定排序）
    rows = rows.map((l, i) => ({ l, i })).sort((a, b) => {
      const pa = a.l.promoted_until && Date.parse(a.l.promoted_until) > now ? 0 : 1;
      const pb = b.l.promoted_until && Date.parse(b.l.promoted_until) > now ? 0 : 1;
      return pa - pb || a.i - b.i;
    }).map(x => x.l);
    return sendJson(res, 200, { configured: true, listings: rows.slice(0, 50).map(publicListing) });
  } catch { return sendJson(res, 200, { configured: false, listings: [] }); }
}

// v3.2 實時估價：?action=estimates&usernames=a,b,c（最多 24 個，
// 伺服器平行重算、併發 3、8 分鐘短快取）。市集列表/詳情/表單預覽共用。
async function publicEstimates(req, res, q) {
  if (!publicRateOk(req, 'estimates', 30)) return tooMany(res);
  const names = [...new Set(String(q.usernames || '').split(',').map(s => s.trim()).filter(Boolean))].slice(0, 12);
  if (!names.length) return sendJson(res, 200, { estimates: {} });
  const estimates = await estimateAccounts(names);
  return sendJson(res, 200, { estimates });
}

async function publicWants(req, res) {
  if (!publicRateOk(req, 'wants', 60)) return tooMany(res);
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, wants: [] });
  try {
    const r = await supabase('/rest/v1/wants?select=*&status=eq.active&order=created_at.desc&limit=50');
    if (!r.ok || !Array.isArray(r.body)) return sendJson(res, 200, { configured: false, wants: [] });
    return sendJson(res, 200, { configured: true, wants: r.body.map(publicWant) });
  } catch { return sendJson(res, 200, { configured: false, wants: [] }); }
}

async function publicRatings(req, res, q) {
  if (!publicRateOk(req, 'ratings', 60)) return tooMany(res);
  const empty = configured => sendJson(res, 200, { configured, summary: { count: 0, avg: null, positiveRate: null }, recent: [] });
  const username = String(q.username || '').trim().slice(0, 20);
  if (!supabaseConfigured()) return empty(false);
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return empty(true);
  try {
    // ilike 模糊查再以 JS 精確比對（底線在 LIKE 是萬用字元，不能直接 ilike 等值）
    const r = await supabase(`/rest/v1/ratings?select=seller_username,rating,comment,created_at&seller_username=ilike.*${encodeURIComponent(username)}*&order=created_at.desc&limit=1000`);
    if (!r.ok || !Array.isArray(r.body)) return empty(false);
    const rows = r.body.filter(x => lower(x.seller_username) === lower(username));
    const recent = rows.slice(0, 20).map(x => ({ rating: x.rating, comment: x.comment, created_at: x.created_at }));
    return sendJson(res, 200, { configured: true, summary: ratingSummary(rows), recent });
  } catch { return empty(false); }
}

// Roblox username validation（2026-12-14 實測）：
// code 0 = 可用、1 = 已被使用、3 = 長度不符、4 = 不可底線開頭/結尾、
// 5 = 最多一個底線；其餘 code（不當字詞等）皆為不可用。
async function checkOneName(name) {
  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) {
    return { name, available: false, code: null, message: '格式不正確：3–20 字元，僅英文字母、數字與底線' };
  }
  try {
    const r = await jfetch(
      `https://auth.roblox.com/v1/usernames/validate?username=${encodeURIComponent(name)}&birthday=2000-01-01`,
      { signal: AbortSignal.timeout(8000) }, 0);
    const code = Number.isFinite(Number(r.body?.code)) && r.body?.code != null ? Number(r.body.code) : null;
    if (!r.ok || code == null) {
      return { name, available: null, code, message: `查詢失敗（HTTP ${r.status}），無法確認` };
    }
    return { name, available: code === 0, code, message: String(r.body.message || '') };
  } catch {
    return { name, available: null, code: null, message: '查詢失敗，無法確認' };
  }
}

async function publicNamecheck(req, res, q) {
  if (!publicRateOk(req, 'namecheck', 20)) return tooMany(res);
  const names = [...new Set(String(q.names || '').split(',').map(s => s.trim()).filter(Boolean))].slice(0, 25);
  if (!names.length) return sendJson(res, 200, { results: [] });
  const results = await pool(names, 8, checkOneName);
  return sendJson(res, 200, {
    results: results.map((r, i) => (r && !r.__error ? r
      : { name: names[i], available: null, code: null, message: '查詢失敗，無法確認' })),
  });
}

async function publicItem(req, res, q) {
  if (!publicRateOk(req, 'item', 60)) return tooMany(res);
  const id = Number(q.id);
  if (!Number.isSafeInteger(id) || id <= 0) return sendJson(res, 400, { error: '缺少有效 id' });
  try {
    const roli = await rolimons();
    const info = roliInfo((roli.items || {})[String(id)]);
    if (!info) return sendJson(res, 200, { id, found: false });
    return sendJson(res, 200, {
      id, found: true, name: info.name, rap: info.rap, value: info.value,
      demand: info.demand, trend: info.trend, source: 'Rolimons 即時',
    });
  } catch {
    return sendJson(res, 200, { id, found: false, error: 'Rolimons 暫時無法取得' });
  }
}

// ---------- v4.0 公開 action ----------
async function publicSellers(req, res, q) {
  if (!publicRateOk(req, 'sellers', 60)) return tooMany(res);
  const names = [...new Set(String(q.usernames || '').split(',')
    .map(x => x.trim()).filter(x => USERNAME_RE.test(x)).map(lower))].slice(0, 50);
  if (!names.length) return sendJson(res, 200, { configured: supabaseConfigured(), sellers: {} });
  try {
    const { configured, sellers } = await aggregateSellers(names);
    return sendJson(res, 200, { configured, sellers: Object.fromEntries(sellers) });
  } catch { return sendJson(res, 200, { configured: false, sellers: {} }); }
}

async function publicDiscussions(req, res, q) {
  if (!publicRateOk(req, 'discussions', 60)) return tooMany(res);
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, discussions: [] });
  const filters = ['status=eq.active'];
  const category = String(q.category || '').trim().slice(0, 40).replace(/[%(),*]/g, '');
  if (category) filters.push(`category=eq.${encodeURIComponent(category)}`);
  try {
    const r = await supabase(`/rest/v1/discussions?select=*&${filters.join('&')}&order=created_at.desc&limit=50`);
    if (!r.ok) return sendJson(res, 200, { configured: false, discussions: [] });
    const posts = r.body || [];
    const counts = new Map();
    if (posts.length) {
      const rr = await supabase('/rest/v1/discussion_replies?select=post_id&status=eq.active' +
        `&post_id=in.(${posts.map(p => p.id).join(',')})&limit=5000`);
      if (rr.ok) for (const x of rr.body || []) counts.set(x.post_id, (counts.get(x.post_id) || 0) + 1);
    }
    return sendJson(res, 200, {
      configured: true,
      discussions: posts.map(p => ({ ...p, replyCount: counts.get(p.id) || 0 })),
    });
  } catch { return sendJson(res, 200, { configured: false, discussions: [] }); }
}

async function publicDiscussion(req, res, q) {
  if (!publicRateOk(req, 'discussion', 60)) return tooMany(res);
  const id = String(q.id || '');
  if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, discussion: null, replies: [] });
  try {
    const [postR, repliesR] = await Promise.all([
      supabase(`/rest/v1/discussions?select=*&id=eq.${id}&status=eq.active&limit=1`),
      supabase(`/rest/v1/discussion_replies?select=*&post_id=eq.${id}&status=eq.active&order=created_at.asc&limit=200`),
    ]);
    if (!postR.ok) return sendJson(res, 200, { configured: false, discussion: null, replies: [] });
    const post = (postR.body || [])[0] || null;
    if (!post) return sendJson(res, 404, { error: '討論不存在' });
    return sendJson(res, 200, {
      configured: true, discussion: post, replies: repliesR.ok ? (repliesR.body || []) : [],
    });
  } catch { return sendJson(res, 200, { configured: false, discussion: null, replies: [] }); }
}

async function publicPriceHistory(req, res, q) {
  if (!publicRateOk(req, 'price-history', 60)) return tooMany(res);
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, rows: [] });
  const kind = String(q.kind || '').trim().slice(0, 40);
  const filter = /^[a-z_]+$/.test(kind) ? `&kind=eq.${kind}` : '';
  try {
    const r = await supabase('/rest/v1/price_history?select=date,kind,item_key,name,value,unit,source' +
      `${filter}&order=date.desc,value.desc&limit=500`);
    if (!r.ok) return sendJson(res, 200, { configured: false, rows: [] });
    return sendJson(res, 200, { configured: true, rows: r.body || [] });
  } catch { return sendJson(res, 200, { configured: false, rows: [] }); }
}

const slugKey = s => lower(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 120) || 'item';

// 公開限流：以現有 market 資料寫今日行情快照（unique 忽略重複，冪等）
async function publicRecordPrices(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  if (!publicRateOk(req, 'record-prices', 10)) return tooMany(res);
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, recorded: 0 });
  const date = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // Asia/Taipei
  const rows = [{
    date, kind: 'robux', item_key: 'eldorado_median', name: 'Robux 市場價（Eldorado 中位）',
    value: ROBUX_MARKET_USD_PER_1000.eldoradoMedian, unit: 'USD/1000 R$',
    source: `第三方市場查核 ${THIRDPARTY_CHECKED_AT}（刊登價）`,
  }];
  const index = await collectibleIndex();
  if (index?.medianValue) {
    rows.push({
      date, kind: 'collectible', item_key: 'median_value', name: '收藏品價值中位數',
      value: index.medianValue, unit: 'R$', source: 'Rolimons 即時',
    });
  }
  for (const [name, v] of Object.entries(TOYCODE_PRICES_USD)
    .sort((a, b) => b[1].usd - a[1].usd).slice(0, 12)) {
    rows.push({
      date, kind: 'toycode', item_key: slugKey(name), name,
      value: v.usd, unit: 'USD', source: String(v.source || ''),
    });
  }
  const gps = Object.entries(GAMEPASS_THIRDPARTY)
    .flatMap(([game, passes]) => Object.entries(passes).map(([name, v]) => ({ game, name, ...v })))
    .sort((a, b) => b.usd - a.usd).slice(0, 12);
  for (const g of gps) {
    rows.push({
      date, kind: 'gamepass', item_key: slugKey(`${g.game}:${g.name}`),
      name: `${g.game} - ${g.name}`, value: g.usd, unit: 'USD', source: String(g.sources || ''),
    });
  }
  try {
    const r = await supabase('/rest/v1/price_history?on_conflict=date,kind,item_key', {
      method: 'POST',
      headers: { prefer: 'resolution=ignore-duplicates,return=representation' },
      body: JSON.stringify(rows),
    });
    if (!r.ok) return sendJson(res, 200, { configured: false, recorded: 0 });
    return sendJson(res, 200, { configured: true, date, recorded: (r.body || []).length, total: rows.length });
  } catch { return sendJson(res, 200, { configured: false, recorded: 0 }); }
}

// ---------- v5.2 行情日報 ----------
// 只用站內真實紀錄聚合（台北日期一天）：新刊登、成交回報、出價、
// 估價搜尋、price_history 快照。任一表未建/讀取失敗，該段回 null
// 並在 notes 說明，不推估、不編造。刊登價非成交價，notes 明示。
const medianOf = vals => {
  const xs = vals.filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  if (!xs.length) return null;
  const mid = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[mid] : Math.round((xs[mid - 1] + xs[mid]) / 2);
};
const avgOf = (vals, digits = 0) => {
  const xs = vals.filter(v => Number.isFinite(v));
  if (!xs.length) return null;
  const f = 10 ** digits;
  return Math.round(xs.reduce((s, v) => s + v, 0) / xs.length * f) / f;
};
async function publicDailyReport(req, res, q) {
  if (!publicRateOk(req, 'daily-report', 60)) return tooMany(res);
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const date = validDateParam(q.date) || today;
  if (date > today) {
    return sendJson(res, 400, { error: '日期不能是未來，請選今天或過去的日期。' });
  }
  const start = encodeURIComponent(`${date}T00:00:00+08:00`);
  const endDate = new Date(Date.parse(`${date}T00:00:00+08:00`) + 86400e3)
    .toISOString();
  const end = encodeURIComponent(endDate);
  const range = `created_at=gte.${start}&created_at=lt.${end}`;
  const notes = [
    '刊登價是賣家開價、不是成交價；成交段只計使用者主動回報的成交，樣本少時中位數波動大。',
    '估價為本站依公開資料計算的參考價；無資料的項目顯示「—」，不推估。',
  ];
  if (!supabaseConfigured()) {
    return sendJson(res, 200, {
      configured: false, date, timezone: 'Asia/Taipei',
      listings: null, trades: null, offers: null, searches: null,
      priceItems: null, notes: [...notes, '資料庫尚未設定，本日報暫無資料。'],
    });
  }
  const [listR, activeR, tradeR, offerR, searchR, histR] = await Promise.all([
    supabase('/rest/v1/listings?select=id,title,account_username,seller_username,' +
      `price_twd,estimate_twd,listing_type,status,created_at&${range}` +
      '&order=created_at.desc&limit=5000'),
    supabase('/rest/v1/listings?select=id&status=eq.active&limit=5000'),
    supabase(`/rest/v1/trades?select=price_twd,rating,created_at&status=eq.active&${range}&limit=5000`),
    supabase(`/rest/v1/offers?select=amount,kind,status,created_at&${range}&limit=5000`),
    supabase(`/rest/v1/search_logs?select=username,estimate_twd,success,created_at&${range}&limit=10000`),
    supabase('/rest/v1/price_history?select=date,kind,item_key,name,value,unit,source' +
      `&date=lte.${date}&order=date.desc,value.desc&limit=1000`),
  ]);
  const section = (r, label) => {
    if (r.ok && Array.isArray(r.body)) return r.body;
    notes.push(isMissingTable(r)
      ? `${label}資料表尚未建立，本段暫無資料。`
      : `${label}資料暫時讀取失敗，本段暫無資料，請稍後再看。`);
    return null;
  };
  const listRows = section(listR, '刊登');
  const activeRows = activeR.ok && Array.isArray(activeR.body) ? activeR.body : null;
  const listings = listRows && {
    newCount: listRows.length,
    capped: listRows.length >= 5000,
    activeCount: activeRows ? activeRows.length : null,
    activeCapped: activeRows ? activeRows.length >= 5000 : false,
    medianPriceTwd: medianOf(listRows.map(x => Number(x.price_twd))),
    medianEstimateTwd: medianOf(listRows.map(x => Number(x.estimate_twd))),
    pricedEstimateCount: listRows.filter(x => Number(x.estimate_twd) > 0).length,
    auctionCount: listRows.filter(x => x.listing_type === 'auction').length,
    saleCount: listRows.filter(x => (x.listing_type || 'sale') === 'sale').length,
    newest: listRows.slice(0, 5).map(x => ({
      title: x.title, account_username: x.account_username,
      seller_username: x.seller_username, price_twd: x.price_twd,
      estimate_twd: x.estimate_twd ?? null,
      listing_type: x.listing_type || 'sale', created_at: x.created_at,
    })),
  };
  const tradeRows = section(tradeR, '成交回報');
  const trades = tradeRows && {
    count: tradeRows.length,
    capped: tradeRows.length >= 5000,
    pricedCount: tradeRows.filter(x => Number(x.price_twd) > 0).length,
    medianPriceTwd: medianOf(tradeRows.map(x => Number(x.price_twd))),
    avgRating: avgOf(tradeRows.map(x => Number(x.rating)).filter(v => v >= 1 && v <= 5), 2),
  };
  const offerRows = section(offerR, '出價');
  const offers = offerRows && {
    count: offerRows.length,
    capped: offerRows.length >= 5000,
    acceptedCount: offerRows.filter(x => x.status === 'accepted').length,
    medianAmountTwd: medianOf(offerRows.map(x => Number(x.amount))),
  };
  const searchRows = section(searchR, '估價搜尋');
  let searches = null;
  if (searchRows) {
    const ok = searchRows.filter(x => x.success === true);
    const counts = new Map();
    for (const x of ok) {
      if (x.username) counts.set(x.username, (counts.get(x.username) || 0) + 1);
    }
    searches = {
      count: searchRows.length,
      capped: searchRows.length >= 10000,
      successCount: ok.length,
      pricedCount: ok.filter(x => Number(x.estimate_twd) > 0).length,
      medianEstimateTwd: medianOf(ok.map(x => Number(x.estimate_twd))),
      avgEstimateTwd: avgOf(ok.map(x => Number(x.estimate_twd)).filter(v => v > 0)),
      hot: [...counts.entries()].sort((a, b) => b[1] - a[1])
        .slice(0, 5).map(([username, count]) => ({ username, count })),
    };
  }
  const histRows = section(histR, '行情快照');
  let priceItems = null;
  if (histRows) {
    if (!histRows.length) {
      priceItems = { date: null, items: [], movers: [] };
      notes.push('尚無行情快照紀錄（price_history 為空），本段無資料。');
    } else {
      const latest = histRows[0].date;
      const prevDate = histRows.find(x => x.date < latest)?.date || null;
      const prev = new Map(histRows.filter(x => x.date === prevDate)
        .map(x => [`${x.kind}:${x.item_key}`, Number(x.value)]));
      const items = histRows.filter(x => x.date === latest).map(x => {
        const prevValue = prev.get(`${x.kind}:${x.item_key}`) ?? null;
        return {
          kind: x.kind, name: x.name, value: Number(x.value),
          unit: x.unit || '', source: x.source || '',
          prevValue,
          changePct: prevValue > 0
            ? Math.round((Number(x.value) - prevValue) / prevValue * 1000) / 10
            : null,
        };
      });
      priceItems = {
        date: latest, prevDate,
        items: items.slice(0, 30),
        movers: items.filter(x => x.changePct != null)
          .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
          .slice(0, 8),
      };
      if (latest !== date) {
        notes.push(`行情快照最新一筆是 ${latest}，不是 ${date}，已標示實際日期。`);
      }
      if (!prevDate) notes.push('行情快照只有一天，無法計算漲跌，不推估。');
    }
  }
  res.setHeader('cache-control', 'public, max-age=120');
  return sendJson(res, 200, {
    configured: true, date, timezone: 'Asia/Taipei',
    generatedAt: new Date().toISOString(),
    listings, trades, offers, searches, priceItems, notes,
  });
}

async function publicSimilar(req, res, q) {
  if (!publicRateOk(req, 'similar', 60)) return tooMany(res);
  const estimate = Math.min(Math.floor(Number(q.estimate)), 100000000);
  if (!Number.isFinite(estimate) || estimate <= 0) {
    return sendJson(res, 200, { configured: supabaseConfigured(), trades: [], soldListings: [] });
  }
  if (!supabaseConfigured()) return sendJson(res, 200, { configured: false, trades: [], soldListings: [] });
  const lo = Math.floor(estimate * 0.5), hi = Math.ceil(estimate * 2);
  try {
    const [tradesR, soldR] = await Promise.all([
      supabase('/rest/v1/trades?select=id,counterparty_username,price_twd,rating,comment,created_at' +
        `&status=eq.active&price_twd=gte.${lo}&price_twd=lte.${hi}&order=created_at.desc&limit=100`),
      supabase('/rest/v1/listings?select=*&status=eq.sold' +
        `&price_twd=gte.${lo}&price_twd=lte.${hi}&order=created_at.desc&limit=50`),
    ]);
    if (!tradesR.ok) return sendJson(res, 200, { configured: false, trades: [], soldListings: [] });
    const trades = (tradesR.body || [])
      .sort((a, b) => Math.abs(a.price_twd - estimate) - Math.abs(b.price_twd - estimate))
      .slice(0, 20);
    const soldListings = soldR.ok ? (soldR.body || []).map(publicListing) : [];
    return sendJson(res, 200, { configured: true, trades, soldListings });
  } catch { return sendJson(res, 200, { configured: false, trades: [], soldListings: [] }); }
}

async function publicRankings(req, res) {
  if (!publicRateOk(req, 'rankings', 30)) return tooMany(res);
  try {
    const { configured, sellers } = await aggregateSellers(null);
    const ranked = [...sellers.values()]
      .filter(s => s.tradeCount > 0 || s.ratingCount > 0)
      .sort((a, b) => b.tradeCount - a.tradeCount || b.ratingCount - a.ratingCount ||
        (b.avg || 0) - (a.avg || 0))
      .slice(0, 20);
    let hotAssets = [];
    if (supabaseConfigured()) {
      const r = await supabase('/rest/v1/price_history?select=date,kind,item_key,name,value,unit,source' +
        '&kind=in.(toycode,gamepass)&order=date.desc,value.desc&limit=50');
      if (r.ok && (r.body || []).length) {
        const latest = r.body[0].date;
        hotAssets = r.body.filter(x => x.date === latest).slice(0, 10);
      }
    }
    if (!hotAssets.length) {
      hotAssets = Object.entries(TOYCODE_PRICES_USD)
        .map(([name, v]) => ({ kind: 'toycode', name, value: v.usd, unit: 'USD', source: v.source }))
        .sort((a, b) => b.value - a.value).slice(0, 10);
    }
    return sendJson(res, 200, { configured, sellers: ranked, discounts: [], hotAssets });
  } catch { return sendJson(res, 200, { configured: false, sellers: [], discounts: [], hotAssets: [] }); }
}

async function publicUserPage(req, res, q) {
  if (!publicRateOk(req, 'user-page', 60)) return tooMany(res);
  const username = String(q.username || '').trim().slice(0, 20);
  const empty = configured => sendJson(res, 200, {
    configured, username, listings: [], wants: [],
    ratings: { summary: { count: 0, avg: null, positiveRate: null }, recent: [] },
    seller: null,
  });
  if (!supabaseConfigured()) return empty(false);
  if (!USERNAME_RE.test(username)) return empty(true);
  const enc = encodeURIComponent(username);
  try {
    const [listR, wantR, ratingsR, agg] = await Promise.all([
      supabase(`/rest/v1/listings?select=*&status=eq.active&seller_username=ilike.*${enc}*&order=created_at.desc&limit=100`),
      supabase(`/rest/v1/wants?select=*&status=eq.active&buyer_username=ilike.*${enc}*&order=created_at.desc&limit=50`),
      supabase(`/rest/v1/ratings?select=seller_username,rating,comment,created_at&seller_username=ilike.*${enc}*&order=created_at.desc&limit=1000`),
      aggregateSellers([lower(username)]),
    ]);
    if (!listR.ok) return empty(false);
    const listings = (listR.body || [])
      .filter(l => lower(l.seller_username) === lower(username) && listingLive(l))
      .map(publicListing);
    const wants = wantR.ok
      ? (wantR.body || []).filter(w => lower(w.buyer_username) === lower(username)).map(publicWant)
      : [];
    const ratingRows = ratingsR.ok
      ? (ratingsR.body || []).filter(x => lower(x.seller_username) === lower(username)) : [];
    return sendJson(res, 200, {
      configured: true, username, listings, wants,
      ratings: {
        summary: ratingSummary(ratingRows),
        recent: ratingRows.slice(0, 20).map(x => ({ rating: x.rating, comment: x.comment, created_at: x.created_at })),
      },
      seller: agg.sellers.get(lower(username)) || null,
    });
  } catch { return empty(false); }
}

async function publicSuggest(req, res, q) {
  if (!publicRateOk(req, 'suggest', 60)) return tooMany(res);
  const prefix = lower(q.q).replace(/[^a-z0-9_]/g, '').slice(0, 20);
  if (!prefix || !supabaseConfigured()) return sendJson(res, 200, { suggestions: [] });
  try {
    const enc = encodeURIComponent(prefix);
    const [logsR, listR] = await Promise.all([
      supabase(`/rest/v1/search_logs?select=username&success=eq.true&username=ilike.${enc}*&order=created_at.desc&limit=2000`),
      supabase(`/rest/v1/listings?select=seller_username,account_username&status=eq.active&or=(seller_username.ilike.${enc}*,account_username.ilike.${enc}*)&limit=200`),
    ]);
    const counts = new Map();
    const add = (name, w) => {
      if (!name || !lower(name).startsWith(prefix)) return;
      const cur = counts.get(lower(name)) || { username: name, score: 0 };
      cur.score += w;
      counts.set(lower(name), cur);
    };
    if (logsR.ok) for (const x of logsR.body || []) add(x.username, 1);
    if (listR.ok) for (const x of listR.body || []) { add(x.seller_username, 3); add(x.account_username, 3); }
    const suggestions = [...counts.values()]
      .sort((a, b) => b.score - a.score).slice(0, 10).map(x => x.username);
    return sendJson(res, 200, { suggestions });
  } catch { return sendJson(res, 200, { suggestions: [] }); }
}


// ---------- v5.1 搜尋紀錄後台 ----------
// 位置欄位（region/city/timezone/lat/lng）來自 Vercel IP 地理標頭，
// 為城市級約略位置、非 GPS 精確定位；欄位未建（supabase-v5.1.sql 未跑）
// 時查詢自動降級為舊欄位，不讓後台壞掉。
const SEARCH_FIELDS_V51 = 'id,created_at,username,estimate_twd,mode,success,country,region,city,timezone,lat,lng,device,browser,referer_host,ip_hash';
const SEARCH_FIELDS_LEGACY = 'id,created_at,username,estimate_twd,mode,success,country,device,browser,referer_host,ip_hash';
let searchGeoColumns = null; // null=未知 true/false 快取（per-instance）
async function searchSelect(qs, opt) {
  // qs 不含 select；先試含位置欄位，欄位不存在（42703/PGRST204）降級舊欄位
  if (searchGeoColumns !== false) {
    const r = await supabase(`/rest/v1/search_logs?select=${SEARCH_FIELDS_V51}${qs}`, opt);
    if (r.ok) { searchGeoColumns = true; return r; }
    const code = r.body?.code;
    if (code !== '42703' && code !== 'PGRST204' && r.status !== 400) return r;
    searchGeoColumns = false;
  }
  return supabase(`/rest/v1/search_logs?select=${SEARCH_FIELDS_LEGACY}${qs}`, opt);
}
const shortHash = h => (h ? String(h).slice(0, 12) : null);
function publicSearchRow(x) {
  if (!x) return x;
  const { ip_hash, ...rest } = x;
  return { ...rest, ip_hash_short: shortHash(ip_hash) };
}
function validDateParam(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return '';
  const d = new Date(v + 'T00:00:00+08:00');
  return Number.isFinite(d.getTime()) &&
    new Date(d.getTime() + 8 * 3600e3).toISOString().slice(0, 10) === v ? v : '';
}
// 共用篩選解析（列表/匯出共用）；回傳 PostgREST filter 陣列與正規化值
function parseSearchFilters(q) {
  const keyword = String(q.q || '').trim().slice(0, 40).replace(/[%(),*]/g, '');
  const from = validDateParam(q.from);
  const to = validDateParam(q.to);
  const success = q.success === 'true' ? true : q.success === 'false' ? false : null;
  const mode = q.mode === 'batch' || q.mode === 'single' ? q.mode : '';
  const countryRaw = String(q.country || '').trim().slice(0, 8);
  const country = /^[A-Za-z]{2}$/.test(countryRaw) ? countryRaw.toUpperCase() : '';
  const device = ['Mobile', 'Desktop', 'Tablet'].includes(q.device) ? q.device : '';
  const cleanPlace = v => String(v || '').trim().slice(0, 60).replace(/[%(),*]/g, '');
  const region = cleanPlace(q.region);
  const city = cleanPlace(q.city);
  const filters = [];
  if (keyword) filters.push(`username=ilike.*${encodeURIComponent(keyword)}*`);
  if (from) filters.push(`created_at=gte.${from}T00:00:00%2B08:00`);
  if (to) {
    const end = new Date(new Date(to + 'T00:00:00+08:00').getTime() + 86400e3).toISOString();
    filters.push(`created_at=lt.${encodeURIComponent(end)}`);
  }
  if (success !== null) filters.push(`success=eq.${success}`);
  if (mode) filters.push(`mode=eq.${mode}`);
  if (country) filters.push(`country=eq.${country}`);
  if (device) filters.push(`device=ilike.${device}*`);
  // region/city 欄位可能未建；篩選時若欄位不存在查詢會失敗，由呼叫端降級重查（去掉這兩個）
  if (region) filters.push(`region=ilike.*${encodeURIComponent(region)}*`);
  if (city) filters.push(`city=ilike.*${encodeURIComponent(city)}*`);
  return { filters, keyword, from, to, success, mode, country, device, region, city };
}
const SEARCH_SORTS = {
  newest: 'created_at.desc', oldest: 'created_at.asc',
  estimateDesc: 'estimate_twd.desc.nullslast,created_at.desc',
  estimateAsc: 'estimate_twd.asc.nullslast,created_at.desc',
};
function taipeiDayStartMs(offsetDays = 0) {
  return Date.parse(taipeiTodayStartUtc()) + offsetDays * 86400e3;
}
const taipeiDateStr = ms => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
function periodStats(rows, startMs, endMs) {
  const inRange = rows.filter(x => {
    const t = Date.parse(x.created_at);
    return t >= startMs && t < endMs;
  });
  const success = inRange.filter(x => x.success).length;
  const priced = inRange.filter(x => x.success && Number(x.estimate_twd) > 0)
    .map(x => Number(x.estimate_twd)).sort((a, b) => a - b);
  const avg = priced.length ? Math.round(priced.reduce((s, v) => s + v, 0) / priced.length) : null;
  const median = priced.length
    ? priced[Math.floor((priced.length - 1) / 2)] : null;
  return {
    count: inRange.length,
    success,
    failed: inRange.length - success,
    successRate: inRange.length ? Math.round(success / inRange.length * 1000) / 1000 : null,
    avgEstimate: avg,
    medianEstimate: median,
    maxEstimate: priced.length ? priced[priced.length - 1] : null,
    uniqueUsernames: new Set(inRange.map(x => lower(x.username))).size,
    uniqueVisitors: new Set(inRange.map(x => x.ip_hash).filter(Boolean)).size,
  };
}
function distribution(rows, keyFn, limit = 12) {
  const counts = new Map();
  for (const x of rows) {
    const k = keyFn(x) || '未知';
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const total = rows.length || 1;
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
    .map(([name, count]) => ({ name, count, rate: Math.round(count / total * 1000) / 1000 }));
}
const HISTOGRAM_BUCKETS = [
  [0, 100, '100 以下'], [100, 500, '100–500'], [500, 1000, '500–1千'],
  [1000, 5000, '1千–5千'], [5000, 10000, '5千–1萬'], [10000, 50000, '1萬–5萬'],
  [50000, 100000, '5萬–10萬'], [100000, 500000, '10萬–50萬'],
  [500000, 1000000, '50萬–100萬'], [1000000, Infinity, '100萬以上'],
];
function computeSearchStats(rows, now = Date.now()) {
  const todayStart = taipeiDayStartMs(0);
  const periods = {
    today: periodStats(rows, todayStart, now + 1),
    yesterday: periodStats(rows, todayStart - 86400e3, todayStart),
    last7d: periodStats(rows, todayStart - 6 * 86400e3, now + 1),
    last30d: periodStats(rows, todayStart - 29 * 86400e3, now + 1),
  };
  const rows30 = rows.filter(x => Date.parse(x.created_at) >= todayStart - 29 * 86400e3);
  // 每日趨勢（近 30 天，補零）
  const daily = [];
  for (let i = 29; i >= 0; i--) {
    const start = todayStart - i * 86400e3;
    const s = periodStats(rows, start, start + 86400e3);
    daily.push({
      date: taipeiDateStr(start), count: s.count, success: s.success,
      failed: s.failed, avgEstimate: s.avgEstimate, uniqueVisitors: s.uniqueVisitors,
    });
  }
  // 時段熱力：星期（0=日）× 小時（台北時間，近 30 天）
  const heatmap = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const x of rows30) {
    const d = new Date(Date.parse(x.created_at) + 8 * 3600e3);
    if (Number.isFinite(d.getTime())) heatmap[d.getUTCDay()][d.getUTCHours()]++;
  }
  const priced = rows30.filter(x => x.success && Number(x.estimate_twd) > 0)
    .map(x => Number(x.estimate_twd));
  const histogram = HISTOGRAM_BUCKETS.map(([lo, hi, label]) => ({
    label, count: priced.filter(v => v >= lo && v < hi).length,
  }));
  const topCounts = new Map();
  for (const x of rows30) {
    const k = lower(x.username);
    const cur = topCounts.get(k) || { username: x.username, count: 0, maxEstimate: null, lastAt: null };
    cur.count++;
    if (Number(x.estimate_twd) > 0) cur.maxEstimate = Math.max(cur.maxEstimate || 0, Number(x.estimate_twd));
    if (!cur.lastAt || x.created_at > cur.lastAt) cur.lastAt = x.created_at;
    topCounts.set(k, cur);
  }
  const top = [...topCounts.values()].sort((a, b) => b.count - a.count).slice(0, 15);
  // 異常偵測
  const anomalies = [];
  const lastHour = rows.filter(x => Date.parse(x.created_at) >= now - 3600e3);
  const prev7dHourly = rows.filter(x => {
    const t = Date.parse(x.created_at);
    return t >= now - 7 * 86400e3 && t < now - 3600e3;
  }).length / (7 * 24 - 1);
  if (lastHour.length >= 20 && lastHour.length > Math.max(10, prev7dHourly * 3)) {
    anomalies.push({
      level: 'warn', title: '最近 1 小時搜尋量異常高',
      detail: `最近 1 小時 ${lastHour.length} 次，過去 7 天平均每小時約 ${prev7dHourly.toFixed(1)} 次。可能是活動帶來流量，也可能是有人大量自動查詢。`,
    });
  }
  const last24 = periodStats(rows, now - 86400e3, now + 1);
  const prev7 = periodStats(rows, now - 8 * 86400e3, now - 86400e3);
  if (last24.count >= 20 && last24.successRate !== null && last24.successRate < 0.7 &&
      (prev7.successRate === null || last24.successRate < prev7.successRate - 0.2)) {
    anomalies.push({
      level: 'warn', title: '最近 24 小時失敗率偏高',
      detail: `成功率 ${(last24.successRate * 100).toFixed(0)}%（${last24.failed}/${last24.count} 失敗），前 7 天成功率 ${prev7.successRate === null ? '無資料' : (prev7.successRate * 100).toFixed(0) + '%'}。可能是 Roblox API 異常或有人查不存在的帳號。`,
    });
  }
  const hot24 = distribution(rows.filter(x => Date.parse(x.created_at) >= now - 86400e3),
    x => x.username, 1)[0];
  if (hot24 && hot24.count >= 30 && hot24.rate >= 0.3) {
    anomalies.push({
      level: 'info', title: '單一帳號被大量查詢',
      detail: `${hot24.name} 最近 24 小時被查 ${hot24.count} 次，占全部 ${(hot24.rate * 100).toFixed(0)}%。`,
    });
  }
  const ipHour = distribution(lastHour.filter(x => x.ip_hash), x => shortHash(x.ip_hash), 1)[0];
  if (ipHour && ipHour.count >= 30) {
    anomalies.push({
      level: 'warn', title: '單一來源短時間大量搜尋',
      detail: `來源雜湊 ${ipHour.name}… 最近 1 小時搜尋 ${ipHour.count} 次（IP 只存雜湊，無法還原位址）。`,
    });
  }
  const taipeiHour = new Date(now + 8 * 3600e3).getUTCHours();
  if (periods.today.count === 0 && periods.yesterday.count > 0 && taipeiHour >= 12) {
    anomalies.push({
      level: 'info', title: '今天還沒有搜尋紀錄',
      detail: `昨天有 ${periods.yesterday.count} 次，今天到目前為止 0 次。確認網站與紀錄功能是否正常。`,
    });
  }
  return {
    generatedAt: new Date(now).toISOString(),
    periods, daily, heatmap, histogram, top, anomalies,
    distributions: {
      country: distribution(rows30, x => x.country),
      region: distribution(rows30, x => x.region),
      city: distribution(rows30, x => x.city),
      timezone: distribution(rows30, x => x.timezone),
      device: distribution(rows30, x => String(x.device || '').split('·')[0].trim()),
      os: distribution(rows30, x => String(x.device || '').split('·')[1]?.trim()),
      browser: distribution(rows30, x => x.browser),
      referer: distribution(rows30, x => x.referer_host || '直接開啟'),
      mode: distribution(rows30, x => x.mode === 'batch' ? '批次' : '單一'),
    },
    latestId: rows.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) || null,
  };
}
async function fetchSearchRowsSince(startMs, limit = 10000) {
  const since = new Date(startMs).toISOString();
  const r = await searchSelect(
    `&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&limit=${limit}`);
  if (!r.ok) return { ok: false, r };
  const rows = Array.isArray(r.body) ? r.body : [];
  return { ok: true, rows, capped: rows.length >= limit };
}
async function searchStorageInfo(sampleRows) {
  const countExact = async filter => {
    const r = await supabase(
      `/rest/v1/search_logs?select=id&limit=1${filter}`,
      { headers: { prefer: 'count=exact' } }).catch(() => ({ ok: false, headers: new Map() }));
    if (!r.ok) return null;
    const range = r.headers.get?.('content-range') || '';
    const n = Number(range.split('/')[1]);
    return Number.isFinite(n) ? n : null;
  };
  const [total, oldestR, c30, c90, c180, c365] = await Promise.all([
    countExact(''),
    supabase('/rest/v1/search_logs?select=created_at&order=created_at.asc&limit=1')
      .catch(() => ({ ok: false })),
    countExact(`&created_at=lt.${encodeURIComponent(new Date(Date.now() - 30 * 86400e3).toISOString())}`),
    countExact(`&created_at=lt.${encodeURIComponent(new Date(Date.now() - 90 * 86400e3).toISOString())}`),
    countExact(`&created_at=lt.${encodeURIComponent(new Date(Date.now() - 180 * 86400e3).toISOString())}`),
    countExact(`&created_at=lt.${encodeURIComponent(new Date(Date.now() - 365 * 86400e3).toISOString())}`),
  ]);
  // 容量估算：以樣本平均 JSON 長度 × 總筆數（粗估，含索引約再加 30%）
  let estBytes = null;
  if (total !== null && sampleRows?.length) {
    const avg = sampleRows.slice(0, 500)
      .reduce((s, x) => s + JSON.stringify(x).length, 0) / Math.min(500, sampleRows.length);
    estBytes = Math.round(total * avg * 1.3);
  }
  return {
    total,
    oldestAt: oldestR.ok ? (oldestR.body?.[0]?.created_at || null) : null,
    estBytes,
    cleanupCandidates: { 30: c30, 90: c90, 180: c180, 365: c365 },
    geoColumns: searchGeoColumns === true,
  };
}
async function handleSearchAdmin(req, res, q) {
  const action = q.action;
  if (action === 'stats' && req.method === 'GET') {
    const fetched = await fetchSearchRowsSince(taipeiDayStartMs(-37));
    if (!fetched.ok) return adminDbFail(res, fetched.r, action);
    const stats = computeSearchStats(fetched.rows);
    stats.capped = fetched.capped;
    stats.storage = await searchStorageInfo(fetched.rows);
    return sendJson(res, 200, { configured: true, ...stats });
  }
  if (action === 'trend' && req.method === 'GET') {
    const days = [7, 30, 90].includes(Number(q.days)) ? Number(q.days) : 30;
    const fetched = await fetchSearchRowsSince(taipeiDayStartMs(-(days - 1)));
    if (!fetched.ok) return adminDbFail(res, fetched.r, action);
    const todayStart = taipeiDayStartMs(0);
    const daily = [];
    for (let i = days - 1; i >= 0; i--) {
      const start = todayStart - i * 86400e3;
      const s = periodStats(fetched.rows, start, start + 86400e3);
      daily.push({
        date: taipeiDateStr(start), count: s.count, success: s.success,
        failed: s.failed, avgEstimate: s.avgEstimate, uniqueVisitors: s.uniqueVisitors,
      });
    }
    return sendJson(res, 200, { configured: true, days, daily, capped: fetched.capped });
  }
  if (action === 'detail' && req.method === 'GET') {
    const id = Number(q.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return sendJson(res, 400, { error: '缺少有效紀錄編號，請重新整理後再點一次。' });
    }
    const r = await searchSelect(`&id=eq.${id}&limit=1`);
    if (!r.ok) return adminDbFail(res, r, action);
    const record = (r.body || [])[0];
    if (!record) return sendJson(res, 404, { error: '這筆紀錄不存在，可能已被清理。' });
    const enc = encodeURIComponent(record.username);
    const histR = await searchSelect(
      `&username=ilike.*${enc}*&order=created_at.desc&limit=500`);
    const history = (histR.ok ? (histR.body || []) : [])
      .filter(x => lower(x.username) === lower(record.username))
      .slice(0, 100).map(publicSearchRow);
    const priced = history.filter(x => x.success && Number(x.estimate_twd) > 0);
    return sendJson(res, 200, {
      configured: true,
      record: publicSearchRow(record),
      history,
      historySummary: {
        count: history.length,
        firstAt: history.length ? history[history.length - 1].created_at : null,
        lastAt: history.length ? history[0].created_at : null,
        minEstimate: priced.length ? Math.min(...priced.map(x => Number(x.estimate_twd))) : null,
        maxEstimate: priced.length ? Math.max(...priced.map(x => Number(x.estimate_twd))) : null,
        latestEstimate: priced.length ? Number(priced[0].estimate_twd) : null,
      },
      geoNote: '位置為 IP 約略位置（城市級），不是 GPS 精確定位，可能與實際所在地有出入（例如使用 VPN）。',
    });
  }
  if (action === 'export' && req.method === 'GET') {
    const format = q.format === 'json' ? 'json' : 'csv';
    const geoKnownMissing = searchGeoColumns === false && Boolean(q.region || q.city);
    const { filters } = parseSearchFilters(
      geoKnownMissing ? { ...q, region: '', city: '' } : q);
    const filterQs = filters.length ? '&' + filters.join('&') : '';
    let r = await searchSelect(`&order=created_at.desc&limit=5000${filterQs}`);
    if (!r.ok && (q.region || q.city)) {
      // 位置欄位未建時去掉 region/city 篩選重查
      const retry = parseSearchFilters({ ...q, region: '', city: '' });
      r = await searchSelect(
        `&order=created_at.desc&limit=5000${retry.filters.length ? '&' + retry.filters.join('&') : ''}`);
    }
    if (!r.ok) return adminDbFail(res, r, action);
    const rows = (r.body || []).map(publicSearchRow);
    const stamp = taipeiDateStr(Date.now());
    if (format === 'json') {
      res.statusCode = 200;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('content-disposition', `attachment; filename="search-records-${stamp}.json"`);
      res.setHeader('cache-control', 'no-store');
      return res.end(JSON.stringify({ exported_at: new Date().toISOString(), count: rows.length, records: rows }, null, 2));
    }
    const cols = ['id', 'created_at', 'username', 'estimate_twd', 'mode', 'success',
      'country', 'region', 'city', 'timezone', 'lat', 'lng', 'device', 'browser', 'referer_host', 'ip_hash_short'];
    const lines = rows.map(x => cols.map(c => csvCell(x[c])).join(','));
    res.statusCode = 200;
    res.setHeader('content-type', 'text/csv; charset=utf-8');
    res.setHeader('content-disposition', `attachment; filename="search-records-${stamp}.csv"`);
    res.setHeader('cache-control', 'no-store');
    return res.end('\ufeff' + cols.join(',') + '\n' + lines.join('\n'));
  }
  if (action === 'cleanup' && req.method === 'POST') {
    let body = {};
    try { body = await readJson(req); } catch (e) {
      if (e?.code === 'PAYLOAD_TOO_LARGE') return sendJson(res, 413, { error: 'payload too large' });
    }
    const days = Number(body.olderThanDays);
    if (![30, 90, 180, 365].includes(days)) {
      return sendJson(res, 400, { error: '保留天數須為 30、90、180 或 365。' });
    }
    if (body.confirm !== true) {
      return sendJson(res, 400, { error: '清理前請先確認：刪除後無法復原。' });
    }
    const cutoff = new Date(Date.now() - days * 86400e3).toISOString();
    const r = await supabase(
      `/rest/v1/search_logs?created_at=lt.${encodeURIComponent(cutoff)}`,
      { method: 'DELETE', headers: { prefer: 'return=minimal,count=exact' } });
    if (!r.ok) return adminDbFail(res, r, action);
    const range = r.headers.get?.('content-range') || '';
    const deleted = Number(range.split('/')[1]);
    return sendJson(res, 200, {
      ok: true, olderThanDays: days, cutoff,
      deleted: Number.isFinite(deleted) ? deleted : null,
    });
  }
  return sendJson(res, 405, { error: 'method not allowed' });
}

// ---------- v4.0 管理員 action（密碼驗證後呼叫） ----------
const ADMIN_V4_ACTIONS = new Set(['reports', 'report-resolve', 'blacklist',
  'tickets', 'ticket-resolve', 'site-settings-admin', 'backup', 'analytics']);
// v5.1 搜尋紀錄後台 action（密碼驗證後）：stats / trend / detail / export / cleanup
const SEARCH_ADMIN_ACTIONS = new Set(['stats', 'trend', 'detail', 'export', 'cleanup']);

async function handleAdminV4(req, res, q) {
  const action = q.action;
  let body = {};
  if (req.method === 'POST') {
    try { body = await readJson(req); } catch (e) {
      if (e?.code === 'PAYLOAD_TOO_LARGE') return sendJson(res, 413, { error: 'payload too large' });
      body = {};
    }
  }

  if (action === 'reports' && req.method === 'GET') {
    const r = await supabase('/rest/v1/reports?select=*&order=created_at.desc&limit=100');
    if (!r.ok) return adminDbFail(res, r, action);
    const reports = r.body || [];
    let byId = new Map();
    const ids = [...new Set(reports.map(x => x.listing_id))];
    if (ids.length) {
      const lr = await supabase(`/rest/v1/listings?select=*&id=in.(${ids.join(',')})`);
      if (lr.ok) byId = new Map((lr.body || []).map(l => [l.id, publicListing(l)]));
    }
    return sendJson(res, 200, {
      configured: true,
      reports: reports.map(x => ({ ...x, listing: byId.get(x.listing_id) || null })),
    });
  }
  if (action === 'report-resolve' && req.method === 'POST') {
    const id = String(body.id || '');
    if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
    if (!['hide', 'dismiss'].includes(body.decision)) {
      return sendJson(res, 400, { error: 'decision 須為 hide 或 dismiss' });
    }
    const cur = await supabase(`/rest/v1/reports?select=*&id=eq.${id}&limit=1`);
    if (!cur.ok) return adminDbFail(res, cur, action);
    const report = (cur.body || [])[0];
    if (!report) return sendJson(res, 404, { error: '檢舉不存在' });
    if (report.status !== 'open') return sendJson(res, 409, { error: '這筆檢舉已經處理過了。' });
    if (body.decision === 'hide') {
      const hide = await supabase(`/rest/v1/listings?id=eq.${report.listing_id}`, {
        method: 'PATCH', headers: { prefer: 'return=minimal' },
        body: JSON.stringify({ status: 'hidden' }),
      });
      if (!hide.ok) return adminDbFail(res, hide, action);
    }
    const r = await supabase(`/rest/v1/reports?id=eq.${id}`, {
      method: 'PATCH', headers: { prefer: 'return=representation' },
      body: JSON.stringify({
        status: body.decision === 'hide' ? 'resolved' : 'dismissed',
        resolved_at: new Date().toISOString(),
      }),
    });
    if (!r.ok) return adminDbFail(res, r, action);
    return sendJson(res, 200, { ok: true });
  }
  if (action === 'blacklist') {
    if (req.method === 'GET') {
      const r = await supabase('/rest/v1/blacklist?select=*&order=created_at.desc&limit=500');
      if (!r.ok) return adminDbFail(res, r, action);
      return sendJson(res, 200, { configured: true, blacklist: r.body || [] });
    }
    if (req.method === 'POST') {
      const username = String(body.username || '').trim();
      if (!USERNAME_RE.test(username)) return sendJson(res, 400, { error: 'username 格式不正確' });
      const reason = String(body.reason || '').trim().slice(0, 500);
      const r = await supabase('/rest/v1/blacklist?on_conflict=username_lower', {
        method: 'POST',
        headers: { prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({ username_lower: lower(username), username, reason }),
      });
      if (!r.ok) return adminDbFail(res, r, action);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE') {
      const username = lower(q.username);
      if (!USERNAME_RE.test(username)) return sendJson(res, 400, { error: '缺少有效 username' });
      const r = await supabase(`/rest/v1/blacklist?username_lower=eq.${encodeURIComponent(username)}`, {
        method: 'DELETE', headers: { prefer: 'return=minimal' },
      });
      if (!r.ok) return adminDbFail(res, r, action);
      return sendJson(res, 200, { ok: true });
    }
  }
  if (action === 'tickets' && req.method === 'GET') {
    const r = await supabase('/rest/v1/tickets?select=*&order=created_at.desc&limit=100');
    if (!r.ok) return adminDbFail(res, r, action);
    return sendJson(res, 200, { configured: true, tickets: r.body || [] });
  }
  if (action === 'ticket-resolve' && req.method === 'POST') {
    const id = String(body.id || '');
    if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
    if (!['open', 'answered', 'closed'].includes(body.status)) {
      return sendJson(res, 400, { error: 'status 須為 open / answered / closed' });
    }
    const patch = { status: body.status, updated_at: new Date().toISOString() };
    if (body.admin_reply != null) {
      if (typeof body.admin_reply !== 'string') return sendJson(res, 400, { error: '回覆內容格式不正確。' });
      patch.admin_reply = body.admin_reply.slice(0, 5000);
    }
    const r = await supabase(`/rest/v1/tickets?id=eq.${id}`, {
      method: 'PATCH', headers: { prefer: 'return=representation' },
      body: JSON.stringify(patch),
    });
    if (!r.ok) return adminDbFail(res, r, action);
    if (!(r.body || []).length) return sendJson(res, 404, { error: '工單不存在' });
    return sendJson(res, 200, { ok: true });
  }
  if (action === 'site-settings-admin') {
    if (req.method === 'GET') {
      const s = await fetchSiteSettings();
      return sendJson(res, 200, s);
    }
    if (req.method === 'POST') {
      const ann = body.announcement && typeof body.announcement === 'object' && !Array.isArray(body.announcement) ? body.announcement : {};
      const ad = body.ad && typeof body.ad === 'object' && !Array.isArray(body.ad) ? body.ad : {};
      if ((body.announcement != null && ann !== body.announcement) ||
          (body.ad != null && ad !== body.ad)) {
        return sendJson(res, 400, { error: '設定格式不正確，請重新整理後再試。' });
      }
      const adUrl = String(ad.url || '').trim();
      if (adUrl && !adUrl.startsWith('https://')) {
        return sendJson(res, 400, { error: '廣告連結須為 https:// 開頭' });
      }
      const rows = [
        { key: 'announcement', value: { enabled: !!ann.enabled, text: String(ann.text || '').slice(0, 500) }, updated_at: new Date().toISOString() },
        { key: 'ad', value: { enabled: !!ad.enabled, text: String(ad.text || '').slice(0, 500), url: adUrl.slice(0, 500) }, updated_at: new Date().toISOString() },
      ];
      const r = await supabase('/rest/v1/site_settings?on_conflict=key', {
        method: 'POST',
        headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows),
      });
      if (!r.ok) return adminDbFail(res, r, action);
      return sendJson(res, 200, { ok: true, ...(await fetchSiteSettings()) });
    }
  }
  if (action === 'backup' && req.method === 'GET') {
    const tables = ['listings', 'wants', 'trades', 'ratings', 'reports', 'tickets', 'site_settings'];
    const out = { exported_at: new Date().toISOString(), _meta: { missingTables: [] } };
    for (const t of tables) {
      const r = await supabase(`/rest/v1/${t}?select=*&order=created_at.desc&limit=5000`)
        .catch(() => ({ ok: false }));
      // site_settings 無 created_at 欄位，失敗時改不排序重查
      const rr = r.ok ? r : await supabase(`/rest/v1/${t}?select=*&limit=5000`).catch(() => ({ ok: false }));
      out[t] = rr.ok ? (rr.body || []) : [];
      if (!rr.ok) out._meta.missingTables.push(t);
    }
    res.statusCode = 200;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('content-disposition',
      `attachment; filename="valuation-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.setHeader('cache-control', 'no-store');
    return res.end(JSON.stringify(out, null, 2));
  }
  if (action === 'analytics' && req.method === 'GET') {
    const [daily, listingsR, tradesR, reportsR] = await Promise.all([
      activitySeries(),
      supabase('/rest/v1/listings?select=id&limit=10000'),
      supabase('/rest/v1/trades?select=id&limit=10000'),
      supabase('/rest/v1/reports?select=id,status&limit=10000'),
    ]);
    const count = r => (r.ok ? (r.body || []).length : null);
    return sendJson(res, 200, {
      configured: true,
      daily,
      totals: {
        searches30d: daily.reduce((sum, d) => sum + d.count, 0),
        listings: count(listingsR),
        trades: count(tradesR),
        reports: count(reportsR),
        openReports: reportsR.ok
          ? (reportsR.body || []).filter(x => x.status === 'open').length : null,
      },
    });
  }
  return sendJson(res, 405, { error: 'method not allowed' });
}

function csvCell(v) {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // 防試算表公式注入
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function taipeiTodayStartUtc() {
  // Start of today in Asia/Taipei (UTC+8, no DST), as a UTC ISO string.
  const now = new Date();
  const taipei = new Date(now.getTime() + 8 * 3600e3);
  taipei.setUTCHours(0, 0, 0, 0);
  return new Date(taipei.getTime() - 8 * 3600e3).toISOString();
}

const PUBLIC_ACTIONS = new Set(['market', 'listings', 'estimates', 'wants', 'ratings',
  'namecheck', 'item', 'sellers', 'discussions', 'discussion', 'price-history',
  'record-prices', 'similar', 'rankings', 'site-settings', 'user-page', 'suggest',
  'public-stats', 'status', 'daily-report']);
export default async function handler(req, res) {
  const q = req.query || {};
  if (q.action && !PUBLIC_ACTIONS.has(q.action) && !ADMIN_V4_ACTIONS.has(q.action) && !SEARCH_ADMIN_ACTIONS.has(q.action)) {
    return sendJson(res, 400, { error: '不支援的操作，請重新整理頁面後再試。' });
  }
  if (PUBLIC_ACTIONS.has(q.action) && q.action !== 'record-prices' && req.method !== 'GET') {
    return sendJson(res, 405, { error: 'method not allowed' });
  }
  // v3.0 公開 action：不需管理員密碼
  if (q.action === 'market') return publicMarket(req, res);
  if (q.action === 'listings') return publicListings(req, res, q);
  if (q.action === 'estimates') return publicEstimates(req, res, q);
  if (q.action === 'wants') return publicWants(req, res);
  if (q.action === 'ratings') return publicRatings(req, res, q);
  if (q.action === 'namecheck') return publicNamecheck(req, res, q);
  if (q.action === 'item') return publicItem(req, res, q);
  if (q.action === 'sellers') return publicSellers(req, res, q);
  if (q.action === 'discussions') return publicDiscussions(req, res, q);
  if (q.action === 'discussion') return publicDiscussion(req, res, q);
  if (q.action === 'price-history') return publicPriceHistory(req, res, q);
  if (q.action === 'record-prices') return publicRecordPrices(req, res);
  if (q.action === 'similar') return publicSimilar(req, res, q);
  if (q.action === 'rankings') return publicRankings(req, res);
  if (q.action === 'site-settings') {
    if (!publicRateOk(req, 'site-settings', 120)) return tooMany(res);
    const s = await fetchSiteSettings();
    return sendJson(res, 200, { announcement: s.announcement, ad: s.ad, configured: s.configured });
  }
  if (q.action === 'user-page') return publicUserPage(req, res, q);
  if (q.action === 'suggest') return publicSuggest(req, res, q);
  if (q.action === 'daily-report') return publicDailyReport(req, res, q);
  if (q.action === 'public-stats') {
    // Public leaderboard: aggregate only (username, count, max estimate).
    if (!supabaseConfigured()) return sendJson(res, 200, { hot: [], top: [] });
    if (rateHit('public-stats:' + ipHash(req), 60, 60000)) return sendJson(res, 429, { error: 'too many requests' });
    try {
      const r = await supabase('/rest/v1/search_logs?select=username,estimate_twd,created_at&success=eq.true&order=created_at.desc&limit=10000');
      if (!r.ok) return sendJson(res, 200, { hot: [], top: [] });
      const weekAgo = Date.now() - 7 * 86400e3;
      const counts = new Map(), best = new Map();
      for (const x of r.body || []) {
        if (!x.username) continue;
        if (new Date(x.created_at).getTime() >= weekAgo) counts.set(x.username, (counts.get(x.username) || 0) + 1);
        if (x.estimate_twd > 0) best.set(x.username, Math.max(best.get(x.username) || 0, x.estimate_twd));
      }
      const hot = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([username, count]) => ({ username, count }));
      const top = [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([username, estimate_twd]) => ({ username, estimate_twd }));
      res.setHeader('cache-control', 'public, max-age=300');
      return sendJson(res, 200, { hot, top });
    } catch { return sendJson(res, 200, { hot: [], top: [] }); }
  }
  if (q.action === 'status') {
    return sendJson(res, 200, {
      configured: supabaseConfigured() && adminConfigured(),
      supabaseConfigured: supabaseConfigured(),
      adminConfigured: adminConfigured(),
    });
  }
  if (!adminConfigured() || !supabaseConfigured()) {
    return sendJson(res, 503, { error: '尚未設定搜尋紀錄（缺少環境變數）', configured: false });
  }
  const hash = ipHash(req);
  if (rateHit('admin:' + hash, 120, 60000)) return sendJson(res, 429, { error: 'too many requests' });
  // 先查失敗鎖定再驗密碼，避免鎖定形同虛設（正確密碼也要等鎖定期過）
  if (ratePeek('admin-fail:' + hash, 10, 10 * 60000)) {
    return sendJson(res, 429, { error: '登入失敗次數過多，請 10 分鐘後再試' });
  }
  if (!passwordOk(req.headers['x-admin-password'])) {
    rateHit('admin-fail:' + hash, 10, 10 * 60000);
    return sendJson(res, 401, { error: '密碼錯誤' });
  }

  if (SEARCH_ADMIN_ACTIONS.has(q.action)) {
    try { return await handleSearchAdmin(req, res, q); }
    catch { return sendJson(res, 502, { error: '後台操作失敗，請稍後再試。', retryable: true }); }
  }
  if (ADMIN_V4_ACTIONS.has(q.action)) {
    try { return await handleAdminV4(req, res, q); }
    catch { return sendJson(res, 502, { error: '後台操作失敗' }); }
  }

  const page = Math.min(10000, Math.max(1, parseInt(q.page) || 1));
  const pageSize = [10, 25, 50, 100].includes(parseInt(q.pageSize)) ? parseInt(q.pageSize) : 25;
  const geoKnownMissing = searchGeoColumns === false && Boolean(q.region || q.city);
  const parsed = parseSearchFilters(
    geoKnownMissing ? { ...q, region: '', city: '' } : q);
  const sort = SEARCH_SORTS[q.sort] ? q.sort : 'newest';
  const filterQs = parsed.filters.length ? '&' + parsed.filters.join('&') : '';

  try {
    if (q.export === 'csv') {
      // 舊版相容：等同 action=export&format=csv
      return await handleSearchAdmin(req, res, { ...q, action: 'export', format: 'csv' });
    }

    const offset = (page - 1) * pageSize;
    let listR = await searchSelect(
      `&order=${SEARCH_SORTS[sort]}&limit=${pageSize}&offset=${offset}${filterQs}`,
      { headers: { prefer: 'count=exact' } });
    if (!listR.ok && (parsed.region || parsed.city)) {
      // 位置欄位未建：去掉 region/city 篩選重查，並在回應標示
      const retry = parseSearchFilters({ ...q, region: '', city: '' });
      listR = await searchSelect(
        `&order=${SEARCH_SORTS[sort]}&limit=${pageSize}&offset=${offset}` +
        (retry.filters.length ? '&' + retry.filters.join('&') : ''),
        { headers: { prefer: 'count=exact' } });
      if (listR.ok) listR.geoFilterIgnored = true;
    }
    if (!listR.ok) return sendJson(res, 502, { error: '讀取紀錄失敗，請確認資料表與環境變數' });
    const range = listR.headers.get('content-range') || '';
    const total = Number(range.split('/')[1]) || (listR.body || []).length;

    return sendJson(res, 200, {
      records: (listR.body || []).map(publicSearchRow),
      total, page, pageSize, sort,
      geoColumns: searchGeoColumns === true,
      geoFilterIgnored: !!listR.geoFilterIgnored || geoKnownMissing,
    });
  } catch {
    return sendJson(res, 502, { error: '讀取紀錄失敗' });
  }
}
