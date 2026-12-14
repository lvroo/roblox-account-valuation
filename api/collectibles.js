import { jfetch, send, rateLimited, assetThumbs, rolimons, roliInfo, pool } from '../lib/roblox.mjs';
// assetThumbs 內部以 100 張一批串行查詢；收藏品多時分組平行（4 組），
// 結果合併，欄位與失敗行為不變（任一組失敗仍整體拋錯）。
async function assetThumbsParallel(ids) {
  const uniq = [...new Set(ids.filter(Boolean))];
  if (uniq.length <= 100) return assetThumbs(uniq);
  const groups = [];
  for (let i = 0; i < uniq.length; i += 250) groups.push(uniq.slice(i, i + 250));
  const maps = await pool(groups, 4, g => assetThumbs(g));
  // 縮圖只是輔助顯示，失敗降級為無圖，不拖垮整筆收藏品估價
  return Object.assign({}, ...maps.filter(m => m && !m.__error));
}
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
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
      const cur = byAsset.get(it.assetId) || { assetId: it.assetId, name: it.name, rap: it.recentAveragePrice || 0, originalPrice: it.originalPrice ?? null, stock: it.assetStock ?? null, qty: 0, serials: [] };
      cur.qty++; if (it.serialNumber) cur.serials.push(it.serialNumber);
      byAsset.set(it.assetId, cur);
    }
    const list = [...byAsset.values()];
    const [{ roli = null, roliError = null }, thumbs] = await Promise.all([
      roliP,
      assetThumbsParallel(list.map(x => x.assetId)),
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
    send(res, 200, { blocked, incomplete, totalInstances: items.length, unique: list.length, items: list, rolimons: roli ? { fetchedAt: roli.fetchedAt, count: roli.count, covered: roliCovered, valueAssigned: roliValueAssigned } : null, roliError });
  } catch (e) { console.error('[collectibles.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
