// Shared helpers for Vercel Serverless Functions. Zero dependencies (Node 18+ fetch).
const cache = new Map();
export function cached(key, ttlMs, fn) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < hit.ttl) return hit.p;
  const entry = { t: Date.now(), ttl: ttlMs, p: null };
  entry.p = Promise.resolve().then(fn).then(v => {
    // 失敗型結果（null／空陣列）只短快取，避免一次 429 讓價格消失數小時
    if (v == null || (Array.isArray(v) && v.length === 0)) entry.ttl = Math.min(ttlMs, 60000);
    return v;
  }).catch(e => { if (cache.get(key) === entry) cache.delete(key); throw e; });
  cache.set(key, entry);
  if (cache.size > 4000) cache.delete(cache.keys().next().value);
  return entry.p;
}
export async function jfetch(url, opt = {}, retries = 2) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...opt, signal: opt.signal || AbortSignal.timeout(6000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; RobloxValuation/1.0)', accept: 'application/json', ...(opt.headers || {}) } });
      if (r.status === 429 && i < retries) { await r.body?.cancel().catch(() => {}); const ra = Math.min(3000, (Number(r.headers.get('retry-after')) || 0) * 1000); await sleep(ra || 600 * (i + 1) + Math.random() * 400); continue; }
      const text = await r.text();
      let body = null; try { body = JSON.parse(text); } catch {}
      return { status: r.status, ok: r.ok, body, text };
    } catch (e) {
      if (i >= retries) throw e;
      await sleep(400 * (i + 1));
    }
  }
}
export const sleep = ms => new Promise(s => setTimeout(s, ms));
export async function pool(items, limit, fn) {
  const out = new Array(items.length); let idx = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) { const i = idx++; try { out[i] = await fn(items[i], i); } catch (e) { out[i] = { __error: String(e.message || e) }; } }
  }));
  return out;
}
const HUMAN_ERRORS = {
  'method not allowed': '這個操作方式不正確，請重新整理頁面後再試一次。',
  '缺少 userId': '缺少帳號編號，請重新搜尋一次帳號。',
  '查詢太頻繁': '查詢太頻繁了，請稍等一下再試。',
  '查詢太頻繁，請稍後再試': '查詢太頻繁了，請稍等一下再試。',
};
export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  // 只有成功回應可被 CDN 快取（短時間）；錯誤/blocked 一律 no-store，避免快取錯誤
  res.setHeader('cache-control', status === 200 ? 'public, s-maxage=60, stale-while-revalidate=120' : 'no-store');
  const out = obj && typeof obj === 'object' && !Array.isArray(obj) &&
    typeof obj.error === 'string' && obj.error && !obj.message
    ? { ...obj, message: HUMAN_ERRORS[obj.error] || obj.error } : obj;
  res.end(JSON.stringify(out));
}
// Simple per-instance rate limit (best effort on serverless).
const hits = new Map();
export function rateLimited(req, max = 120, windowMs = 60000) {
  const ip = String(req.headers?.['x-forwarded-for'] || req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) { hits.set(ip, arr); return true; } // 被拒請求不記入，避免鎖定自我延長
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) { for (const [k, v] of hits) if (!v.some(t => now - t < windowMs)) hits.delete(k); }
  return false;
}
export function parseUsername(raw) {
  if (!raw) return '';
  let s = String(raw).trim();
  const m = s.match(/roblox\.com\/(?:users\/\d+\/profile|users\/profile)/i);
  const m2 = s.match(/@([A-Za-z0-9_]{3,20})(?![A-Za-z0-9_])/);
  if (/^https?:\/\//i.test(s) && m2) s = m2[1];
  else if (/^https?:\/\//i.test(s)) return s; // profile link with id handled by caller via id param
  return s.replace(/^@/, ''); // 不截斷：超長名稱應由呼叫端格式驗證拒絕，不能查到別人
}
export function extractUserId(raw) {
  const m = String(raw || '').match(/roblox\.com\/users\/(\d+)/i);
  const id = m ? Number(m[1]) : null;
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
const validIds = ids => [...new Set((ids || []).map(Number).filter(id => Number.isSafeInteger(id) && id > 0))];
const isRealThumb = u => !!u && !/UnknownImage|error/i.test(u);
export async function assetThumbs(ids) {
  const uniq = validIds(ids);
  const map = {};
  for (let i = 0; i < uniq.length; i += 100) {
    const chunk = uniq.slice(i, i + 100);
    const r = await jfetch(`https://thumbnails.roblox.com/v1/assets?assetIds=${chunk.join(',')}&size=150x150&format=Png&isCircular=false`).catch(() => ({ body: null }));
    for (const d of r.body?.data || []) if (d.state === 'Completed' && isRealThumb(d.imageUrl)) map[d.targetId] = d.imageUrl;
  }
  // Fallback: larger size endpoint for missing
  const missing = uniq.filter(id => !map[id]);
  for (let i = 0; i < missing.length; i += 100) {
    const chunk = missing.slice(i, i + 100);
    const r = await jfetch(`https://thumbnails.roblox.com/v1/assets?assetIds=${chunk.join(',')}&size=420x420&format=Png&isCircular=false`).catch(() => ({ body: null }));
    for (const d of r.body?.data || []) if (d.state === 'Completed' && isRealThumb(d.imageUrl)) map[d.targetId] = d.imageUrl;
  }
  return map;
}
export async function bundleThumbs(ids) {
  ids = validIds(ids);
  const map = {};
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const r = await jfetch(`https://thumbnails.roblox.com/v1/bundles/thumbnails?bundleIds=${chunk.join(',')}&size=150x150&format=Png`).catch(() => ({ body: null }));
    for (const d of r.body?.data || []) if (d.state === 'Completed' && isRealThumb(d.imageUrl)) map[d.targetId] = d.imageUrl;
  }
  return map;
}
export async function groupThumbs(ids) {
  ids = validIds(ids);
  const map = {};
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const r = await jfetch(`https://thumbnails.roblox.com/v1/groups/icons?groupIds=${chunk.join(',')}&size=150x150&format=Png&isCircular=false`).catch(() => ({ body: null }));
    for (const d of r.body?.data || []) if (d.state === 'Completed' && isRealThumb(d.imageUrl)) map[d.targetId] = d.imageUrl;
  }
  return map;
}
export async function universeThumbs(ids) {
  ids = validIds(ids);
  const map = {};
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const r = await jfetch(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${chunk.join(',')}&size=150x150&format=Png&isCircular=false`).catch(() => ({ body: null }));
    for (const d of r.body?.data || []) if (d.state === 'Completed' && isRealThumb(d.imageUrl)) map[d.targetId] = d.imageUrl;
  }
  return map;
}
export function assetDetail(id) {
  return cached('asset:' + id, 3600e3, async () => {
    const r = await jfetch(`https://economy.roblox.com/v2/assets/${id}/details`);
    if (!r.ok || !r.body) return null;
    const b = r.body;
    return {
      id: Number(id), name: b.Name, typeId: b.AssetTypeId,
      price: (b.PriceInRobux ?? null), forSale: !!b.IsForSale, limited: !!(b.IsLimited || b.IsLimitedUnique),
      creator: b.Creator ? { id: b.Creator.Id, name: b.Creator.Name, type: b.Creator.CreatorType } : null,
      created: b.Created, sales: b.Sales ?? null, iconAssetId: b.IconImageAssetId || null, description: b.Description || '',
    };
  });
}
export async function isOwned(userId, kind, id) {
  const r = await jfetch(`https://inventory.roblox.com/v1/users/${userId}/items/${kind}/${id}/is-owned`);
  if (r.status === 403) return 'blocked';
  if (!r.ok) return 'error';
  return r.body === true ? true : false;
}
export async function rolimons() {
  return cached('rolimons', 3600e3, async () => {
    const r = await jfetch('https://api.rolimons.com/items/v3/itemdetails');
    const items = r.body?.assets || r.body?.items;
    if (!r.ok || !items) throw new Error('Rolimons 無法取得');
    return { items, fetchedAt: new Date().toISOString(), count: r.body.asset_count || r.body.item_count };
  });
}
// Rolimons item array: [name, acronym, rap, value, defaultValue, demand, trend, projected, hyped, rare]
export function roliInfo(arr) {
  if (!arr) return null;
  const [name, acronym, rap, value, , demand, trend, projected, hyped, rare] = arr;
  const fin = v => (Number.isFinite(Number(v)) ? Number(v) : null);
  return { name, acronym, rap: fin(rap) ?? 0, value: fin(value) > 0 ? fin(value) : null, demand, trend, projected: projected === 1, hyped: hyped === 1, rare: rare === 1 };
}

export function resaleRap(id) {
  return cached('resale:' + id, 3600e3, async () => {
    const r = await jfetch(`https://economy.roblox.com/v1/assets/${id}/resale-data`);
    if (!r.ok || !r.body) return null;
    return { rap: r.body.recentAveragePrice ?? null, originalPrice: r.body.originalPrice ?? null, stock: r.body.assetStock ?? null };
  });
}

// RBXInvest 第三方市場價（公開資料，個人/非商用免費，需標示來源）。
// 單品 Markdown 前置資料含 RAP、最低轉售價、存量，即時查詢。
export function rbxInvestItem(id) {
  return cached('rbxinvest:' + id, 6 * 3600e3, async () => {
    const r = await jfetch(`https://rbxinvest.com/item/${id}.md`);
    if (!r.ok || !r.text) return null;
    const num = k => { const m = r.text.match(new RegExp('^' + k + ':\\s*([0-9]+)', 'm')); return m ? Number(m[1]) : null; };
    const rap = num('rap'), lowest = num('lowest_resale_price');
    if (!rap && !lowest) return null;
    const asOf = (r.text.match(/^data_as_of:\s*"?([^"\n]+)"?/m) || [])[1] || null;
    return { rap, lowest, asOf };
  });
}
