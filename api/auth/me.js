// GET /api/auth/me — current verified user, or null.
// `configured` means profile-description verification (v1.6) is available,
// i.e. a session secret can be derived server-side; no OAuth app needed.
import { verifyConfigured, sessionUser } from '../_auth.js';
import { sendJson } from '../_records.js';

export default function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
  return sendJson(res, 200, {
    configured: verifyConfigured(),
    user: sessionUser(req),
  });
}
