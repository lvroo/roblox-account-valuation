// /api/user-data — cloud sync for logged-in Roblox users.
//   GET    -> { data: { snapshots|params|supplement: {payload, updated_at} },
//               history: [ {id, username, estimate_twd, mode, success, created_at} ] }
//   PUT    { kind, payload } -> upsert one kind for the session user
//   DELETE ?action=history   -> clear the session user's search history
// v3.0 市集（已驗證用戶）：
//   POST   ?action=listing / ?action=want / ?action=trade
//   DELETE ?action=listing&id= / ?action=want&id=（只能刪自己的）
//   GET    ?action=mine -> { configured, listings, wants, trades }
//   市集表格未建/Supabase 錯誤 -> 503 {configured:false,error:'...supabase-v3.sql'}
// Every operation is scoped to the roblox_user_id in the signed session
// cookie; a client can never read or write another user's rows.
import { sessionUser } from './_auth.js';
import { sendJson, rateHit, supabase, supabaseConfigured } from './_records.js';
import { estimateAccount } from '../lib/valuation.mjs';

const KINDS = new Set(['snapshots', 'params', 'supplement', 'watchlist']);
const MAX_PAYLOAD_BYTES = 200 * 1024;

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
  return false;
}

// ---------- v3.0 市集 ----------
const MARKET_ACTIONS = new Set(['listing', 'want', 'trade', 'mine']);
const MARKET_NOT_READY = { configured: false, error: '市集資料表尚未建立，請站長執行 supabase-v3.sql' };
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PRICE_TWD = 100000000;

// 回傳 {value} 或 {error}；required 時不可空白，長度超過直接拒絕不截斷
function textField(v, max, required) {
  if (v == null) return required ? { error: '缺少必填欄位' } : { value: '' };
  if (typeof v !== 'string') return { error: '欄位格式不正確' };
  const s = v.trim();
  if (required && !s) return { error: '缺少必填欄位' };
  if (s.length > max) return { error: `欄位過長（上限 ${max} 字）` };
  return { value: s };
}
// 金額：整數台幣；required 時 0<price<=1億，選填時空白回 null
function priceField(v, required) {
  if (v == null || v === '') return required ? { error: '缺少價格' } : { value: null };
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_PRICE_TWD) return { error: '價格超出範圍' };
  return { value: Math.round(n) };
}

async function marketInsert(res, table, row, extra) {
  const r = await supabase(`/rest/v1/${table}`, {
    method: 'POST',
    headers: { prefer: 'return=representation' },
    body: JSON.stringify(row),
  });
  if (!r.ok) return sendJson(res, 503, MARKET_NOT_READY);
  const saved = Array.isArray(r.body) ? r.body[0] : null;
  return sendJson(res, 200, { ok: true, id: saved?.id ?? null, ...(extra || {}) });
}

