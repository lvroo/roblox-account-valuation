// GET /api/auth/me — current logged-in Roblox user, or null.
import { robloxConfigured, sessionUser } from '../_auth.js';
import { sendJson } from '../_records.js';

export default function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
  return sendJson(res, 200, {
    configured: robloxConfigured(),
    user: sessionUser(req),
  });
}
