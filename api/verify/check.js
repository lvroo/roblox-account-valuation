// POST /api/verify/check — finish profile-description verification.
// Reads the signed pending cookie from /api/verify/start, fetches the
// account's public description, and checks it contains the issued code.
// On success issues the same signed session cookie as before (cloud sync
// via /api/user-data is unchanged) and clears the pending cookie.
import {
  verifyConfigured, readVerifyPending, clearVerifyCookie,
  fetchRobloxDescription, fetchRobloxOutfitNames, makeSessionCookie, setCookie,
} from '../_auth.js';
import { sendJson, rateHit, ipHash } from '../_records.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
  if (!verifyConfigured()) {
    return sendJson(res, 503, { error: '驗證功能尚未設定完成，請聯絡站長；估價功能不受影響。' });
  }
  if (rateHit('verify-check:' + ipHash(req), 150, 10 * 60 * 1000) /* frontend auto-polls every 5s for up to 10min = 120 checks; 150 leaves headroom for manual retries */) {
    return sendJson(res, 429, { error: '驗證嘗試太頻繁，請稍後再試。' });
  }
  const { pending, expired, present } = readVerifyPending(req);
  if (!present) {
    return sendJson(res, 400, { error: '尚未開始驗證，請先輸入 username 取得驗證碼。', code: 'not_started' });
  }
  if (expired) {
    setCookie(res, clearVerifyCookie());
    return sendJson(res, 400, { error: '驗證碼已過期（有效 10 分鐘），請重新取得一組新的。', code: 'expired' });
  }
  if (!pending) {
    setCookie(res, clearVerifyCookie());
    return sendJson(res, 400, { error: '驗證資料無效，請重新取得驗證碼。', code: 'invalid' });
  }
  // Surfaces checked: public description (when Roblox exposes it) and
  // public outfit names. Either containing the code proves ownership.
  let description = null;
  let outfitNames = null;
  try {
    [description, outfitNames] = await Promise.all([
      fetchRobloxDescription(pending.uid).catch(() => null),
      fetchRobloxOutfitNames(pending.uid).catch(() => null),
    ]);
  } catch { /* handled below as upstream */ }
  if (description == null && outfitNames == null) {
    return sendJson(res, 502, { error: '連不上 Roblox 讀取帳號資料，請稍後再按一次驗證。', code: 'upstream' });
  }
  const haystack = [description || '', ...(outfitNames || [])].join('\n').toUpperCase();
  // Case-insensitive: users may paste the code in lower case.
  if (!haystack.includes(String(pending.code).toUpperCase())) {
    return sendJson(res, 400, {
      error: `還沒找到驗證碼。請確認已用 ${pending.username} 這個帳號，把目前造型存成名稱為驗證碼整組（包含 VC-）的 outfit 並按 Save，Roblox 更新可能需要等幾秒。`,
      code: 'not_found',
    });
  }
  const user = {
    id: Number(pending.uid),
    username: pending.username,
    displayName: pending.displayName || pending.username,
    avatar: pending.avatar || null,
  };
  setCookie(res, makeSessionCookie(user));
  setCookie(res, clearVerifyCookie());
  return sendJson(res, 200, { ok: true, user });
}
