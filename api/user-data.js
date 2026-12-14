// /api/user-data — cloud sync for logged-in Roblox users.
//   GET    -> { data: { kind: {payload, updated_at} }, history: [...] }
//   PUT    { kind, payload } -> upsert one kind for the session user
//   DELETE ?action=history   -> clear the session user's search history
// v3.0 市集（已驗證用戶）：listing / want / trade / mine
// v4.0 擴充（皆綁 session，表未建時登入寫入 503 提示 supabase-v4.sql，
//       登入讀取回 configured:false + 空資料，不讓頁面壞掉）：
//   report / favorites+favorite / notifications(+read) / messages+message
//   offers+offer+offer-respond / listing-renew / listing-promote（扣點）
//   points / checkin / task / invite-redeem / follow
//   discussion / discussion-reply / ticket(s) / pin-set / pin-status
//   discord-test；user_data kinds 擴充 namewatch/pricealerts/ledger/
//   accounts/settings（settings.webhookUrl 僅 Discord webhook）
// Every operation is scoped to the roblox_user_id in the signed session
// cookie; a client can never read or write another user's rows.
import crypto from 'node:crypto';
import { sessionUser, lookupRobloxUser } from './_auth.js';
import { sendJson, rateHit, supabase, supabaseConfigured } from './_records.js';
import { estimateAccount } from '../lib/valuation.mjs';

const KINDS = new Set(['snapshots', 'params', 'supplement', 'watchlist',
  'namewatch', 'pricealerts', 'ledger', 'accounts', 'settings']);
const MAX_PAYLOAD_BYTES = 200 * 1024;
const DISCORD_WEBHOOK_PREFIX = 'https://discord.com/api/webhooks/';

async function readJsonLarge(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_PAYLOAD_BYTES + 16384) throw new Error('payload too large');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return {}; }
}

function validPayload(kind, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  let bytes = 0;
  try { bytes = Buffer.byteLength(JSON.stringify(payload), 'utf8'); } catch { return false; }
  if (bytes > MAX_PAYLOAD_BYTES) return false;
  if (kind === 'snapshots') {
    if (!Array.isArray(payload.items) || payload.items.length > 100) return false;
    if (payload.deleted != null && (!Array.isArray(payload.deleted) || payload.deleted.length > 500)) return false;
    return payload.items.every(s => s && typeof s === 'object' &&
      typeof s.username === 'string' && s.username.length <= 20 &&
      Number.isFinite(Number(s.marketNT)));
  }
  if (kind === 'params') {
    const v = payload.values;
    return v && typeof v === 'object' && !Array.isArray(v) &&
      Object.keys(v).length <= 20 &&
      Object.values(v).every(x => Number.isFinite(Number(x)));
  }
  if (kind === 'watchlist') {
    if (!Array.isArray(payload.items) || payload.items.length > 50) return false;
    return payload.items.every(w => w && typeof w === 'object' &&
      typeof w.username === 'string' && w.username.length <= 20 &&
      Number.isFinite(Number(w.lastNT ?? 0)));
  }
  if (kind === 'supplement') {
    const v = payload.values;
    return v && typeof v === 'object' && !Array.isArray(v) &&
      Array.isArray(v.manual ?? []) && (v.manual ?? []).length <= 50;
  }
  // v4.0 kinds：寬鬆驗證（限大小已在上方、頂層陣列限長、鍵數限量）
  if (['namewatch', 'pricealerts', 'ledger', 'accounts', 'settings'].includes(kind)) {
    const entries = Object.entries(payload);
    if (entries.length > 40) return false;
    for (const [, v] of entries) {
      if (Array.isArray(v) && v.length > 200) return false;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const vv of Object.values(v)) if (Array.isArray(vv) && vv.length > 200) return false;
      }
    }
    if (kind === 'settings') {
      const url = payload.webhookUrl ?? payload.values?.webhookUrl;
      if (url != null && url !== '') {
        if (typeof url !== 'string' || url.length > 300 || !url.startsWith(DISCORD_WEBHOOK_PREFIX)) return false;
      }
    }
    return true;
  }
  return false;
}

// ---------- 共用 ----------
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PRICE_TWD = 100000000;
const NOT_READY = { configured: false, error: '資料表尚未建立，請站長執行 supabase-v4.sql' };
const notReady = res => sendJson(res, 503, NOT_READY);
// 只有「表真的不存在」才算未設定（PostgREST PGRST205 / PG 42P01）；
// 其他 DB 錯誤（權限、約束、逾時等）回可重試的 502 並記錄，
// 不再一律誤報「資料庫尚未設定」（v4.0.1）。
function isMissingTable(r) {
  const code = r?.body?.code;
  if (code === 'PGRST205' || code === '42P01') return true;
  const msg = String(r?.body?.message || '');
  return r?.status === 404 && /schema cache|relation .* does not exist|could not find the table/i.test(msg);
}
function dbFail(res, r, ctx) {
  console.error('[user-data]', ctx || 'db', 'status=' + (r?.status ?? '?'),
    'code=' + (r?.body?.code || '-'), String(r?.body?.message || '').slice(0, 200));
  if (isMissingTable(r)) return notReady(res);
  return sendJson(res, 502, { error: '操作失敗，請稍後再試', retryable: true });
}
// helper 回傳分類：{notReady:true} 或 {error:true, db:r}
const classify = r => (isMissingTable(r) ? { notReady: true } : { error: true, db: r });
const lower = s => String(s || '').trim().toLowerCase();
const nowIso = () => new Date().toISOString();
const taipeiDate = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

function textField(v, max, required) {
  if (v == null) return required ? { error: '缺少必填欄位' } : { value: '' };
  if (typeof v !== 'string') return { error: '欄位格式不正確' };
  const s = v.trim();
  if (required && !s) return { error: '缺少必填欄位' };
  if (s.length > max) return { error: `欄位過長（上限 ${max} 字）` };
  return { value: s };
}
function priceField(v, required) {
  if (v == null || v === '') return required ? { error: '缺少價格' } : { value: null };
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_PRICE_TWD) return { error: '價格超出範圍' };
  return { value: Math.round(n) };
}
const sbGet = path => supabase(path);
const sbInsert = (table, row, prefer = 'return=representation') => supabase(`/rest/v1/${table}`, {
  method: 'POST', headers: { prefer }, body: JSON.stringify(row),
});
const sbPatch = (path, row) => supabase(path, {
  method: 'PATCH', headers: { prefer: 'return=representation' }, body: JSON.stringify(row),
});

// 公開刊登形狀（與 admin-records 一致）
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
async function fetchListing(id) {
  if (!UUID_RE.test(String(id || ''))) return { bad: true };
  const r = await sbGet(`/rest/v1/listings?select=*&id=eq.${id}&limit=1`);
  if (!r.ok) return classify(r);
  return { row: (r.body || [])[0] || null };
}

