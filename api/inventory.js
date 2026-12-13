import { jfetch, send, rateLimited, assetThumbs, assetDetail, pool } from '../lib/roblox.mjs';
// 49 valid inventory asset types (verified against inventory API 2026-12-13)
export const TYPES = {2:'T恤',3:'音效',8:'帽子',9:'場景 Place',10:'模型',11:'上衣',12:'褲子',13:'貼圖 Decal',17:'頭部',18:'臉部',19:'裝備 Gear',24:'動畫',27:'軀幹',28:'右臂',29:'左臂',30:'左腿',31:'右腿',32:'套裝 Package',38:'插件',40:'MeshPart',41:'頭髮飾品',42:'臉部飾品',43:'頸部飾品',44:'肩部飾品',45:'正面飾品',46:'背部飾品',47:'腰部飾品',48:'攀爬動畫',49:'死亡動畫',50:'掉落動畫',51:'待機動畫',52:'跳躍動畫',53:'跑步動畫',54:'游泳動畫',55:'走路動畫',56:'姿勢動畫',61:'表情動作',62:'影片',64:'T恤配件',65:'襯衫配件',66:'褲子配件',67:'連身衣',68:'左鞋',69:'右鞋',70:'裙子',71:'毛衣',72:'短褲',76:'眉毛',77:'睫毛',78:'心情動畫',79:'動態頭部',88:'臉部動畫',89:'頭部配件',90:'身體配件'};
// Types priced as accessories/clothing/body (others counted only)
const PRICED = new Set([2,8,11,12,17,18,19,24,27,28,29,30,31,32,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,61,64,65,66,67,68,69,70,71,72,76,77,78,79,88,89,90]);
export default async function handler(req, res) {
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query.userId);
  if (!userId) return send(res, 400, { error: '缺少 userId' });
  try {
    const typeIds = Object.keys(TYPES).map(Number);
    const categories = await pool(typeIds, 10, async (typeId) => {
      let items = [], cursor = '', pages = 0, status = 'ok';
      while (pages < 20) {
        const r = await jfetch(`https://inventory.roblox.com/v2/users/${userId}/inventory/${typeId}?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
        if (r.status === 403) { status = 'blocked'; break; }
        if (!r.ok) { status = 'error'; break; }
        items.push(...(r.body.data || [])); pages++;
        cursor = r.body.nextPageCursor; if (!cursor) break;
      }
      return { typeId, label: TYPES[typeId], status, count: items.length, assetIds: items.map(x => x.assetId), names: Object.fromEntries(items.map(x => [x.assetId, x.assetName])) };
    });
    // unique priced items
    const pricedIds = new Map();
    for (const c of categories) if (PRICED.has(c.typeId)) for (const id of c.assetIds) if (!pricedIds.has(id)) pricedIds.set(id, c.typeId);
    const ids = [...pricedIds.keys()];
    const details = await pool(ids, 24, id => assetDetail(id));
    const thumbs = await assetThumbs(ids);
    let pricedOk = 0;
    const items = ids.map((id, i) => {
      const d = details[i] && !details[i].__error ? details[i] : null;
      if (d && d.price != null) pricedOk++;
      return { id, typeId: pricedIds.get(id), typeLabel: TYPES[pricedIds.get(id)], name: d?.name || null, price: d?.price ?? null, forSale: d?.forSale ?? null, limited: d?.limited ?? false, creator: d?.creator || null, official: d?.creator?.name === 'Roblox', thumb: thumbs[id] || null, thumbSource: thumbs[id] ? '官方' : null };
    });
    send(res, 200, {
      categories: categories.map(c => ({ typeId: c.typeId, label: c.label, status: c.status, count: c.count })),
      totalItems: categories.reduce((s, c) => s + c.count, 0),
      items, pricedOk, pricedTotal: ids.length,
      thumbCovered: items.filter(x => x.thumb).length,
    });
  } catch (e) { send(res, 502, { error: e.message }); }
}
