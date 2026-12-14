// Shared helpers for account verification + signed session cookie.
// Files starting with "_" in api/ are helpers, not routes, on Vercel.
// Primary login (v1.6): profile-description verification code — the user
// pastes a random code into their public Roblox description and the server
// checks it. No password is collected and no Roblox token exists.
// The legacy OAuth helpers below are kept unused by the frontend.
import crypto from 'node:crypto';

export const SESSION_COOKIE = 'rv_session';
export const PENDING_COOKIE = 'rv_oauth_pending';
export const VERIFY_COOKIE = 'rv_verify_pending';
export const VERIFY_MAX_AGE = 600; // 10 minutes
export const SESSION_MAX_AGE = 30 * 24 * 3600; // 30 days
export const PENDING_MAX_AGE = 600; // 10 minutes

export const robloxConfigured = () =>
  Boolean(process.env.ROBLOX_CLIENT_ID && process.env.ROBLOX_CLIENT_SECRET);

// Fixed production callback. ROBLOX_REDIRECT_URI may override it for local
// development, but the value must exactly match a Redirect URL registered
// in the Roblox Creator Dashboard.
export function redirectUri() {
  return process.env.ROBLOX_REDIRECT_URI ||
    'https://roblox-account-value-tw.vercel.app/api/auth/callback';
}

// Overridable only so tests can point at a local mock; production default
// is the official Roblox API host.
export function oauthBase() {
  return String(process.env.ROBLOX_OAUTH_BASE_URL || 'https://apis.roblox.com').replace(/\/+$/, '');
}

function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  // Fallbacks so the owner needs no extra env var: derive from an existing
  // server-side secret. ROBLOX_CLIENT_SECRET first (keeps sessions issued
  // under v1.5 valid), then the Supabase service key. Never sent to clients.
  const base = process.env.ROBLOX_CLIENT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base) return '';
  return crypto.createHash('sha256').update('rv-session-v1|' + base).digest('hex');
}

// Description-code verification is available whenever a session secret can
// be derived; no OAuth app / client credentials are required.
export const verifyConfigured = () => Boolean(sessionSecret());

const b64url = buf => Buffer.from(buf).toString('base64url');

function sign(payloadObj) {
  const secret = sessionSecret();
  if (!secret) return '';
  const payload = b64url(JSON.stringify(payloadObj));
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function verifyRaw(token) {
  const secret = sessionSecret();
  if (!secret || typeof token !== 'string') return { obj: null, expired: false };
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return { obj: null, expired: false };
  const payload = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(
    crypto.createHmac('sha256', secret).update(payload).digest('base64url'));
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return { obj: null, expired: false };
  }
  try {
    const obj = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!obj || typeof obj !== 'object') return { obj: null, expired: false };
    // 所有自家簽發的 token 都帶 exp；缺 exp 或非數字視為無效（不過期 token 不放行）
    if (!Number.isFinite(Number(obj.exp))) return { obj: null, expired: false };
    if (Date.now() > Number(obj.exp)) return { obj: null, expired: true };
    return { obj, expired: false };
  } catch { return { obj: null, expired: false }; }
}

function verify(token) {
  return verifyRaw(token).obj;
}

export function parseCookies(req) {
  const out = {};
  const raw = String(req.headers?.cookie || '').slice(0, 8192);
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const name = part.slice(0, eq).trim();
    let value = part.slice(eq + 1).trim();
    try { value = decodeURIComponent(value); } catch {}
    if (name) out[name] = value;
  }
  return out;
}

function cookie(name, value, { maxAge, path = '/' } = {}) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
  ];
  if (maxAge != null) parts.push(`Max-Age=${maxAge}`);
  return parts.join('; ');
}

export function setCookie(res, value) {
  const prev = res.getHeader?.('set-cookie');
  const arr = prev ? (Array.isArray(prev) ? prev : [prev]) : [];
  arr.push(value);
  res.setHeader('set-cookie', arr);
}