// 通知（best effort，失敗不影響主流程；dedupe 重複忽略）
// v4.0.1：notifications 的 dedupe unique 是 partial index
// (where dedupe_key is not null)，PostgREST on_conflict 無法推斷
// partial index 會整筆失敗，改先查後插，409 視為已存在。
async function insertNotification(row) {
  if (row.dedupe_key) {
    const exist = await sbGet('/rest/v1/notifications?select=id' +
      `&recipient_roblox_user_id=eq.${row.recipient_roblox_user_id}` +
      `&dedupe_key=eq.${encodeURIComponent(row.dedupe_key)}&limit=1`);
    if (!exist.ok) return exist;
    if ((exist.body || []).length) return { ok: true, created: false, body: [] };
  }
  const r = await sbInsert('notifications', row);
  if (!r.ok && r.status === 409) return { ok: true, created: false, body: [] };
  return { ...r, created: r.ok && (r.body || []).length > 0 };
}
async function notify(recipientId, recipientUsername, { type, title, body = '', dedupe_key = null, link_tab = null }) {
  try {
    if (!recipientId) return;
    const r = await insertNotification({
      recipient_roblox_user_id: recipientId, recipient_username: recipientUsername || null,
      type, title, body, dedupe_key, link_tab,
    });
    if (!r.ok) {
      console.error('[user-data] notify status=' + r.status,
        'code=' + (r.body?.code || '-'), String(r.body?.message || '').slice(0, 200));
    }
  } catch {}
}