async function handleMarket(req, res, user, q) {
  if (req.method === 'GET' && q.action === 'mine') {
    const [listR, wantR, tradeR] = await Promise.all([
      supabase(`/rest/v1/listings?select=*&seller_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
      supabase(`/rest/v1/wants?select=*&buyer_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
      supabase(`/rest/v1/trades?select=*&reporter_roblox_user_id=eq.${user.id}&order=created_at.desc&limit=100`),
    ]);
    if (!listR.ok || !wantR.ok || !tradeR.ok) return sendJson(res, 503, MARKET_NOT_READY);
    // v3.2：本站估價一律實時重算（前端另打 action=estimates），
    // 存的舊值（含舊手填）不回傳、不顯示，避免灌水與過期。
    const listings = (listR.body || []).map(l => ({ ...l, estimate_twd: null, estimate_pending: true }));
    return sendJson(res, 200, {
      configured: true,
      listings, wants: wantR.body || [], trades: tradeR.body || [],
    });
  }

  if (req.method === 'DELETE' && (q.action === 'listing' || q.action === 'want')) {
    const id = String(q.id || '');
    if (!UUID_RE.test(id)) return sendJson(res, 400, { error: '缺少有效 id' });
    const table = q.action === 'listing' ? 'listings' : 'wants';
    const ownerCol = q.action === 'listing' ? 'seller_roblox_user_id' : 'buyer_roblox_user_id';
    const r = await supabase(`/rest/v1/${table}?id=eq.${id}&${ownerCol}=eq.${user.id}`, {
      method: 'DELETE',
      headers: { prefer: 'return=representation' },
    });
    if (!r.ok) return sendJson(res, 503, MARKET_NOT_READY);
    if (!Array.isArray(r.body) || !r.body.length) {
      return sendJson(res, 404, { error: '找不到，或不是你自己的刊登' });
    }
    return sendJson(res, 200, { ok: true });
  }

  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  const b = await readJsonLarge(req);

  if (q.action === 'listing') {
    const account = String(b.account_username || '').trim();
    if (!USERNAME_RE.test(account)) return sendJson(res, 400, { error: 'account_username 格式不正確' });
    const title = textField(b.title, 80, true);
    const price = priceField(b.price_twd, true);
    const description = textField(b.description, 1000, false);
    const contact = textField(b.contact, 120, false);
    const bad = [title, price, description, contact].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    // v3.2：本站估價由伺服器實時跑估價引擎計算，前端傳的
    // estimate_twd 一律忽略（防亂填灌水）。查無帳號直接拒絕刊登；
    // 道具欄未公開仍估價（引擎扣風險並標示可能低估）；
    // 暫時抓取失敗/逾時存 null，刊登可發布，顯示時實時重算。
    const est = await estimateAccount(account);
    if (!est.ok && est.reason === 'not_found') {
      return sendJson(res, 400, { error: '查無此 Roblox 帳號，請確認 username 是否正確' });
    }
    return marketInsert(res, 'listings', {
      seller_roblox_user_id: user.id, seller_username: user.username,
      account_username: est.ok ? est.username : account, title: title.value, price_twd: price.value,
      estimate_twd: est.ok && est.estimateTwd > 0 ? Math.min(est.estimateTwd, 100000000) : null, description: description.value,
      contact: contact.value, status: 'active',
    }, {
      estimate_twd: est.ok ? est.estimateTwd : null,
      estimate_at: est.estimatedAt,
      inventory_public: est.ok ? est.inventoryPublic : null,
    });
  }

  if (q.action === 'want') {
    const title = textField(b.title, 80, true);
    const budget = priceField(b.budget_twd, false);
    const description = textField(b.description, 1000, false);
    const contact = textField(b.contact, 120, false);
    const bad = [title, budget, description, contact].find(x => x.error);
    if (bad) return sendJson(res, 400, { error: bad.error });
    return marketInsert(res, 'wants', {
      buyer_roblox_user_id: user.id, buyer_username: user.username,
      title: title.value, budget_twd: budget.value,
      description: description.value, contact: contact.value, status: 'active',
    });
  }

  if (q.action === 'trade') {
    const counterparty = String(b.counterparty_username || '').trim();
    if (!USERNAME_RE.test(counterparty)) return sendJson(res, 400, { error: 'counterparty_username 格式不正確' });
    if (counterparty.toLowerCase() === String(user.username || '').toLowerCase()) {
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
    const tradeR = await supabase('/rest/v1/trades', {
      method: 'POST',
      headers: { prefer: 'return=representation' },
      body: JSON.stringify({
        reporter_roblox_user_id: user.id, reporter_username: user.username,
        counterparty_username: counterparty, price_twd: price.value,
        rating, comment: comment.value,
      }),
    });
    if (!tradeR.ok) return sendJson(res, 503, MARKET_NOT_READY);
    const ratingR = await supabase('/rest/v1/ratings', {
      method: 'POST',
      headers: { prefer: 'return=minimal' },
      body: JSON.stringify({
        seller_username: counterparty,
        rater_roblox_user_id: user.id, rater_username: user.username,
        rating, comment: comment.value,
      }),
    });
    // REST 無交易：trades 已寫入但 ratings 失敗時仍回 503 讓前端知道未完整成功
    if (!ratingR.ok) return sendJson(res, 503, MARKET_NOT_READY);
    const saved = Array.isArray(tradeR.body) ? tradeR.body[0] : null;
    return sendJson(res, 200, { ok: true, id: saved?.id ?? null });
  }

  return sendJson(res, 405, { error: 'method not allowed' });
}

export default async function handler(req, res) {
  const user = sessionUser(req);
  if (!user) return sendJson(res, 401, { error: '尚未登入' });
  const q = req.query || {};
  const isMarket = MARKET_ACTIONS.has(q.action);
  if (!supabaseConfigured()) {
    return isMarket
      ? sendJson(res, 503, MARKET_NOT_READY)
      : sendJson(res, 503, { error: '雲端同步尚未設定', configured: false });
  }
  if (rateHit('user-data:' + user.id, 240, 60000)) {
    return sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
  }

  try {
    if (isMarket) return await handleMarket(req, res, user, q);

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
        roblox_user_id: user.id,
        kind,
        payload: b.payload,
        updated_at: new Date().toISOString(),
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
        method: 'DELETE',
        headers: { prefer: 'return=minimal' },
      });
      if (!r.ok) return sendJson(res, 502, { error: '清除紀錄失敗' });
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'method not allowed' });
  } catch (e) {
    if (e.message === 'payload too large') return sendJson(res, 413, { error: 'payload too large' });
    if (isMarket) return sendJson(res, 503, MARKET_NOT_READY);
    return sendJson(res, 502, { error: '雲端同步失敗' });
  }
}
