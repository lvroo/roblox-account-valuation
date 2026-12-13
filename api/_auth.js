// Shared helpers for Roblox OAuth login + signed session cookie.
// Files starting with "_" in api/ are helpers, not routes, on Vercel.
// The Roblox access/refresh tokens are used once in the callback to fetch
// userinfo and then discarded; only the public identity is kept in the
// signed session cookie.
import crypto from 'node:crypto';

export const SESSION_COOKIE = 'rv_session';
export const PENDING_COOKIE = 'rv_oauth_pending';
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
  const clientSecret = process.env.ROBLOX_CLIENT_SECRET || '';
  if (!clientSecret) return '';
  return crypto.createHash('sha256').update('rv-session-v1|' + clientSecret).digest('hex');
}

const b64url = buf => Buffer.from(buf).toString('base64url');

function sign(payloadObj) {
  const secret = sessionSecret();
  if (!secret) return '';
  const payload = b64url(JSON.stringify(payloadObj));
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function verify(token) {
  const secret = sessionSecret();
  if (!secret || typeof token !== 'string') return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(
    crypto.createHmac('sha256', secret).update(payload).digest('base64url'));
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const obj = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!obj || typeof obj !== 'object') return null;
    if (obj.exp && Date.now() > obj.exp) return null;
    return obj;
  } catch { return null; }
}

export function parseCookies(req) {
  const out = {};
  const raw = String(req.headers?.cookie || '');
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
  if (!s || !Number.isFinite(Number(s.uid)) || !s.username) return null;
  return {
    id: Number(s.uid),
    username: String(s.username),
    displayName: String(s.displayName || s.username),
    avatar: s.avatar ? String(s.avatar) : null,
  };
}
