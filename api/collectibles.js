import { jfetch, send, rateLimited, assetThumbs, rolimons, roliInfo, cached } from '../lib/roblox.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
    // 同帳號 60 秒重查用快取（與 CDN 一致）；blocked/incomplete/Rolimons
    // 失敗只快取 10 秒，同時查詢去重，失敗拋錯不快取。
    const obj = await cached('collectibles:' + userId, 60000, () => buildCollectibles(userId), {
      shortTtlMs: 10000,
      shortenIf: o => o.blocked || o.incomplete || !!o.roliError,
    });
    send(res, 200, obj);
  } catch (e) { console.error('[collectibles.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
async function buildCollectibles(userId) {
  {
    // Rolimons（快取 1 小時）提前與收藏品翻頁平行，不等翻完才開始
    const roliP = rolimons().then(r => ({ roli: r }), () => ({ roliError: '第三方市場價暫時查不到，已先用官方 RAP 估算。' }));
    let items = [], cursor = '', pages = 0, blocked = false, incomplete = false;
    const seenCursors = new Set();
    while (pages < 30) {
      const r = await jfetch(`https://inventory.roblox.com/v1/users/${userId}/assets/collectibles?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
      if (r.status === 403) { blocked = true; break; }
      if (!r.ok || !Array.isArray(r.body?.data)) { incomplete = true; break; }
      items.push(...r.body.data); pages++;
      cursor = r.body.nextPageCursor;
      if (!cursor) break;
      if (seenCursors.has(cursor)) { incomplete = true; break; }
      seenCursors.add(cursor);
      if (pages >= 30) incomplete = true;
    }
    // aggregate by assetId
    const byAsset = new Map();
    for (const it of items) {
      if (!it || !Number.isSafeInteger(Number(it.assetId)) || Number(it.assetId) <= 0) continue;
      const cur = byAsset.get(it.assetId) || { assetId: it.assetId, name: it.name, rap: it.recentAveragePrice || 0, originalPrice: it.originalPrice ?? null, stock: it.assetStock ?? null, qty: 0, serials: [] };
      cur.qty++; if (Number.isFinite(Number(it.serialNumber)) && Number(it.serialNumber) > 0) cur.serials.push(Number(it.serialNumber));
      byAsset.set(it.assetId, cur);
    }
    const list = [...byAsset.values()];
    const [{ roli = null, roliError = null }, thumbs] = await Promise.all([
      roliP,
      assetThumbs(list.map(x => x.assetId)),
    ]);
    let roliCovered = 0, roliValueAssigned = 0;
    for (const x of list) {
      x.thumb = thumbs[x.assetId] || null;
      x.thumbSource = x.thumb ? '官方' : null;
      const info = roli ? roliInfo(roli.items[String(x.assetId)]) : null;
      x.rolimons = info;
      // Rolimons tracks most limiteds but only assigns a consensus `value` to some;
      // the rest are priced by RAP (Rolimons convention: value=-1). Count both separately
      // so coverage display does not look like missing data.
      if (info) roliCovered++;
      if (info?.value) roliValueAssigned++;
      if (!x.thumb && info) { x.thumb = `https://www.rolimons.com/images/${x.assetId}.png`; x.thumbSource = 'Rolimons（第三方）'; }
    }
    return { blocked, incomplete, totalInstances: items.length, unique: list.length, items: list, rolimons: roli ? { fetchedAt: roli.fetchedAt, count: roli.count, covered: roliCovered, valueAssigned: roliValueAssigned } : null, roliError };
  }
}
