import { jfetch, send, rateLimited, assetThumbs, assetDetail, pool, rolimons, roliInfo, resaleRap, rbxInvestItem } from '../lib/roblox.mjs';
import { toycodePrice, isKnownPromo, THIRDPARTY_CHECKED_AT } from '../lib/thirdparty-data.mjs';
// 49 valid inventory asset types (verified against inventory API 2026-12-13)
export const TYPES = {2:'T恤',3:'音效',8:'帽子',9:'場景 Place',10:'模型',11:'上衣',12:'褲子',13:'貼圖 Decal',17:'頭部',18:'臉部',19:'裝備 Gear',24:'動畫',27:'軀幹',28:'右臂',29:'左臂',30:'左腿',31:'右腿',32:'套裝 Package',38:'插件',40:'MeshPart',41:'頭髮飾品',42:'臉部飾品',43:'頸部飾品',44:'肩部飾品',45:'正面飾品',46:'背部飾品',47:'腰部飾品',48:'攀爬動畫',49:'死亡動畫',50:'掉落動畫',51:'待機動畫',52:'跳躍動畫',53:'跑步動畫',54:'游泳動畫',55:'走路動畫',56:'姿勢動畫',61:'表情動作',62:'影片',64:'T恤配件',65:'襯衫配件',66:'褲子配件',67:'連身衣',68:'左鞋',69:'右鞋',70:'裙子',71:'毛衣',72:'短褲',76:'眉毛',77:'睫毛',78:'心情動畫',79:'動態頭部',88:'臉部動畫',89:'頭部配件',90:'身體配件'};
// Types priced as accessories/clothing/body (others counted only)
const PRICED = new Set([2,8,11,12,17,18,19,24,27,28,29,30,31,32,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,61,64,65,66,67,68,69,70,71,72,76,77,78,79,88,89,90]);
// 飾品類（toy code/禮品卡/活動限定多屬這類；身體部件與動畫多為禮包部件，不推估）
const ACCESSORY_TYPES = new Set([8,19,41,42,43,44,45,46,47,64,65,66,68,69,70,71,72,76,77,89,90]);
const PROMO_TYPES = new Set([...ACCESSORY_TYPES,2,11,12,17,18,67,79]); // 衣物/臉/頭部也有 toy code 禮品卡
// 非商店販售官方飾品辨識：描述/名稱含兌換、禮品卡、玩具、活動、會員贈送等字樣
const PROMO_RE = /toy|gift\s*card|redeem|promo|exclusive|event|limited\s*time|builder'?s club|premium|membership|reward|bonus|chaser|code\b/i;
// 無第三方市場價時的保守推估（R$，依類型；誠實標示為推估，不拿官方價充數）
function promoEstimate(typeId) {
  if ([8, 19].includes(typeId)) return 150;
  if (ACCESSORY_TYPES.has(typeId)) return 100;
  if ([2, 11, 12, 67].includes(typeId)) return 50;
  if ([17, 18, 79].includes(typeId)) return 100;
  return 0;
}
// assetThumbs 內部以 100 張一批串行查詢；大量飾品時分組平行（4 組）
// 結果合併，欄位與失敗行為不變（任一組失敗仍整體拋錯）。
async function assetThumbsParallel(ids) {
  const uniq = [...new Set(ids.filter(Boolean))];
  if (uniq.length <= 100) return assetThumbs(uniq);
  const groups = [];
  for (let i = 0; i < uniq.length; i += 250) groups.push(uniq.slice(i, i + 250));
  const maps = await pool(groups, 4, g => assetThumbs(g));
  return Object.assign({}, ...maps.filter(m => m && !m.__error)); // 縮圖失敗降級為無圖，不拖垮估價
}
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
    const fetchedAt = new Date().toISOString();
    // Rolimons（快取 1 小時）提前與庫存分類查詢平行，不等分類抓完才開始
    const roliP = rolimons().catch(() => null);
    const typeIds = Object.keys(TYPES).map(Number);
    const categories = await pool(typeIds, 10, async (typeId) => {
      let items = [], cursor = '', pages = 0, status = 'ok';
      const seenCursors = new Set();
      while (pages < 20) {
        const r = await jfetch(`https://inventory.roblox.com/v2/users/${userId}/inventory/${typeId}?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
        if (r.status === 403) { status = 'blocked'; break; }
        if (!r.ok || !Array.isArray(r.body?.data)) { status = 'error'; break; }
        items.push(...r.body.data); pages++;
        cursor = r.body.nextPageCursor;
        if (!cursor) break;
        if (seenCursors.has(cursor)) { status = 'error'; break; }
        seenCursors.add(cursor);
        if (pages >= 20) status = 'error';
      }
      return { typeId, label: TYPES[typeId], status, count: items.length, assetIds: items.map(x => x.assetId), names: Object.fromEntries(items.map(x => [x.assetId, x.assetName])) };
    });
    const pricedIds = new Map();
    for (const c of categories) if (c && !c.__error && PRICED.has(c.typeId)) for (const id of c.assetIds || []) if (!pricedIds.has(id)) pricedIds.set(id, c.typeId);
    const ids = [...pricedIds.keys()];
    // 即時查價：economy details（快取縮短為 1 小時）+ Rolimons 第三方市場價
    const [details, thumbs, roli] = await Promise.all([
      pool(ids, 24, id => assetDetail(id)),
      assetThumbsParallel(ids),
      roliP,
    ]);
    // 第一輪分類：找出需要第三方市場價的官方飾品（無售價或疑似 toy code/禮品卡/活動限定）
    const prelim = ids.map((id, i) => {
      const d = details[i] && !details[i].__error ? details[i] : null;
      const official = d?.creator?.name === 'Roblox';
      const promoText = PROMO_RE.test(`${d?.name || ''} ${d?.description || ''}`);
      // 禮品卡/toy code/活動限定辨識（v2.1 修 Lost Diver's Helm 漏抓：官方價為
      // 占位價 1 R$、非 null/0，舊邏輯誤判一般官方飾品）：已知品名名錄或
      // 資料庫有第三方價者直接判定；無售價、免費、或占位價 ≤1 且描述含兌換/
      // 禮品卡等字樣者判定（免費品須含關鍵字，避免禮包部件誤判）。
      // 有正常售價的一般官方飾品維持官方價規則。
      const knownPromo = isKnownPromo(d?.name) || !!toycodePrice(d?.name);
      const promo = !!(official && PROMO_TYPES.has(pricedIds.get(id)) &&
        (knownPromo || (!d?.forSale && (d?.price == null || (d?.price <= 1 && promoText)))));
      return { id, d, official, promo };
    });
    // 第二輪：promo 飾品查第三方價（Rolimons value/RAP 優先，其次官方轉售 RAP）
    const needMarket = prelim.filter(x => x.official && PROMO_TYPES.has(pricedIds.get(x.id)) && (x.promo || x.d?.limited || (!x.d?.forSale && (x.d?.price ?? 0) >= 500)));
    const resale = await pool(needMarket, 16, async x => {
      const info = roli ? roliInfo(roli.items[String(x.id)]) : null;
      if (info && (info.value || info.rap)) return { marketPrice: info.value || info.rap, marketSource: info.value ? '第三方市場價（Rolimons value，即時）' : '第三方市場價（Rolimons RAP，即時）' };
      const tc = toycodePrice(x.d?.name);
      if (tc && !tc.estimate) return { marketPrice: tc.marketPrice, marketSource: tc.source };
      const rb = await rbxInvestItem(x.id).catch(() => null);
      if (rb && (rb.lowest || rb.rap)) return { marketPrice: rb.lowest || rb.rap, marketSource: `第三方市場價（RBXInvest ${rb.lowest ? '最低轉售掛單' : 'RAP'}，${rb.asOf || '即時'}）` };
      const rr = await resaleRap(x.id).catch(() => null);
      if (rr?.rap) return { marketPrice: rr.rap, marketSource: '官方轉售 RAP（即時）' };
      // 已知禮品卡/toy code/活動品查無第三方價：保守推估（標已查來源，不用官方價）
      if (tc?.estimate) return { marketPrice: null, marketSource: null, estimatePrice: tc.marketPrice, estimateSource: tc.source };
      return { marketPrice: null, marketSource: null };
    });
    const marketMap = new Map(needMarket.map((x, i) => [x.id, resale[i] && !resale[i].__error ? resale[i] : { marketPrice: null, marketSource: null }]));
    let pricedOk = 0, marketOk = 0, estimateCount = 0, promoCount = 0;
    const items = prelim.map(({ id, d, official, promo }) => {
      const typeId = pricedIds.get(id);
      const info = roli ? roliInfo(roli.items[String(id)]) : null;
      let marketPrice = null, marketSource = null, estimatePrice = null, priceSource;
      if (promo) promoCount++;
      let estimateSource = null;
      if (d?.limited && info && (info.value || info.rap)) {
        marketPrice = info.value || info.rap;
        marketSource = info.value ? '第三方市場價（Rolimons value，即時）' : '第三方市場價（Rolimons RAP，即時）';
      } else if (marketMap.has(id)) {
        const m = marketMap.get(id) || {};
        marketPrice = m.marketPrice ?? null; marketSource = m.marketSource ?? null;
        if (promo && !marketPrice) {
          // 資料庫推估（已知品名，含免費品 0）優先，金額依類型校準；其餘用類型推估
          estimatePrice = m.estimatePrice === 0 ? 0 : (promoEstimate(typeId) || m.estimatePrice || 0);
          estimateSource = m.estimateSource || null;
          if (estimatePrice > 0) estimateCount++;
        }
      }
      if (marketPrice) marketOk++;
      if (d && d.price != null) pricedOk++;
      if (marketPrice) priceSource = marketSource;
      else if (promo && estimatePrice > 0) priceSource = estimateSource ? estimateSource.replace(/推估 \d+ R\$/, `推估 ${estimatePrice} R$`) : '無第三方市場價・保守推估（toy code／禮品卡／活動限定）';
      else if (promo && estimatePrice === 0) priceSource = estimateSource || '免費 promo code 品・不計價';
      else if (promo) priceSource = '無第三方市場價（toy code／禮品卡／活動限定）';
      else if (d?.price != null) priceSource = official ? '即時官方售價' : '即時官方售價（UGC）';
      else priceSource = '無價格資料';
      return {
        id, typeId, typeLabel: TYPES[typeId], name: d?.name || null,
        price: d?.price ?? null, forSale: d?.forSale ?? null, limited: d?.limited ?? false,
        creator: d?.creator || null, official, promo,
        marketPrice, marketSource, estimatePrice, priceSource, fetchedAt,
        thumb: thumbs[id] || null, thumbSource: thumbs[id] ? '官方' : null,
      };
    });
    send(res, 200, {
      categories: categories.filter(c => c && !c.__error).map(c => ({ typeId: c.typeId, label: c.label, status: c.status, count: c.count })),
      totalItems: categories.reduce((s, c) => s + (c?.count || 0), 0),
      items, pricedOk, pricedTotal: ids.length,
      marketOk, estimateCount, promoCount, thirdPartyCheckedAt: THIRDPARTY_CHECKED_AT, thirdPartySources: 'Rolimons v3 即時（2,432 件 Limited）＋RBXInvest 即時單品查＋Eldorado.gg/G2G/PlayerAuctions/U7BUY/ZeusX 五大交易平台＋Adurite/GGWTB/eBay/Eneba toy code・禮品卡資料庫（122 件第三方價＋265 件已知品名名錄，2026-12-14 刊登價）',
      coveredCount: items.filter(x => x.price != null || x.marketPrice || x.estimatePrice > 0).length,
      thumbCovered: items.filter(x => x.thumb).length,
      fetchedAt,
    });
  } catch (e) { console.error('[inventory.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
