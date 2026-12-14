// Shared helpers for search records (Supabase REST, zero dependencies).
// Files starting with "_" in api/ are helpers, not routes, on Vercel.
import crypto from 'node:crypto';

export const supabaseConfigured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

export function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(obj));
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 16384) throw new Error('payload too large');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return {}; }
}

export function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return String(req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown');
}

// Never store the full IP: SHA-256 hash with a server-side salt.
export function ipHash(req) {
  const salt = process.env.IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'rv-records';
  return crypto.createHash('sha256').update(salt + '|' + clientIp(req)).digest('hex').slice(0, 32);
}

export function parseUa(ua = '') {
  const s = String(ua);
  const device = /iPad|Tablet/i.test(s) ? 'Tablet'
    : /Mobi|Android|iPhone/i.test(s) ? 'Mobile' : 'Desktop';
  const os = /Windows/i.test(s) ? 'Windows'
    : /Android/i.test(s) ? 'Android'
    : /iPhone|iPad|iOS/i.test(s) ? 'iOS'
    : /Mac OS/i.test(s) ? 'macOS'
    : /Linux/i.test(s) ? 'Linux' : 'Other';
  const browser = /Edg\//i.test(s) ? 'Edge'
    : /OPR\/|Opera/i.test(s) ? 'Opera'
    : /Firefox\//i.test(s) ? 'Firefox'
    : /Chrome\/|CriOS/i.test(s) ? 'Chrome'
    : /Safari\//i.test(s) ? 'Safari' : 'Other';
  return { device: `${device} · ${os}`, browser };
}

export function refererHost(req) {
  const r = req.headers.referer || req.headers.referrer || '';
  try { return new URL(r).hostname.slice(0, 120) || null; } catch { return null; }
}

// Simple per-instance rate limit (best effort on serverless).
const buckets = new Map();
export function rateHit(key, max, windowMs) {
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) { buckets.set(key, arr); return true; }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some(t => now - t < windowMs)) buckets.delete(k);
  }
  return false;
}
// 只查看是否已達上限，不計入（後台失敗鎖定用）
export function ratePeek(key, max, windowMs) {
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter(t => now - t < windowMs);
  return arr.length >= max;
}

export function passwordOk(given) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || !given) return false;
  const a = crypto.createHash('sha256').update(String(given)).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function supabase(path, opt = {}) {
  const base = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(base + path, {
      ...opt,
      signal: ctrl.signal,
      headers: {
        apikey: key,
        // 新版 sb_secret_ key 不是 JWT，只能放 apikey header；
        // 舊版 service_role JWT 才同時放 Authorization。
        ...(key.startsWith('sb_') ? {} : { authorization: `Bearer ${key}` }),
        'content-type': 'application/json',
        ...(opt.headers || {}),
      },
    });
    const text = await r.text();
    let body = null;
    try { body = JSON.parse(text); } catch {}
    return { status: r.status, ok: r.ok, body, headers: r.headers };
  } finally { clearTimeout(timer); }
}