// ---------- 交易 PIN ----------
function pinHash(salt, pin) {
  return crypto.createHash('sha256').update(salt + '|' + String(pin)).digest('hex');
}
async function pinRow(userId) {
  const r = await sbGet(`/rest/v1/user_security?select=*&roblox_user_id=eq.${userId}&limit=1`);
  if (!r.ok) return classify(r);
  return { row: (r.body || [])[0] || null };
}
// 有設定 PIN 時驗證；表未建視為未設定（不擋既有功能）。回 true 表示放行。
async function pinOk(res, user, provided) {
  const { row } = await pinRow(user.id);
  if (!row) return true;
  const given = String(provided ?? '');
  const a = Buffer.from(pinHash(row.pin_salt, given));
  const b = Buffer.from(row.pin_hash);
  if (given && a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  sendJson(res, 403, { error: '需要交易 PIN', needPin: true });
  return false;
}

// ---------- 點數 ----------
const INVITE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function makeInviteCode() {
  let out = '';
  for (let i = 0; i < 8; i++) out += INVITE_ALPHABET[crypto.randomInt(INVITE_ALPHABET.length)];
  return out;
}
async function ensurePoints(user) {
  const r = await sbGet(`/rest/v1/user_points?select=*&roblox_user_id=eq.${user.id}&limit=1`);
  if (!r.ok) return classify(r);
  if ((r.body || [])[0]) return { row: r.body[0] };
  for (let i = 0; i < 5; i++) {
    const ins = await sbInsert('user_points', {
      roblox_user_id: user.id, username: user.username, points: 0, invite_code: makeInviteCode(),
    });
    if (ins.ok && (ins.body || [])[0]) return { row: ins.body[0] };
    // invite_code 撞號或併發建立：重查一次
    const again = await sbGet(`/rest/v1/user_points?select=*&roblox_user_id=eq.${user.id}&limit=1`);
    if (again.ok && (again.body || [])[0]) return { row: again.body[0] };
    if (!ins.ok && ins.status !== 409) return classify(ins);
  }
  return { error: true, db: { status: 409, body: { code: 'points_ensure_conflict', message: 'user_points 建立衝突重試耗盡' } } };
}
// 發點（dedupe_key 有值時重複回 awarded:false）。
// 回 {notReady} / {error,db} / {awarded, points}
// v4.0.1：point_events 的 dedupe unique 是 partial index
// (where dedupe_key is not null)，PostgREST on_conflict 無法推斷
// partial index，簽到/任務/邀請全數失敗被誤報未設定。
// 改先查 dedupe_key、不存在再 insert，409（併發）視為已領取。
async function awardPoints(user, kind, pts, dedupeKey) {
  const ensured = await ensurePoints(user);
  if (ensured.notReady || ensured.error) return ensured;
  if (dedupeKey) {
    const exist = await sbGet('/rest/v1/point_events?select=id' +
      `&roblox_user_id=eq.${user.id}&dedupe_key=eq.${encodeURIComponent(dedupeKey)}&limit=1`);
    if (!exist.ok) return classify(exist);
    if ((exist.body || []).length) return { awarded: false, points: ensured.row.points };
  }
  const ev = await sbInsert('point_events', {
    roblox_user_id: user.id, kind, points: pts, dedupe_key: dedupeKey,
  });
  if (!ev.ok) {
    if (ev.status === 409 && dedupeKey) {
      const cur = await sbGet(`/rest/v1/user_points?select=points&roblox_user_id=eq.${user.id}&limit=1`);
      return { awarded: false, points: cur.ok ? ((cur.body || [])[0]?.points ?? ensured.row.points) : ensured.row.points };
    }
    return classify(ev);
  }
  const next = Math.max(0, Number(ensured.row.points || 0) + pts);
  const upd = await sbPatch(`/rest/v1/user_points?roblox_user_id=eq.${user.id}`,
    { points: next, username: user.username, updated_at: nowIso() });
  if (!upd.ok) {
    // 餘額更新失敗：撤銷剛寫入的事件，避免重試時被 dedupe 擋住永遠領不到
    const evId = (ev.body || [])[0]?.id;
    if (evId) {
      await supabase(`/rest/v1/point_events?id=eq.${evId}`, {
        method: 'DELETE', headers: { prefer: 'return=minimal' },
      }).catch(() => {});
    }
    return classify(upd);
  }
  return { awarded: true, points: next };
}

// ---------- 市集 + v4 動作 ----------
const V4_ACTIONS = new Set(['listing', 'want', 'trade', 'mine', 'report',
  'favorites', 'favorite', 'notifications', 'notification', 'notifications-read',
  'messages', 'message', 'messages-read', 'offers', 'offer', 'offer-respond',
  'listing-renew', 'listing-promote', 'points', 'checkin', 'task', 'invite-redeem',
  'follow', 'discussion', 'discussion-reply', 'ticket', 'tickets',
  'pin-set', 'pin-status', 'discord-test']);

async function handleMine(res, user) {
  const [listR, wantR, tradeR, reportR] = await Promise.all([
    sbGet(`/rest/v1/listings?select=*&seller_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
    sbGet(`/rest/v1/wants?select=*&buyer_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
    sbGet(`/rest/v1/trades?select=*&reporter_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
    sbGet(`/rest/v1/reports?select=*&reporter_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
  ]);
  if (!listR.ok || !wantR.ok || !tradeR.ok) return dbFail(res, !listR.ok ? listR : !wantR.ok ? wantR : tradeR, 'mine');
  const listings = (listR.body || []).map(l => ({
    ...publicListing(l), seller_roblox_user_id: l.seller_roblox_user_id,
  }));
  return sendJson(res, 200, {
    configured: true, listings, wants: wantR.body || [], trades: tradeR.body || [],
    myReports: reportR.ok ? (reportR.body || []) : [],
  });
}

function validVideoUrl(v) {
  if (v == null || v === '') return { value: null };
  if (typeof v !== 'string' || v.length > 300) return { error: 'video_url 格式不正確' };
  let u;
  try { u = new URL(v.trim()); } catch { return { error: 'video_url 格式不正確' }; }
  const host = u.hostname.toLowerCase();
  const okHost = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be',
    'tiktok.com', 'www.tiktok.com', 'vm.tiktok.com'].includes(host);
  if (u.protocol !== 'https:' || !okHost) {
    return { error: 'video_url 僅允許 YouTube / TikTok 連結' };
  }
  return { value: u.toString() };
}

async function handleListingCreate(res, user, b) {
  const account = String(b.account_username || '').trim();
  if (!USERNAME_RE.test(account)) return sendJson(res, 400, { error: 'account_username 格式不正確' });
  // 防冒名：只能刊登自己已驗證的帳號
  if (lower(account) !== lower(user.username)) {
    return sendJson(res, 403, {
      error: `只能刊登你已驗證的帳號（${user.username}），不能刊登他人帳號`,
    });
  }
  const listingType = b.listing_type == null ? 'sale' : String(b.listing_type);
  if (!['sale', 'auction'].includes(listingType)) {
    return sendJson(res, 400, { error: 'listing_type 須為 sale 或 auction' });
  }
  let auctionEndsAt = null;
  if (listingType === 'auction') {
    const t = Date.parse(b.auction_ends_at || '');
    if (!Number.isFinite(t) || t <= Date.now() || t > Date.now() + 90 * 86400e3) {
      return sendJson(res, 400, { error: 'auction_ends_at 須為未來 90 天內的時間' });
    }
    auctionEndsAt = new Date(t).toISOString();
  }
  const video = validVideoUrl(b.video_url);
  if (video.error) return sendJson(res, 400, { error: video.error });
  const title = textField(b.title, 80, true);
  const price = priceField(b.price_twd, true);
  const description = textField(b.description, 1000, false);
  const contact = textField(b.contact, 120, false);
  const bad = [title, price, description, contact].find(x => x.error);
  if (bad) return sendJson(res, 400, { error: bad.error });

  // 黑名單（賣家/帳號命中拒絕；表未建不擋）
  const bl = await sbGet('/rest/v1/blacklist?select=username_lower&username_lower=in.(' +
    `${encodeURIComponent(lower(user.username))},${encodeURIComponent(lower(account))})`);
  if (bl.ok && (bl.body || []).length) {
    return sendJson(res, 403, { error: '此帳號已被站方列入黑名單，無法刊登' });
  }
  // 同帳號已有 active 未到期刊登 → 409
  const dup = await sbGet('/rest/v1/listings?select=id,account_username,expires_at,status' +
    `&status=eq.active&account_username=ilike.*${encodeURIComponent(account)}*&limit=20`);
  if (dup.ok && (dup.body || []).some(l => lower(l.account_username) === lower(account) &&
      (!l.expires_at || Date.parse(l.expires_at) > Date.now()))) {
    return sendJson(res, 409, { error: '此帳號已有進行中的刊登，請先下架或等到期' });
  }

  // 本站估價伺服器實時計算（前端傳值忽略）；查無帳號拒絕
  const est = await estimateAccount(account);
  if (!est.ok && est.reason === 'not_found') {
    return sendJson(res, 400, { error: '查無此 Roblox 帳號，請確認 username 是否正確' });
  }
  const estimateTwd = est.ok && est.estimateTwd > 0 ? Math.min(est.estimateTwd, MAX_PRICE_TWD) : null;
  // 異常偵測：售價偏離實時估價過大時標示（不擋刊登）
  let anomaly = null;
  if (estimateTwd) {
    const ratio = price.value / estimateTwd;
    if (ratio > 3) anomaly = `售價為本站估價的 ${ratio.toFixed(1)} 倍，價格異常偏高，請買家謹慎查證`;
    else if (ratio < 0.2) anomaly = `售價僅為本站估價的 ${Math.round(ratio * 100)}%，價格異常偏低，請買家謹慎查證`;
  }
  const baseRow = {
    seller_roblox_user_id: user.id, seller_username: user.username,
    account_username: est.ok ? est.username : account, title: title.value,
    price_twd: price.value, estimate_twd: estimateTwd,
    description: description.value, contact: contact.value, status: 'active',
  };
  const v4Row = {
    ...baseRow, listing_type: listingType, auction_ends_at: auctionEndsAt,
    expires_at: new Date(Date.now() + 30 * 86400e3).toISOString(),
    video_url: video.value, anomaly,
  };
  let ins = await sbInsert('listings', v4Row);
  let degraded = false;
  if (!ins.ok) {
    // v4 欄位未建（supabase-v4.sql 未跑）時退回 v3 欄位刊登，不讓市集壞掉
    ins = await sbInsert('listings', baseRow);
    degraded = ins.ok;
  }
  if (!ins.ok) return dbFail(res, ins, 'listing');
  const saved = (ins.body || [])[0] || null;
  // 通知追蹤此賣家者（best effort）
  if (saved?.id) {
    try {
      const fol = await sbGet('/rest/v1/follows?select=follower_roblox_user_id,follower_username' +
        `&seller_username_lower=eq.${encodeURIComponent(lower(user.username))}&limit=500`);
      if (fol.ok && (fol.body || []).length) {
        // 先查已通知者再批次 insert（partial index 不能用 on_conflict）
        const dedupeKey = `listing:${saved.id}`;
        const exist = await sbGet('/rest/v1/notifications?select=recipient_roblox_user_id' +
          `&dedupe_key=eq.${encodeURIComponent(dedupeKey)}&limit=500`);
        const done = new Set(exist.ok ? (exist.body || []).map(n => Number(n.recipient_roblox_user_id)) : []);
        const rows = fol.body
          .filter(f => !done.has(Number(f.follower_roblox_user_id)))
          .map(f => ({
            recipient_roblox_user_id: f.follower_roblox_user_id,
            recipient_username: f.follower_username,
            type: 'listing', title: `${user.username} 發布了新刊登`,
            body: title.value, dedupe_key: dedupeKey, link_tab: 'market',
          }));
        if (rows.length) {
          const ins = await sbInsert('notifications', rows, 'return=minimal');
          if (!ins.ok && ins.status === 409) {
            for (const row of rows) await insertNotification(row).catch(() => {});
          } else if (!ins.ok) {
            console.error('[user-data] notify-followers status=' + ins.status,
              'code=' + (ins.body?.code || '-'), String(ins.body?.message || '').slice(0, 200));
          }
        }
      }
    } catch {}
  }
  return sendJson(res, 200, {
    ok: true, id: saved?.id ?? null, anomaly, listing_type: listingType,
    expires_at: v4Row.expires_at, ...(degraded ? { warning: 'v4 欄位未建立，請站長執行 supabase-v4.sql' } : {}),
    estimate_twd: est.ok ? est.estimateTwd : null, estimate_at: est.estimatedAt,
    inventory_public: est.ok ? est.inventoryPublic : null,
  });
}

async function handleTradeCreate(res, user, b) {
  const counterparty = String(b.counterparty_username || '').trim();
  if (!USERNAME_RE.test(counterparty)) return sendJson(res, 400, { error: 'counterparty_username 格式不正確' });
  if (lower(counterparty) === lower(user.username)) {
    return sendJson(res, 400, { error: '不能給自己評分' });
  }
  const price = priceField(b.price_twd, false);
  const comment = textField(b.comment, 500, false);
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return sendJson(res, 400, { error: 'rating 須為 1–5 整數' });
  }
  const bad = [price, comment].find(x => x.error);
  if (bad) return sendJson(res, 400, { error: bad.error });
  const tradeR = await sbInsert('trades', {
    reporter_roblox_user_id: user.id, reporter_username: user.username,
    counterparty_username: counterparty, price_twd: price.value,
    rating, comment: comment.value, status: 'active',
  });
  if (!tradeR.ok) return dbFail(res, tradeR, 'trade');
  const ratingR = await sbInsert('ratings', {
    seller_username: counterparty, rater_roblox_user_id: user.id,
    rater_username: user.username, rating, comment: comment.value, status: 'active',
  }, 'return=minimal');
  if (!ratingR.ok) return dbFail(res, ratingR, 'trade-rating');
  const saved = (tradeR.body || [])[0] || null;
  // 通知對方收到評價（解析 userId，失敗不影響主流程）
  try {
    const other = await lookupRobloxUser(counterparty);
    if (other?.id) {
      await notify(other.id, other.username, {
        type: 'rating', title: '你收到一筆成交評價',
        body: `${user.username} 給了你 ${rating} 星評價`,
        dedupe_key: saved?.id ? `trade-rating:${saved.id}` : null, link_tab: 'profile',
      });
    }
  } catch {}
  return sendJson(res, 200, { ok: true, id: saved?.id ?? null });
}

async function handleV4(req, res, user, q) {
  const action = q.action;
  if (req.method === 'GET') {
    if (action === 'mine') return handleMine(res, user);
    if (action === 'favorites') {
      const r = await sbGet(`/rest/v1/favorites?select=*&roblox_user_id=eq.${user.id}&order=created_at.desc&limit=200`);
      if (!r.ok) return sendJson(res, 200, { configured: false, favorites: [] });
      const favs = r.body || [];
      let byId = new Map();
      if (favs.length) {
        const ids = favs.map(f => f.listing_id).join(',');
        const lr = await sbGet(`/rest/v1/listings?select=*&id=in.(${ids})`);
        if (lr.ok) byId = new Map((lr.body || []).map(l => [l.id, publicListing(l)]));
      }
      return sendJson(res, 200, {
        configured: true,
        favorites: favs.map(f => ({
          listing_id: f.listing_id, price_at_save: f.price_at_save,
          created_at: f.created_at, listing: byId.get(f.listing_id) || null,
        })),
      });
    }
    if (action === 'notifications') {
      const r = await sbGet(`/rest/v1/notifications?select=*&recipient_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`);
      if (!r.ok) return sendJson(res, 200, { configured: false, notifications: [], unread: 0 });
      const rows = r.body || [];
      return sendJson(res, 200, {
        configured: true, notifications: rows, unread: rows.filter(n => !n.is_read).length,
      });
    }
    if (action === 'messages') {
      const r = await sbGet('/rest/v1/messages?select=*&or=(' +
        `sender_roblox_user_id.eq.${user.id},recipient_roblox_user_id.eq.${user.id})` +
        '&order=created_at.desc&limit=200');
      if (!r.ok) return sendJson(res, 200, { configured: false, messages: [], unread: 0 });
      const rows = r.body || [];
      return sendJson(res, 200, {
        configured: true, messages: rows,
        unread: rows.filter(m => Number(m.recipient_roblox_user_id) === user.id && !m.is_read).length,
      });
    }
    if (action === 'offers') {
      const r = await sbGet('/rest/v1/offers?select=*&or=(' +
        `seller_roblox_user_id.eq.${user.id},bidder_roblox_user_id.eq.${user.id})` +
        '&order=created_at.desc&limit=200');
      if (!r.ok) return sendJson(res, 200, { configured: false, offers: [], received: [], sent: [] });
      const rows = r.body || [];
      let byId = new Map();
      const ids = [...new Set(rows.map(o => o.listing_id))];
      if (ids.length) {
        const lr = await sbGet(`/rest/v1/listings?select=*&id=in.(${ids.join(',')})`);
        if (lr.ok) byId = new Map((lr.body || []).map(l => [l.id, publicListing(l)]));
      }
      const offers = rows.map(o => ({ ...o, listing: byId.get(o.listing_id) || null }));
      return sendJson(res, 200, {
        configured: true, offers,
        received: offers.filter(o => Number(o.seller_roblox_user_id) === user.id),
        sent: offers.filter(o => Number(o.bidder_roblox_user_id) === user.id),
      });
    }
    if (action === 'points') {
      const ensured = await ensurePoints(user);
      if (ensured.error) return dbFail(res, ensured.db, 'points');
      if (ensured.notReady) {
        return sendJson(res, 200, {
          configured: false, points: 0, invite_code: null, checked_in_today: false, events: [],
        });
      }
      const ev = await sbGet(`/rest/v1/point_events?select=*&roblox_user_id=eq.${user.id}&order=created_at.desc&limit=20`);
      const events = ev.ok ? (ev.body || []) : [];
      const today = taipeiDate();
      const ci = await sbGet('/rest/v1/point_events?select=id' +
        `&roblox_user_id=eq.${user.id}&dedupe_key=eq.${encodeURIComponent('checkin:' + today)}&limit=1`);
      return sendJson(res, 200, {
        configured: true, points: ensured.row.points, invite_code: ensured.row.invite_code,
        checked_in_today: ci.ok && (ci.body || []).length > 0, events,
      });
    }
    if (action === 'follow') {
      const r = await sbGet(`/rest/v1/follows?select=*&follower_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=200`);
      if (!r.ok) return sendJson(res, 200, { configured: false, follows: [] });
      return sendJson(res, 200, { configured: true, follows: r.body || [] });
    }
    if (action === 'tickets') {
      const r = await sbGet(`/rest/v1/tickets?select=*&roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`);
      if (!r.ok) return sendJson(res, 200, { configured: false, tickets: [] });
      return sendJson(res, 200, { configured: true, tickets: r.body || [] });
    }
    if (action === 'pin-status') {
      const { row, notReady: nr, error: dbErr, db } = await pinRow(user.id);
      if (dbErr) return dbFail(res, db, 'pin-status');
      return sendJson(res, 200, { configured: !nr, hasPin: !!row });
    }
    return sendJson(res, 405, { error: 'method not allowed' });
  }

  if (req.method === 'DELETE') {
    if (action === 'listing' || action === 'want') {
      const id = String(q.id || '');
      if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
      if (action === 'listing') {
        let pin = q.pin;
        if (pin == null && Number(req.headers?.['content-length'] || 0) > 0) {
          pin = (await readJsonLarge(req).catch(() => ({}))).pin;
        }
        if (!(await pinOk(res, user, pin))) return;
      }
      const table = action === 'listing' ? 'listings' : 'wants';
      const ownerCol = action === 'listing' ? 'seller_roblox_user_id' : 'buyer_roblox_user_id';
      const r = await supabase(`/rest/v1/${table}?id=eq.${id}&${ownerCol}=eq.${user.id}`, {
        method: 'DELETE', headers: { prefer: 'return=representation' },
      });
      if (!r.ok) return dbFail(res, r, action);
      if (!(r.body || []).length) return sendJson(res, 404, { error: '找不到，或不是你自己的刊登' });
      return sendJson(res, 200, { ok: true });
    }
    if (action === 'favorite') {
      const id = String(q.id || '');
      if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
      const r = await supabase(`/rest/v1/favorites?roblox_user_id=eq.${user.id}&listing_id=eq.${id}`, {
        method: 'DELETE', headers: { prefer: 'return=minimal' },
      });
      if (!r.ok) return dbFail(res, r, action);
      return sendJson(res, 200, { ok: true });
    }
    if (action === 'follow') {
      const seller = lower(q.seller);
      if (!USERNAME_RE.test(seller)) return sendJson(res, 400, { error: '缺少有效 seller' });
      const r = await supabase('/rest/v1/follows?follower_roblox_user_id=eq.' + user.id +
        `&seller_username_lower=eq.${encodeURIComponent(seller)}`, {
        method: 'DELETE', headers: { prefer: 'return=minimal' },
      });
      if (!r.ok) return dbFail(res, r, action);
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { error: 'method not allowed' });
  }

  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  const b = await readJsonLarge(req);

  if (action === 'listing') return handleListingCreate(res, user, b);
  if (action === 'trade') return handleTradeCreate(res, user, b);
  if (action === 'want') {
    const title = textField(b.title, 80, true);
    const budget = priceField(b.budget_twd, false);
    const description = textField(b.description, 1000, false);
    const contact = textField(b.contact, 120, false);
    const bad = [title, budget, description, contact].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    const r = await sbInsert('wants', {
      buyer_roblox_user_id: user.id, buyer_username: user.username,
      title: title.value, budget_twd: budget.value,
      description: description.value, contact: contact.value, status: 'active',
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'report') {
    const reason = String(b.reason || '');
    if (!['scam', 'impersonation', 'fake_price', 'abuse', 'other'].includes(reason)) {
      return sendJson(res, 400, { error: 'reason 不正確' });
    }
    const detail = textField(b.detail, 1000, false);
    if (detail.error) return sendJson(res, 400, { error: detail.error });
    const { row, bad, notReady: nr, error: dbErr, db } = await fetchListing(b.listing_id);
    if (bad) return sendJson(res, 400, { error: '缺少有效 listing_id' });
    if (nr) return notReady(res);
    if (dbErr) return dbFail(res, db, action);
    if (!row) return sendJson(res, 404, { error: '刊登不存在' });
    if (Number(row.seller_roblox_user_id) === user.id) {
      return sendJson(res, 400, { error: '不能檢舉自己的刊登' });
    }
    const dup = await sbGet('/rest/v1/reports?select=id&status=eq.open' +
      `&reporter_roblox_user_id=eq.${user.id}&listing_id=eq.${row.id}&limit=1`);
    if (dup.ok && (dup.body || []).length) {
      return sendJson(res, 409, { error: '你已檢舉過此刊登，站方處理中' });
    }
    const r = await sbInsert('reports', {
      reporter_roblox_user_id: user.id, reporter_username: user.username,
      listing_id: row.id, seller_username: row.seller_username,
      reason, detail: detail.value, status: 'open',
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'favorite') {
    const { row, bad, notReady: nr, error: dbErr, db } = await fetchListing(b.listing_id);
    if (bad) return sendJson(res, 400, { error: '缺少有效 listing_id' });
    if (nr) return notReady(res);
    if (dbErr) return dbFail(res, db, action);
    if (!row) return sendJson(res, 404, { error: '刊登不存在' });
    const r = await supabase('/rest/v1/favorites?on_conflict=roblox_user_id,listing_id', {
      method: 'POST',
      headers: { prefer: 'resolution=ignore-duplicates,return=representation' },
      body: JSON.stringify({
        roblox_user_id: user.id, listing_id: row.id, price_at_save: row.price_twd,
      }),
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, price_at_save: row.price_twd });
  }

  if (action === 'notification') {
    // 只能給自己（前端提醒用），dedupe 重複忽略
    const type = textField(b.type, 40, false);
    const title = textField(b.title, 120, true);
    const body = textField(b.body, 1000, false);
    const dedupe = textField(b.dedupe_key, 120, false);
    const linkTab = textField(b.link_tab, 40, false);
    const bad = [type, title, body, dedupe, linkTab].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    const r = await insertNotification({
      recipient_roblox_user_id: user.id, recipient_username: user.username,
      type: type.value || 'info', title: title.value, body: body.value,
      dedupe_key: dedupe.value || null, link_tab: linkTab.value || null,
    });
    if (!r.ok) return dbFail(res, r, 'notification');
    return sendJson(res, 200, { ok: true, created: !!r.created });
  }

  if (action === 'notifications-read') {
    let path = `/rest/v1/notifications?recipient_roblox_user_id=eq.${user.id}&is_read=eq.false`;
    if (!b.all) {
      const ids = (Array.isArray(b.ids) ? b.ids : []).filter(id => UUID_RE.test(String(id))).slice(0, 200);
      if (!ids.length) return sendJson(res, 400, { error: '缺少 ids，或帶 all:true' });
      path += `&id=in.(${ids.join(',')})`;
    }
    const r = await sbPatch(path, { is_read: true });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, updated: (r.body || []).length });
  }

  if (action === 'message') {
    const recipient = String(b.recipient_username || '').trim();
    if (!USERNAME_RE.test(recipient)) return sendJson(res, 400, { error: 'recipient_username 格式不正確' });
    if (lower(recipient) === lower(user.username)) return sendJson(res, 400, { error: '不能私訊自己' });
    const body = textField(b.body, 1000, true);
    if (body.error) return sendJson(res, 400, { error: body.error });
    let listingId = null;
    if (b.listing_id) {
      const f = await fetchListing(b.listing_id);
      if (f.bad || !f.row) return sendJson(res, 400, { error: 'listing_id 不存在' });
      listingId = f.row.id;
    }
    const other = await lookupRobloxUser(recipient).catch(() => null);
    if (!other?.id) return sendJson(res, 400, { error: '查無此 Roblox 帳號' });
    const r = await sbInsert('messages', {
      sender_roblox_user_id: user.id, sender_username: user.username,
      recipient_roblox_user_id: other.id, recipient_username: other.username,
      recipient_username_lower: lower(other.username),
      listing_id: listingId, body: body.value,
    });
    if (!r.ok) return dbFail(res, r, action);
    await notify(other.id, other.username, {
      type: 'message', title: '你收到一則私訊',
      body: `${user.username}：${body.value.slice(0, 80)}`,
      dedupe_key: (r.body || [])[0]?.id ? `message:${r.body[0].id}` : null, link_tab: 'messages',
    });
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'messages-read') {
    let path = `/rest/v1/messages?recipient_roblox_user_id=eq.${user.id}&is_read=eq.false`;
    if (!b.all) {
      const ids = (Array.isArray(b.ids) ? b.ids : []).filter(id => UUID_RE.test(String(id))).slice(0, 200);
      if (!ids.length) return sendJson(res, 400, { error: '缺少 ids，或帶 all:true' });
      path += `&id=in.(${ids.join(',')})`;
    }
    const r = await sbPatch(path, { is_read: true });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, updated: (r.body || []).length });
  }

  if (action === 'offer') {
    const kind = b.kind == null ? 'offer' : String(b.kind);
    if (!['offer', 'bid'].includes(kind)) return sendJson(res, 400, { error: 'kind 須為 offer 或 bid' });
    const amount = priceField(b.amount, true);
    if (amount.error) return sendJson(res, 400, { error: amount.error });
    const { row, bad, notReady: nr, error: dbErr, db } = await fetchListing(b.listing_id);
    if (bad) return sendJson(res, 400, { error: '缺少有效 listing_id' });
    if (nr) return notReady(res);
    if (dbErr) return dbFail(res, db, action);
    if (!row || row.status !== 'active') return sendJson(res, 404, { error: '刊登不存在或已下架' });
    if (Number(row.seller_roblox_user_id) === user.id) {
      return sendJson(res, 400, { error: '不能對自己的刊登出價' });
    }
    if (row.expires_at && Date.parse(row.expires_at) <= Date.now()) {
      return sendJson(res, 400, { error: '刊登已到期' });
    }
    if (kind === 'bid') {
      if ((row.listing_type || 'sale') !== 'auction') {
        return sendJson(res, 400, { error: '此刊登不是拍賣，請用一般出價' });
      }
      if (row.auction_ends_at && Date.parse(row.auction_ends_at) <= Date.now()) {
        return sendJson(res, 400, { error: '拍賣已截止' });
      }
      const top = await sbGet('/rest/v1/offers?select=amount&kind=eq.bid' +
        `&listing_id=eq.${row.id}&order=amount.desc&limit=1`);
      if (!top.ok) return dbFail(res, top, action);
      const highest = Number((top.body || [])[0]?.amount || 0);
      if (amount.value <= highest) {
        return sendJson(res, 400, { error: `出價須高於目前最高價 NT$ ${highest.toLocaleString('zh-TW')}`, highest });
      }
    }
    const r = await sbInsert('offers', {
      listing_id: row.id, bidder_roblox_user_id: user.id, bidder_username: user.username,
      seller_roblox_user_id: row.seller_roblox_user_id, seller_username: row.seller_username,
      amount: amount.value, kind, status: 'pending',
    });
    if (!r.ok) return dbFail(res, r, action);
    await notify(row.seller_roblox_user_id, row.seller_username, {
      type: 'offer', title: kind === 'bid' ? '你的拍賣有新出價' : '你的刊登收到新出價',
      body: `${user.username} 出價 NT$ ${amount.value.toLocaleString('zh-TW')}（${row.title}）`,
      dedupe_key: (r.body || [])[0]?.id ? `offer:${r.body[0].id}` : null, link_tab: 'offers',
    });
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'offer-respond') {
    const id = String(b.id || '');
    if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
    const decision = String(b.decision || '');
    if (!['accept', 'reject', 'counter'].includes(decision)) {
      return sendJson(res, 400, { error: 'decision 須為 accept / reject / counter' });
    }
    let counterAmount = null;
    if (decision === 'counter') {
      const c = priceField(b.counter_amount, true);
      if (c.error) return sendJson(res, 400, { error: 'counter_amount ' + c.error });
      counterAmount = c.value;
    }
    const cur = await sbGet(`/rest/v1/offers?select=*&id=eq.${id}&limit=1`);
    if (!cur.ok) return dbFail(res, cur, action);
    const offer = (cur.body || [])[0];
    if (!offer) return sendJson(res, 404, { error: '出價不存在' });
    if (Number(offer.seller_roblox_user_id) !== user.id) {
      return sendJson(res, 403, { error: '只有賣家可以回應出價' });
    }
    if (offer.status !== 'pending') return sendJson(res, 409, { error: '此出價已處理過' });
    const status = decision === 'accept' ? 'accepted' : decision === 'reject' ? 'rejected' : 'countered';
    const r = await sbPatch(`/rest/v1/offers?id=eq.${id}&seller_roblox_user_id=eq.${user.id}&status=eq.pending`,
      { status, counter_amount: counterAmount, updated_at: nowIso() });
    if (!r.ok) return dbFail(res, r, action);
    if (!(r.body || []).length) return sendJson(res, 409, { error: '此出價已處理過' });
    await notify(offer.bidder_roblox_user_id, offer.bidder_username, {
      type: 'offer', title: '你的出價有回應',
      body: decision === 'accept' ? `${user.username} 接受了你的出價 NT$ ${Number(offer.amount).toLocaleString('zh-TW')}`
        : decision === 'reject' ? `${user.username} 婉拒了你的出價`
        : `${user.username} 還價 NT$ ${counterAmount.toLocaleString('zh-TW')}`,
      dedupe_key: `offer-respond:${id}:${status}`, link_tab: 'offers',
    });
    return sendJson(res, 200, { ok: true, status });
  }

  if (action === 'listing-renew' || action === 'listing-promote') {
    const id = String(b.id || '');
    if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
    const { row, notReady: nr, error: dbErr, db } = await fetchListing(id);
    if (nr) return notReady(res);
    if (dbErr) return dbFail(res, db, action);
    if (!row) return sendJson(res, 404, { error: '刊登不存在' });
    if (Number(row.seller_roblox_user_id) !== user.id) {
      return sendJson(res, 403, { error: '只能管理自己的刊登' });
    }
    if (action === 'listing-renew') {
      const base = Math.max(Date.now(), Date.parse(row.expires_at || '') || 0);
      const expiresAt = new Date(base + 30 * 86400e3).toISOString();
      const r = await sbPatch(`/rest/v1/listings?id=eq.${id}&seller_roblox_user_id=eq.${user.id}`,
        { expires_at: expiresAt });
      if (!r.ok) return dbFail(res, r, action);
      if (!(r.body || []).length) return sendJson(res, 404, { error: '刊登不存在或不是你自己的刊登' });
      return sendJson(res, 200, { ok: true, expires_at: expiresAt });
    }
    // listing-promote：敏感操作 PIN + 扣 50 點，promoted_until +3 天
    if (!(await pinOk(res, user, b.pin))) return;
    const ensured = await ensurePoints(user);
    if (ensured.notReady) return notReady(res);
    if (ensured.error) return dbFail(res, ensured.db, action);
    if (Number(ensured.row.points || 0) < 50) {
      return sendJson(res, 400, { error: '點數不足（推廣需 50 點）', points: ensured.row.points });
    }
    const spent = await awardPoints(user, 'promote', -50, `promote:${id}:${Date.now()}`);
    if (spent.notReady) return notReady(res);
    if (spent.error) return dbFail(res, spent.db, action);
    const base = Math.max(Date.now(), Date.parse(row.promoted_until || '') || 0);
    const promotedUntil = new Date(base + 3 * 86400e3).toISOString();
    const r = await sbPatch(`/rest/v1/listings?id=eq.${id}&seller_roblox_user_id=eq.${user.id}`,
      { promoted_until: promotedUntil });
    if (!r.ok || !(r.body || []).length) {
      // 推廣寫入失敗時退回點數（best effort）
      await awardPoints(user, 'promote-refund', 50, `promote-refund:${id}:${Date.now()}`).catch(() => {});
      return r.ok ? sendJson(res, 404, { error: '刊登不存在或不是你自己的刊登' }) : dbFail(res, r, action);
    }
    return sendJson(res, 200, { ok: true, promoted_until: promotedUntil, points: spent.points });
  }

  if (action === 'checkin') {
    const r = await awardPoints(user, 'checkin', 10, `checkin:${taipeiDate()}`);
    if (r.notReady) return notReady(res);
    if (r.error) return dbFail(res, r.db, action);
    return sendJson(res, 200, {
      ok: true, awarded: r.awarded, points: r.points,
      ...(r.awarded ? {} : { message: '今天已簽到過' }),
    });
  }
  if (action === 'task') {
    const task = String(b.task || '');
    if (!['valuation', 'share', 'listing'].includes(task)) {
      return sendJson(res, 400, { error: 'task 須為 valuation / share / listing' });
    }
    const r = await awardPoints(user, 'task:' + task, 5, `task:${task}:${taipeiDate()}`);
    if (r.notReady) return notReady(res);
    if (r.error) return dbFail(res, r.db, action);
    return sendJson(res, 200, { ok: true, awarded: r.awarded, points: r.points });
  }
  if (action === 'invite-redeem') {
    const code = String(b.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,16}$/.test(code)) return sendJson(res, 400, { error: '邀請碼格式不正確' });
    const ensured = await ensurePoints(user);
    if (ensured.notReady) return notReady(res);
    if (ensured.error) return dbFail(res, ensured.db, action);
    if (ensured.row.invite_code === code) return sendJson(res, 400, { error: '不能使用自己的邀請碼' });
    const inv = await sbGet(`/rest/v1/user_points?select=*&invite_code=eq.${encodeURIComponent(code)}&limit=1`);
    if (!inv.ok) return dbFail(res, inv, action);
    const inviter = (inv.body || [])[0];
    if (!inviter) return sendJson(res, 404, { error: '邀請碼不存在' });
    if (Number(inviter.roblox_user_id) === user.id) return sendJson(res, 400, { error: '不能使用自己的邀請碼' });
    const mine = await awardPoints(user, 'invite-redeem', 30, 'invite-redeem');
    if (mine.notReady) return notReady(res);
    if (mine.error) return dbFail(res, mine.db, action);
    if (!mine.awarded) return sendJson(res, 409, { error: '你已兌換過邀請碼' });
    await sbPatch(`/rest/v1/user_points?roblox_user_id=eq.${user.id}`,
      { invited_by: inviter.roblox_user_id, updated_at: nowIso() }).catch(() => {});
    const theirs = await awardPoints(
      { id: Number(inviter.roblox_user_id), username: inviter.username },
      'invite-reward', 30, `invite-reward:${user.id}`);
    await notify(inviter.roblox_user_id, inviter.username, {
      type: 'points', title: '邀請成功 +30 點',
      body: `${user.username} 使用了你的邀請碼`,
      dedupe_key: `invite-reward-notify:${user.id}`, link_tab: 'points',
    });
    return sendJson(res, 200, { ok: true, points: mine.points, inviterAwarded: !!theirs.awarded });
  }

  if (action === 'follow') {
    const seller = String(b.seller_username || '').trim();
    if (!USERNAME_RE.test(seller)) return sendJson(res, 400, { error: 'seller_username 格式不正確' });
    if (lower(seller) === lower(user.username)) return sendJson(res, 400, { error: '不能追蹤自己' });
    const other = await lookupRobloxUser(seller).catch(() => null);
    const r = await supabase('/rest/v1/follows?on_conflict=follower_roblox_user_id,seller_username_lower', {
      method: 'POST',
      headers: { prefer: 'resolution=ignore-duplicates,return=representation' },
      body: JSON.stringify({
        follower_roblox_user_id: user.id, follower_username: user.username,
        seller_username: other?.username || seller, seller_username_lower: lower(seller),
        seller_roblox_user_id: other?.id ?? null,
      }),
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true });
  }

  if (action === 'discussion') {
    const title = textField(b.title, 120, true);
    const body = textField(b.body, 5000, false);
    const category = textField(b.category, 40, false);
    const bad = [title, body, category].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    const r = await sbInsert('discussions', {
      author_roblox_user_id: user.id, author_username: user.username,
      title: title.value, body: body.value, category: category.value || 'general', status: 'active',
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }
  if (action === 'discussion-reply') {
    const postId = String(b.post_id || '');
    if (!UUID_RE.test(postId)) return sendJson(res, 400, { error: '缺少有效 post_id' });
    const body = textField(b.body, 2000, true);
    if (body.error) return sendJson(res, 400, { error: body.error });
    const post = await sbGet(`/rest/v1/discussions?select=id,author_roblox_user_id,author_username,title,status&id=eq.${postId}&limit=1`);
    if (!post.ok) return dbFail(res, post, action);
    const p = (post.body || [])[0];
    if (!p || p.status !== 'active') return sendJson(res, 404, { error: '討論不存在' });
    const r = await sbInsert('discussion_replies', {
      post_id: postId, author_roblox_user_id: user.id,
      author_username: user.username, body: body.value, status: 'active',
    });
    if (!r.ok) return dbFail(res, r, action);
    if (Number(p.author_roblox_user_id) !== user.id) {
      await notify(p.author_roblox_user_id, p.author_username, {
        type: 'discussion', title: '你的討論有新回覆',
        body: `${user.username} 回覆了「${p.title}」`,
        dedupe_key: (r.body || [])[0]?.id ? `discussion-reply:${r.body[0].id}` : null,
        link_tab: 'discussions',
      });
    }
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'ticket') {
    const subject = textField(b.subject, 120, true);
    const body = textField(b.body, 5000, false);
    const category = textField(b.category, 40, false);
    const bad = [subject, body, category].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    const r = await sbInsert('tickets', {
      roblox_user_id: user.id, username: user.username, subject: subject.value,
      body: body.value, category: category.value || 'general', status: 'open',
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, id: (r.body || [])[0]?.id ?? null });
  }

  if (action === 'pin-set') {
    const pin = String(b.pin ?? '');
    if (!/^\d{4,8}$/.test(pin)) return sendJson(res, 400, { error: '交易 PIN 須為 4–8 位數字' });
    const { row, notReady: nr, error: dbErr, db } = await pinRow(user.id);
    if (nr) return notReady(res);
    if (dbErr) return dbFail(res, db, action);
    if (row) {
      const cur = String(b.current_pin ?? '');
      const a = Buffer.from(pinHash(row.pin_salt, cur));
      const bb = Buffer.from(row.pin_hash);
      if (!cur || a.length !== bb.length || !crypto.timingSafeEqual(a, bb)) {
        return sendJson(res, 403, { error: '目前的交易 PIN 不正確', needPin: true });
      }
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const r = await supabase('/rest/v1/user_security?on_conflict=roblox_user_id', {
      method: 'POST',
      headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        roblox_user_id: user.id, username: user.username,
        pin_salt: salt, pin_hash: pinHash(salt, pin), updated_at: nowIso(),
      }),
    });
    if (!r.ok) return dbFail(res, r, action);
    return sendJson(res, 200, { ok: true, hasPin: true });
  }

  if (action === 'discord-test') {
    if (rateHit('discord-test:' + user.id, 5, 60000)) {
      return sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
    }
    const r = await sbGet(`/rest/v1/user_data?select=payload&roblox_user_id=eq.${user.id}&kind=eq.settings&limit=1`);
    if (!r.ok) return sendJson(res, 502, { error: '讀取設定失敗' });
    const payload = (r.body || [])[0]?.payload || {};
    const url = payload.webhookUrl ?? payload.values?.webhookUrl;
    if (!url || typeof url !== 'string' || !url.startsWith(DISCORD_WEBHOOK_PREFIX)) {
      return sendJson(res, 400, { error: '尚未設定有效的 Discord webhook' });
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const resp = await fetch(url, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          content: `Roblox 帳號一鍵估價：webhook 測試成功（${user.username}）`,
        }),
      }).finally(() => clearTimeout(timer));
      if (!resp.ok) return sendJson(res, 502, { error: `Discord 回應失敗（HTTP ${resp.status}），請確認 webhook 是否有效` });
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 502, { error: '連線 Discord 失敗，請稍後再試' });
    }
  }

  return sendJson(res, 405, { error: 'method not allowed' });
}

