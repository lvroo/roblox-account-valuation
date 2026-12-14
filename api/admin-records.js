// GET /api/admin-records — password-protected search records for the admin page.
// Auth: x-admin-password header checked against ADMIN_PASSWORD (timing-safe).
// ?action=status is public and only reports whether setup is complete.
// v3.0 公開 action（在管理員密碼檢查之前處理，皆限流、優雅降級）：
//   market / listings / wants / ratings / namecheck / item
// 市集表格（listings/wants/ratings）未建立或 Supabase 未設定時回
// {configured:false,...} HTTP 200，絕不讓公開頁面壞掉。
import { sendJson, ipHash, rateHit, ratePeek, passwordOk, supabase, supabaseConfigured, adminConfigured } from './_records.js';
import { jfetch, pool, rolimons, roliInfo } from '../lib/roblox.mjs';
import {
  THIRDPARTY_CHECKED_AT, GAMEPASS_THIRDPARTY, TOYCODE_PRICES_USD,
  AGE_VALUE_TABLE, MARKETPLACE_SOURCES, ROBUX_MARKET_USD_PER_1000,
} from '../lib/thirdparty-data.mjs';
import { estimateAccounts } from '../lib/valuation.mjs';

const publicRateOk = (req, action, max) => !rateHit(`pub:${action}:` + ipHash(req), max, 60000);
const tooMany = res => sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
// PostgREST ilike 關鍵字清理（與後台搜尋相同規則，另去掉 * 萬用字元）
const cleanKeyword = v => String(v || '').trim().slice(0, 60).replace(/[%_,()*]/g, '');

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
  const maxPrice = Math.floor(Number(q.maxPrice));
  if (Number.isFinite(maxPrice) && maxPrice > 0) filters.push(`price_twd=lte.${maxPrice}`);
  const order = q.sort === 'priceAsc' ? 'price_twd.asc'
    : q.sort === 'priceDesc' ? 'price_twd.desc' : 'created_at.desc';
  try {
    const r = await supabase(`/rest/v1/listings?select=id,seller_username,account_username,title,price_twd,description,contact,created_at&${filters.join('&')}&order=${order}&limit=50`);
    if (!r.ok || !Array.isArray(r.body)) return sendJson(res, 200, { configured: false, listings: [] });
    // v3.2：本站估價不回存的舊值（含舊手填），前端先顯示骨架，
    // 再打 action=estimates 實時重算填入（8 分鐘短快取）。
    const listings = r.body.map(l => ({ ...l, estimate_twd: null, estimate_pending: true }));
    return sendJson(res, 200, { configured: true, listings });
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
    const r = await supabase('/rest/v1/wants?select=id,buyer_username,title,budget_twd,description,contact,created_at&status=eq.active&order=created_at.desc&limit=50');
    if (!r.ok || !Array.isArray(r.body)) return sendJson(res, 200, { configured: false, wants: [] });
    return sendJson(res, 200, { configured: true, wants: r.body });
  } catch { return sendJson(res, 200, { configured: false, wants: [] }); }
}

