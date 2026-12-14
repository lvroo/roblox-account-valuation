// POST /api/verify/start — begin profile-description verification.
// Body: { username }. Looks the account up via public Roblox APIs, issues a
// random code (10 minutes) and stores the pending state in a signed
// HttpOnly cookie. The user pastes the code into their Roblox profile
// description, then calls /api/verify/check. No password is ever asked.
import {
  verifyConfigured, lookupRobloxUser, makeVerifyCode, makeVerifyPending,
  setCookie, VERIFY_MAX_AGE,
} from '../_auth.js';
import { sendJson, readJson, rateHit, ipHash } from '../_records.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  if (!verifyConfigured()) {
    return sendJson(res, 503, { error: '驗證功能尚未設定完成，請聯絡站長；估價功能不受影響。' });
  }
  if (rateHit('verify-start:' + ipHash(req), 10, 10 * 60 * 1000)) {
    return sendJson(res, 429, { error: '取得驗證碼太頻繁，請稍後再試。' });
  }
  let body;
  try { body = await readJson(req); } catch (e) {
    if (e?.code === 'PAYLOAD_TOO_LARGE') return sendJson(res, 413, { error: 'payload too large' });
    return sendJson(res, 400, { error: '請求格式不正確，請重新整理後再試。' });
  }
  const username = (typeof body?.username === 'string' ? body.username : '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return sendJson(res, 400, { error: 'username 格式不正確（3–20 字，英數字與底線）。' });
  }
  let user;
  try {
    user = await lookupRobloxUser(username);
  } catch {
    return sendJson(res, 502, { error: '連不上 Roblox 查詢帳號，請稍後再試。' });
  }
  if (!user) return sendJson(res, 404, { error: '找不到這個帳號，請確認名稱拼字是否正確。' });
  if (user.isBanned) {
    return sendJson(res, 400, { error: '此帳號已被封禁，無法編輯個人簡介完成驗證。' });
  }
  const code = makeVerifyCode();
  setCookie(res, makeVerifyPending(user, code));
  return sendJson(res, 200, {
    code,
    username: user.username,
    displayName: user.displayName,
    avatar: user.avatar,
    expiresInSeconds: VERIFY_MAX_AGE,
    profileUrl: `https://www.roblox.com/users/${user.id}/profile`,
  });
}
