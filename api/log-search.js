// POST /api/log-search — record one valuation search into Supabase.
// Fail-soft: if records are not configured or the insert fails, the visitor
// still gets a 200 and the valuation result is never affected.
import { sendJson, readJson, ipHash, parseUa, refererHost, rateHit, supabase, supabaseConfigured } from './_records.js';
import { sessionUser } from './_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  if (!supabaseConfigured()) return sendJson(res, 200, { ok: true, skipped: true, reason: 'not-configured' });
  try {
    const hash = ipHash(req);
    if (rateHit('log:' + hash, 30, 60000)) return sendJson(res, 429, { error: 'too many requests' });
    // 只接受本站頁面發出的紀錄，減少外部灌假資料污染排行榜
    const origin = String(req.headers.origin || '');
    const host = String(req.headers.host || '');
    if (origin && host) {
      let originHost = '';
      try { originHost = new URL(origin).host; } catch {}
      if (originHost !== host) return sendJson(res, 403, { error: 'forbidden' });
    }
    const b = await readJson(req);
    const username = typeof b.username === 'string' ? b.username.trim() : '';
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return sendJson(res, 400, { error: 'invalid username' });
    const mode = b.mode === 'batch' ? 'batch' : 'single';
    const success = b.success !== false;
    let estimate = Number(b.estimateTwd);
    if (!success || !Number.isFinite(estimate) || estimate < 0 || estimate > 5e7) estimate = null;
    else estimate = Math.round(estimate);
    const { device, browser } = parseUa(req.headers['user-agent']);
    const country = String(req.headers['x-vercel-ip-country'] || '').slice(0, 8) || null;
    // Vercel IP 地理標頭：城市級約略位置（非 GPS 精確定位），僅後台可見。
    // city/region 可能為 URL 編碼，需 decode；座標驗證範圍後才存。
    const decodeHeader = v => {
      const raw = String(v || '').trim().slice(0, 120);
      if (!raw) return null;
      try { return decodeURIComponent(raw).slice(0, 80) || null; }
      catch { return raw.slice(0, 80) || null; }
    };
    const coord = (v, min, max) => {
      const n = Number(v);
      return v !== undefined && v !== '' && Number.isFinite(n) && n >= min && n <= max
        ? Math.round(n * 10000) / 10000 : null;
    };
    const geo = {
      region: decodeHeader(req.headers['x-vercel-ip-country-region']),
      city: decodeHeader(req.headers['x-vercel-ip-city']),
      timezone: decodeHeader(req.headers['x-vercel-ip-timezone']),
      lat: coord(req.headers['x-vercel-ip-latitude'], -90, 90),
      lng: coord(req.headers['x-vercel-ip-longitude'], -180, 180),
    };
    const row = {
      username, estimate_twd: estimate, mode, success,
      country, ip_hash: hash, device, browser,
      referer_host: refererHost(req),
    };
    let r = await supabase('/rest/v1/search_logs', {
      method: 'POST',
      headers: { prefer: 'return=minimal' },
      body: JSON.stringify({ ...row, ...geo }),
    });
    if (!r.ok && ['42703', 'PGRST204'].includes(r.body?.code)) {
      // supabase-v5.1.sql 尚未執行、位置欄位不存在：降級只寫舊欄位，不報錯
      r = await supabase('/rest/v1/search_logs', {
        method: 'POST',
        headers: { prefer: 'return=minimal' },
        body: JSON.stringify(row),
      });
    }
    // Logged-in users also get a personal history row ("我的搜尋紀錄").
    // Fail-soft: a missing user_history table never breaks the valuation.
    const me = sessionUser(req);
    if (me) {
      await supabase('/rest/v1/user_history', {
        method: 'POST',
        headers: { prefer: 'return=minimal' },
        body: JSON.stringify({
          roblox_user_id: me.id, username, estimate_twd: estimate, mode, success,
        }),
      }).catch(() => null);
    }
    if (!r.ok) return sendJson(res, 200, { ok: false, skipped: true, reason: 'insert-failed' });
    return sendJson(res, 200, { ok: true, stored: true });
  } catch (e) {
    if (e?.code === 'PAYLOAD_TOO_LARGE') return sendJson(res, 413, { error: 'payload too large' });
    return sendJson(res, 200, { ok: false, skipped: true, reason: 'error', message: '紀錄暫時無法儲存，不影響估價結果。' });
  }
}