export function makePending() {
  const state = crypto.randomBytes(24).toString('base64url');
  const nonce = crypto.randomBytes(16).toString('base64url');
  const verifier = crypto.randomBytes(32).toString('base64url'); // 43 chars
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const token = sign({
    state, nonce, verifier,
    exp: Date.now() + PENDING_MAX_AGE * 1000,
  });
  return { state, nonce, challenge, cookie: cookie(PENDING_COOKIE, token, { maxAge: PENDING_MAX_AGE, path: '/api/auth' }) };
}

export function readPending(req) {
  return verify(parseCookies(req)[PENDING_COOKIE]);
}

export function clearPendingCookie() {
  return cookie(PENDING_COOKIE, '', { maxAge: 0, path: '/api/auth' });
}

export function stateMatches(given, expected) {
  if (!given || !expected) return false;
  const a = crypto.createHash('sha256').update(String(given)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

export function makeSessionCookie(user) {
  const now = Date.now();
  const token = sign({
    uid: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    avatar: user.avatar || null,
    iat: now,
    exp: now + SESSION_MAX_AGE * 1000,
  });
  return cookie(SESSION_COOKIE, token, { maxAge: SESSION_MAX_AGE, path: '/' });
}

export function clearSessionCookie() {
  return cookie(SESSION_COOKIE, '', { maxAge: 0, path: '/' });
}

// Returns { id, username, displayName, avatar } or null.
export function sessionUser(req) {
  const s = verify(parseCookies(req)[SESSION_COOKIE]);
  if (!s || !Number.isSafeInteger(Number(s.uid)) || Number(s.uid) <= 0 ||
      typeof s.username !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(s.username)) return null;
  return {
    id: Number(s.uid),
    username: String(s.username),
    displayName: String(s.displayName || s.username),
    avatar: s.avatar ? String(s.avatar) : null,
  };
}

// ---------- Profile-description verification (v1.6) ----------
// Unambiguous alphabet (no 0/O/1/I/L) so the code is easy to copy by hand.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function makeVerifyCode() {
  let out = '';
  for (let i = 0; i < 8; i++) out += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
  return 'VC-' + out;
}

// Pending verification lives only in a signed HttpOnly cookie (no DB row):
// { uid, username, displayName, avatar, code, exp }.
export function makeVerifyPending(user, code) {
  const token = sign({
    uid: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    avatar: user.avatar || null,
    code,
    exp: Date.now() + VERIFY_MAX_AGE * 1000,
  });
  return cookie(VERIFY_COOKIE, token, { maxAge: VERIFY_MAX_AGE, path: '/api/verify' });
}

// Returns { pending, expired, present } so callers can give precise errors.
export function readVerifyPending(req) {
  const raw = parseCookies(req)[VERIFY_COOKIE];
  if (!raw) return { pending: null, expired: false, present: false };
  const { obj, expired } = verifyRaw(raw);
  if (!obj || !Number.isSafeInteger(Number(obj.uid)) || Number(obj.uid) <= 0 ||
      typeof obj.username !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(obj.username) ||
      typeof obj.code !== 'string' || !obj.code) {
    return { pending: null, expired, present: true };
  }
  return { pending: obj, expired: false, present: true };
}

export function clearVerifyCookie() {
  return cookie(VERIFY_COOKIE, '', { maxAge: 0, path: '/api/verify' });
}

// Overridable only so tests can point at a local mock; production defaults
// are the official Roblox API hosts.
const usersBase = () =>
  String(process.env.ROBLOX_USERS_BASE_URL || 'https://users.roblox.com').replace(/\/+$/, '');
const thumbsBase = () =>
  String(process.env.ROBLOX_THUMBNAILS_BASE_URL || 'https://thumbnails.roblox.com').replace(/\/+$/, '');

async function fetchJson(url, opt = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch(url, { ...opt, signal: ctrl.signal });
    const body = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, body };
  } finally { clearTimeout(timer); }
}

