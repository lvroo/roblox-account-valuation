// GET /api/auth/callback — Roblox redirects here with ?code&state.
// Exchanges the code, fetches userinfo once, then discards the Roblox
// tokens and sets this site's own signed session cookie.
import {
  robloxConfigured, redirectUri, oauthBase, readPending, clearPendingCookie,
  stateMatches, makeSessionCookie, setCookie,
} from '../_auth.js';
import { ipHash, rateHit } from '../_records.js';

function fail(res) {
  setCookie(res, clearPendingCookie());
  res.statusCode = 302;
  res.setHeader('location', '/?login=error');
  res.setHeader('cache-control', 'no-store');
  res.end();
}

async function fetchJson(url, opt = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(url, { ...opt, signal: ctrl.signal });
    const body = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, body };
  } finally { clearTimeout(timer); }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    return res.end('method not allowed');
  }
  if (!robloxConfigured()) return fail(res);
  if (rateHit('auth-callback:' + ipHash(req), 30, 60000)) return fail(res);

  const q = req.query || {};
  const pending = readPending(req);
  if (!pending || q.error || !q.code || !stateMatches(q.state, pending.state)) {
    return fail(res);
  }

  try {
    const form = new URLSearchParams({
      grant_type: 'authorization_code',
      code: String(q.code),
      client_id: process.env.ROBLOX_CLIENT_ID,
      client_secret: process.env.ROBLOX_CLIENT_SECRET,
      code_verifier: pending.verifier,
      redirect_uri: redirectUri(),
    });
    const token = await fetchJson(oauthBase() + '/oauth/v1/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    const accessToken = token.body?.access_token;
    if (!token.ok || !accessToken) return fail(res);

    const info = await fetchJson(oauthBase() + '/oauth/v1/userinfo', {
      headers: { authorization: `Bearer ${accessToken}` },
    });
    // Roblox tokens are intentionally not stored anywhere.
    const u = info.body || {};
    const id = Number(u.sub);
    const username = String(u.preferred_username || u.name || '').trim();
    if (!info.ok || !Number.isFinite(id) || id <= 0 || !username) return fail(res);

    setCookie(res, clearPendingCookie());
    setCookie(res, makeSessionCookie({
      id,
      username,
      displayName: String(u.name || username),
      avatar: u.picture ? String(u.picture) : null,
    }));
    res.statusCode = 302;
    res.setHeader('location', '/?login=ok');
    res.setHeader('cache-control', 'no-store');
    res.end();
  } catch {
    return fail(res);
  }
}
