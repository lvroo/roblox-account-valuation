// POST /api/auth/logout — clear this site's session cookie.
// No Roblox token is stored, so there is nothing to revoke server-side.
import { clearSessionCookie, setCookie } from '../_auth.js';
import { sendJson } from '../_records.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  setCookie(res, clearSessionCookie());
  return sendJson(res, 200, { ok: true });
}