// Resolve a username to { id, username, displayName, isBanned, avatar } via
// public Roblox APIs, or null when the username does not exist.
export async function lookupRobloxUser(username) {
  const r = await fetchJson(usersBase() + '/v1/usernames/users', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
  });
  // 上游失敗（429/5xx/非 JSON）拋錯，讓呼叫端回「稍後再試」，
  // 不能誤報成「查無此帳號」；只有成功回應且無資料才是真的不存在。
  if (!r.ok || !Array.isArray(r.body?.data)) throw new Error('roblox lookup failed: HTTP ' + r.status);
  const hit = r.body.data[0];
  if (!hit || !Number.isSafeInteger(Number(hit.id)) || Number(hit.id) <= 0 || !hit.name) return null;
  let displayName = hit.displayName || hit.name;
  let isBanned = false;
  // detail 與頭像平行抓（原串行兩段等待）
  const [detail, thumb] = await Promise.all([
    fetchJson(`${usersBase()}/v1/users/${hit.id}`).catch(() => null),
    fetchJson(`${thumbsBase()}/v1/users/avatar-headshot?userIds=${hit.id}&size=150x150&format=Png`).catch(() => null),
  ]);
  if (detail?.ok && detail.body) {
    displayName = detail.body.displayName || displayName;
    isBanned = Boolean(detail.body.isBanned);
  }
  const avatar = thumb?.body?.data?.[0]?.imageUrl || null;
  return { id: hit.id, username: hit.name, displayName, isBanned, avatar };
}

const avatarBase = () =>
  String(process.env.ROBLOX_AVATAR_BASE_URL || 'https://avatar.roblox.com').replace(/\/+$/, '');
const cloudBase = () =>
  String(process.env.ROBLOX_CLOUD_BASE_URL || 'https://apis.roblox.com').replace(/\/+$/, '');

// Public profile description for a user id, or null when unavailable.
// NOTE: since Aug 2026 the public users API no longer returns other users'
// descriptions (field absent; /description errors), and from Dec 2026 bio
// visibility is user-controlled. If the owner sets ROBLOX_OPEN_CLOUD_API_KEY,
// Open Cloud GetUser is tried first; otherwise this usually returns null
// and verification relies on the outfit-name surface below.
export async function fetchRobloxDescription(userId) {
  if (!Number.isSafeInteger(Number(userId)) || Number(userId) <= 0) return null;
  userId = Number(userId);
  const key = process.env.ROBLOX_OPEN_CLOUD_API_KEY || '';
  // 三個來源平行查（原串行最多等 3 段逾時；前端每 5 秒輪詢驗證），
  // 優先序不變：Open Cloud > users detail > description 端點。
  const [c, r, d] = await Promise.all([
    key ? fetchJson(`${cloudBase()}/cloud/v2/users/${userId}`, {
      headers: { 'x-api-key': key },
    }).catch(() => null) : null,
    fetchJson(`${usersBase()}/v1/users/${userId}`).catch(() => null),
    fetchJson(`${usersBase()}/v1/users/${userId}/description`).catch(() => null),
  ]);
  if (c?.ok && typeof c.body?.description === 'string') return c.body.description;
  if (r?.ok && typeof r.body?.description === 'string') return r.body.description;
  if (d?.ok && typeof d.body?.description === 'string') return d.body.description;
  return null;
}

// Public outfit names for a user id (avatar API), or null when unavailable.
// Fallback verification surface: the user saves their current avatar as an
// outfit named with the code; outfit names stay publicly readable.
export async function fetchRobloxOutfitNames(userId) {
  if (!Number.isSafeInteger(Number(userId)) || Number(userId) <= 0) return null;
  userId = Number(userId);
  const names = [];
  for (let page = 1; page <= 2; page++) {
    const r = await fetchJson(
      `${avatarBase()}/v1/users/${userId}/outfits?page=${page}&itemsPerPage=50`).catch(() => null);
    if (!r?.ok || !Array.isArray(r.body?.data)) return page === 1 ? null : names;
    for (const o of r.body.data) if (o?.name) names.push(String(o.name));
    if (r.body.data.length < 50) break;
  }
  return names;
}
