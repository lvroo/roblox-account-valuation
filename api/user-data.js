// /api/user-data — cloud sync for logged-in Roblox users.
//   GET    -> { data: { snapshots|params|supplement: {payload, updated_at} },
//               history: [ {id, username, estimate_twd, mode, success, created_at} ] }
//   PUT    { kind, payload } -> upsert one kind for the session user
//   DELETE ?action=history   -> clear the session user's search history
// Every operation is scoped to the roblox_user_id in the signed session
// cookie; a client can never read or write another user's rows.
import { sessionUser } from './_auth.js';
import { sendJson, rateHit, supabase, supabaseConfigured } from './_records.js';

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

export default async function handler(req, res) {
  const user = sessionUser(req);
  if (!user) return sendJson(res, 401, { error: '尚未登入' });
  if (!supabaseConfigured()) return sendJson(res, 503, { error: '雲端同步尚未設定', configured: false });
  if (rateHit('user-data:' + user.id, 240, 60000)) {
    return sendJson(res, 429, { error: '請求太頻繁，請稍後再試' });
  }
  const q = req.query || {};

  try {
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
    return sendJson(res, 502, { error: '雲端同步失敗' });
  }
}
