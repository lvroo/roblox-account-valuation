// Shared helpers for search records (Supabase REST, zero dependencies).
// Files starting with "_" in api/ are helpers, not routes, on Vercel.
import crypto from 'node:crypto';

export const supabaseConfigured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

// 錯誤訊息說人話：所有錯誤回應同時帶 message（繁中白話＋下一步），
// 前端可直接顯示 message；error 保留原值供既有邏輯判斷，不洩漏內部細節。
const HUMAN_ERRORS = {
  'method not allowed': '這個操作方式不正確，請重新整理頁面後再試一次。',
  'payload too large': '送出的資料太多了，請減少內容後再試一次。',
  'too many requests': '操作太頻繁了，請稍等一下再試。',
  'forbidden': '這個請求被拒絕了，請從本站頁面重新操作。',
  'invalid username': '找不到這個帳號，請確認名稱拼字是否正確。',
  'invalid kind': '資料種類不正確，請重新整理頁面後再試。',
  'invalid payload': '資料格式不正確，請重新整理頁面後再試。',
  '缺少 userId': '缺少帳號編號，請重新搜尋一次帳號。',
};
export function humanError(error) {
  const e = String(error || '');
  return HUMAN_ERRORS[e] || e || '操作失敗，請稍後再試。';
}
export function sendJson(res, status, obj) {
  if (res.writableEnded) return; // 防 handler 缺 return 時重複送出崩潰
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  // 呼叫端已明確設定 cache-control（如公開排行榜短快取）時不覆蓋
  if (!res.getHeader?.('cache-control')) res.setHeader('cache-control', 'no-store');
  const out = obj && typeof obj === 'object' && !Array.isArray(obj) &&
    typeof obj.error === 'string' && obj.error && !obj.message
    ? { ...obj, message: humanError(obj.error) } : obj;
  res.end(JSON.stringify(out));
}

// 只接受 JSON 物件；陣列／數字／null 等一律視為空物件，
// 避免 handler 讀欄位時崩潰回 502（應由參數驗證回 400）。
const plainObject = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export async function readJson(req) {
  // Vercel 已解析 JSON 時 req.body 可能為 null（body 是 "null"），
  // 此時 stream 已被讀完，不能再迭代 req，視為空物件交參數驗證處理。
  if ('body' in req && req.body === null) return {};
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > 16384) { const e = new Error('payload too large'); e.code = 'PAYLOAD_TOO_LARGE'; throw e; }
    try { return plainObject(JSON.parse(req.body.toString('utf8'))); } catch { return {}; }
  }
  if (req.body && typeof req.body === 'object') return plainObject(req.body);
  if (typeof req.body === 'string') {
    if (req.body.length > 16384) { const e = new Error('payload too large'); e.code = 'PAYLOAD_TOO_LARGE'; throw e; }
    try { return plainObject(JSON.parse(req.body)); } catch { return {}; }
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 16384) {
      const e = new Error('payload too large'); e.code = 'PAYLOAD_TOO_LARGE'; throw e;
    }
    chunks.push(c);
  }
  if (!chunks.length) return {};
  try { return plainObject(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { return {}; }
}

export function clientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return String(req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown');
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
  const r = req.headers?.referer || req.headers?.referrer || '';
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
    while (buckets.size > 10000) buckets.delete(buckets.keys().next().value);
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
  const method = String(opt.method || 'GET').toUpperCase();
  // 只有讀取（GET）可安全重試；寫入重試可能造成重複資料，一律不重試。
  const attempts = method === 'GET' ? 2 : 1;
  let lastError;
  for (let i = 0; i < attempts; i++) {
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
      // GET 遇到暫時性 502/503/504 重試一次；其餘狀態原樣回傳給呼叫端分類
      if (i + 1 < attempts && [502, 503, 504].includes(r.status)) {
        await new Promise(resolve => setTimeout(resolve, 300));
        continue;
      }
      return { status: r.status, ok: r.ok, body, headers: r.headers };
    } catch (e) {
      lastError = e;
      if (i + 1 >= attempts) throw e;
      await new Promise(resolve => setTimeout(resolve, 300));
    } finally { clearTimeout(timer); }
  }
  throw lastError;
}