async function publicRatings(req, res, q) {
  if (!publicRateOk(req, 'ratings', 60)) return tooMany(res);
  const empty = configured => sendJson(res, 200, { configured, summary: { count: 0, avg: null }, recent: [] });
  const username = String(q.username || '').trim().slice(0, 20);
  if (!supabaseConfigured()) return empty(false);
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return empty(true);
  try {
    // ilike 模糊查再以 JS 精確比對（底線在 LIKE 是萬用字元，不能直接 ilike 等值）
    const r = await supabase(`/rest/v1/ratings?select=seller_username,rating,comment,created_at&seller_username=ilike.*${encodeURIComponent(username)}*&order=created_at.desc&limit=1000`);
    if (!r.ok || !Array.isArray(r.body)) return empty(false);
    const rows = r.body.filter(x => String(x.seller_username || '').toLowerCase() === username.toLowerCase());
    const count = rows.length;
    const avg = count ? Math.round(rows.reduce((s, x) => s + Number(x.rating || 0), 0) / count * 100) / 100 : null;
    const recent = rows.slice(0, 20).map(x => ({ rating: x.rating, comment: x.comment, created_at: x.created_at }));
    return sendJson(res, 200, { configured: true, summary: { count, avg }, recent });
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

function csvCell(v) {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function taipeiTodayStartUtc() {
  // Start of today in Asia/Taipei (UTC+8, no DST), as a UTC ISO string.
  const now = new Date();
  const taipei = new Date(now.getTime() + 8 * 3600e3);
  taipei.setUTCHours(0, 0, 0, 0);
  return new Date(taipei.getTime() - 8 * 3600e3).toISOString();
}

export default async function handler(req, res) {
  const q = req.query || {};
  // v3.0 公開 action：不需管理員密碼
  if (q.action === 'market') return publicMarket(req, res);
  if (q.action === 'listings') return publicListings(req, res, q);
  if (q.action === 'estimates') return publicEstimates(req, res, q);
  if (q.action === 'wants') return publicWants(req, res);
  if (q.action === 'ratings') return publicRatings(req, res, q);
  if (q.action === 'namecheck') return publicNamecheck(req, res, q);
  if (q.action === 'item') return publicItem(req, res, q);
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

  const page = Math.max(1, parseInt(q.page) || 1);
  const pageSize = Math.min(100, Math.max(5, parseInt(q.pageSize) || 25));
  const keyword = String(q.q || '').trim().slice(0, 40).replace(/[%_,()]/g, '');
  const from = /^\d{4}-\d{2}-\d{2}$/.test(q.from || '') ? q.from : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(q.to || '') ? q.to : '';
  const filters = [];
  if (keyword) filters.push(`username=ilike.*${encodeURIComponent(keyword)}*`);
  if (from) filters.push(`created_at=gte.${from}T00:00:00%2B08:00`);
  if (to) {
    const end = new Date(new Date(to + 'T00:00:00+08:00').getTime() + 86400e3).toISOString();
    filters.push(`created_at=lt.${encodeURIComponent(end)}`);
  }
  const filterQs = filters.length ? '&' + filters.join('&') : '';

  try {
    if (q.export === 'csv') {
      const r = await supabase(`/rest/v1/search_logs?select=created_at,username,estimate_twd,mode,success,country,device,browser,referer_host&order=created_at.desc&limit=5000${filterQs}`);
      if (!r.ok) return sendJson(res, 502, { error: '讀取紀錄失敗' });
      const head = 'time,username,estimate_twd,mode,success,country,device,browser,referer_host';
      const lines = (r.body || []).map(x => [x.created_at, x.username, x.estimate_twd, x.mode, x.success, x.country, x.device, x.browser, x.referer_host].map(csvCell).join(','));
      res.statusCode = 200;
      res.setHeader('content-type', 'text/csv; charset=utf-8');
      res.setHeader('content-disposition', 'attachment; filename="search-records.csv"');
      res.setHeader('cache-control', 'no-store');
      return res.end('\ufeff' + head + '\n' + lines.join('\n'));
    }

    const offset = (page - 1) * pageSize;
    const [listR, statsR] = await Promise.all([
      supabase(`/rest/v1/search_logs?select=id,created_at,username,estimate_twd,mode,success,country,device,browser,referer_host&order=created_at.desc&limit=${pageSize}&offset=${offset}${filterQs}`,
        { headers: { prefer: 'count=exact' } }),
      supabase('/rest/v1/search_logs?select=username,created_at&order=created_at.desc&limit=10000'),
    ]);
    if (!listR.ok) return sendJson(res, 502, { error: '讀取紀錄失敗，請確認資料表與環境變數' });
    const range = listR.headers.get('content-range') || '';
    const total = Number(range.split('/')[1]) || (listR.body || []).length;

    const rows = statsR.ok ? (statsR.body || []) : [];
    const todayStart = taipeiTodayStartUtc();
    const counts = new Map();
    let today = 0;
    for (const x of rows) {
      counts.set(x.username, (counts.get(x.username) || 0) + 1);
      if (x.created_at >= todayStart) today++;
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([username, count]) => ({ username, count }));

    return sendJson(res, 200, {
      records: listR.body || [],
      total, page, pageSize,
      stats: {
        today,
        totalAll: rows.length,
        uniqueUsernames: counts.size,
        top,
        statsCapped: rows.length >= 10000,
      },
    });
  } catch {
    return sendJson(res, 502, { error: '讀取紀錄失敗' });
  }
}