export default async function handler(req, res) {
  const user = sessionUser(req);
  if (!user) return sendJson(res, 401, { error: '尚未登入' });
  const q = req.query || {};
  const isV4 = V4_ACTIONS.has(q.action);
  if (!supabaseConfigured()) {
    return isV4 ? notReady(res)
      : sendJson(res, 503, { error: '雲端同步尚未設定', configured: false });
  }
  if (rateHit('user-data:' + user.id, 240, 60000)) {
    return sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
  }

  try {
    if (isV4) return await handleV4(req, res, user, q);

    if (req.method === 'GET') {
      const [dataR, histR] = await Promise.all([
        supabase(`/rest/v1/user_data?select=kind,payload,updated_at&roblox_user_id=eq.${user.id}`),
        supabase(`/rest/v1/user_history?select=id,username,estimate_twd,mode,success,created_at&roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
      ]);
      if (!dataR.ok) return sendJson(res, 502, { error: '讀取雲端資料失敗' });
      const data = {};
      for (const row of dataR.body || []) {
        if (KINDS.has(row.kind)) data[row.kind] = { payload: row.payload, updated_at: row.updated_at };
      }
      return sendJson(res, 200, { data, history: histR.ok ? (histR.body || []) : [] });
    }

    if (req.method === 'PUT') {
      const b = await readJsonLarge(req);
      const kind = String(b.kind || '');
      if (!KINDS.has(kind)) return sendJson(res, 400, { error: 'invalid kind' });
      if (!validPayload(kind, b.payload)) return sendJson(res, 400, { error: 'invalid payload' });
      const row = {
        roblox_user_id: user.id, kind, payload: b.payload, updated_at: nowIso(),
      };
      const r = await supabase('/rest/v1/user_data?on_conflict=roblox_user_id,kind', {
        method: 'POST',
        headers: { prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify(row),
      });
      if (!r.ok) return sendJson(res, 502, { error: '同步失敗' });
      const saved = Array.isArray(r.body) ? r.body[0] : row;
      return sendJson(res, 200, { ok: true, kind, updated_at: saved?.updated_at || row.updated_at });
    }

    if (req.method === 'DELETE' && q.action === 'history') {
      const r = await supabase(`/rest/v1/user_history?roblox_user_id=eq.${user.id}`, {
        method: 'DELETE', headers: { prefer: 'return=minimal' },
      });
      if (!r.ok) return sendJson(res, 502, { error: '清除紀錄失敗' });
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'method not allowed' });
  } catch (e) {
    if (e.message === 'payload too large') return sendJson(res, 413, { error: 'payload too large' });
    console.error('[user-data] unhandled', String(e?.message || e).slice(0, 200));
    if (isV4) return sendJson(res, 502, { error: '操作失敗，請稍後再試', retryable: true });
    return sendJson(res, 502, { error: '雲端同步失敗' });
  }
}
