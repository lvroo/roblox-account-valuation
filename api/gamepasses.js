import { jfetch, send, rateLimited, assetThumbs, pool, cached } from '../lib/roblox.mjs';
import { gamepassThirdParty, GP_ACCOUNT_RESALE_RATE, THIRDPARTY_CHECKED_AT } from '../lib/thirdparty-data.mjs';
// v1.8: Game Pass 即時發現。舊版只檢查固定 10 遊戲 71 個通行證，資料庫外的
// 遊戲/通行證永遠不會出現，且只列在售的（已下架但持有的也被濾掉）。
// 新版用 apis.roblox.com/game-passes/v1/users/{id}/game-passes?count=100
// （exclusiveStartId 翻頁，2026-12-14 實測公開可用）即時抓使用者實際擁有的
// 全部 Game Pass 與即時官方價；固定 10 遊戲清單保留，用來標遊戲名與
// Blox Fruits 第三方保值係數。
const GAMES = [
  { name: 'Blox Fruits', universeId: 994732206 }, { name: 'RIVALS', universeId: 6035872082 },
  { name: 'Blade Ball', universeId: 4777817887 }, { name: 'Pet Simulator 99', universeId: 3317771874 },
  { name: 'Murder Mystery 2', universeId: 66654135 }, { name: 'Adopt Me', universeId: 383310974 },
  { name: 'Brookhaven RP', universeId: 1686885941 }, { name: 'DOORS', universeId: 2440500124 },
  { name: 'Tower of Hell', universeId: 703124385 }, { name: 'Anime Defenders', universeId: 5836869368 },
];
// 單一通行證計價封頂：捐贈型通行證價格可達數十萬 R$，不是帳號價值。
export const GP_PRICE_CAP = 10000;
async function listPasses(game) {
  return cached('gp:' + game.universeId, 3600e3, async () => {
    let passes = [], token = '', partial = false;
    for (let page = 0; page < 5; page++) {
      const r = await jfetch(`https://apis.roblox.com/game-passes/v1/universes/${game.universeId}/game-passes?passView=Full&pageSize=100${token ? '&pageToken=' + encodeURIComponent(token) : ''}`);
      if (!r.ok || !Array.isArray(r.body?.gamePasses)) { partial = true; break; }
      passes.push(...r.body.gamePasses.filter(x => x && x.id != null));
      token = r.body.nextPageToken; if (!token) break;
    }
    const out = passes.map(p => ({ id: p.id, name: p.displayName || p.name, price: p.price ?? null, isForSale: !!p.isForSale, iconAssetId: p.displayIconImageAssetId || null }));
    if (partial) out.__partial = true; // 部分頁失敗：只短快取，不把缺漏清單快取 1 小時
    return out;
  }, { shortenIf: v => !!v?.__partial });
}
async function discoverOwned(userId) {
  const out = []; let start = null, blocked = false, error = null;
  for (let page = 0; page < 25; page++) {
    const url = `https://apis.roblox.com/game-passes/v1/users/${userId}/game-passes?count=100${start ? '&exclusiveStartId=' + encodeURIComponent(start) : ''}`;
    const r = await jfetch(url);
    if (r.status === 403) { blocked = true; break; }
    if (!r.ok || !Array.isArray(r.body?.gamePasses)) { error = '暫時查不到 Game Pass，請稍後再試。'; break; }
    const gps = r.body.gamePasses;
    if (!gps.length) break;
    out.push(...gps);
    const nextStart = gps[gps.length - 1]?.gamePassId;
    if (gps.length < 100) break;
    if (nextStart == null || nextStart === start) { error = 'Game Pass 資料不完整，估價可能偏低。'; break; }
    start = nextStart;
    if (page === 24) error = 'Game Pass 數量很多，已先估算前段，結果可能偏低。';
  }
  return { passes: out, blocked, error };
}
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
    // 同帳號 60 秒重查用快取（與 CDN 一致）；blocked/發現失敗只快取
    // 10 秒，同時查詢去重，失敗拋錯不快取。
    const obj = await cached('gamepasses:' + userId, 60000, () => buildGamepasses(userId), {
      shortTtlMs: 10000,
      shortenIf: o => o.blocked || !!o.discoverError,
    });
    send(res, 200, obj);
  } catch (e) { console.error('[gamepasses.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
async function buildGamepasses(userId) {
  {
    const fetchedAt = new Date().toISOString();
    const [discovered, perGameLists] = await Promise.all([
      discoverOwned(userId),
      pool(GAMES, 5, async game => ({ game: game.name, universeId: game.universeId, passes: await listPasses(game).catch(() => []) })),
    ]);
    const known = new Map();
    for (const g of perGameLists) for (const p of g.passes || []) known.set(p.id, { game: g.game, ...p });
    const seen = new Set();
    const ownedAll = [];
    for (const g of discovered.passes) {
      if (!g || g.gamePassId == null || seen.has(g.gamePassId)) continue;
      seen.add(g.gamePassId);
      const k = known.get(g.gamePassId);
      const price = g.price ?? k?.price ?? null;
      const selfCreated = g.creator?.creatorType === 'User' && Number(g.creator?.creatorId) === userId;
      const tp = selfCreated ? null : gamepassThirdParty(k?.game || g.creator?.name || '', g.name, price == null ? null : Math.min(price, GP_PRICE_CAP));
      ownedAll.push({
        id: g.gamePassId, name: g.name, price,
        thirdPartyUsd: tp ? Math.round(tp.usd * 100) / 100 : null,
        thirdPartyR: tp ? Math.round(tp.robuxEq * GP_ACCOUNT_RESALE_RATE) : null,
        thirdPartyExact: tp ? tp.exact : false,
        thirdPartySource: tp ? tp.source : null,
        priceBasis: price == null ? null : Math.min(price, GP_PRICE_CAP),
        capped: price != null && price > GP_PRICE_CAP,
        isForSale: !!g.isForSale,
        game: k?.game || g.creator?.name || '未知遊戲',
        knownGame: !!k,
        creator: g.creator || null,
        selfCreated,
        excluded: selfCreated ? '自己建立的通行證（捐贈型，不計價）' : null,
        priceSource: price == null ? '無價格資料（已下架）' : (tp ? (tp.exact ? '第三方市場價（多來源中位數）' : '第三方代送行情推估') : '即時官方價'),
        iconAssetId: g.iconAssetId || k?.iconAssetId || null,
      });
    }
    const games = perGameLists.map(g => ({
      game: g.game, universeId: g.universeId,
      checked: (g.passes || []).length,
      ownedCount: ownedAll.filter(x => x.game === g.game && x.knownGame).length,
      blocked: discovered.blocked ? 1 : 0,
    }));
    const thumbs = await assetThumbs(ownedAll.map(x => x.iconAssetId).filter(Boolean));
    ownedAll.forEach(x => { x.thumb = x.iconAssetId ? (thumbs[x.iconAssetId] || null) : null; x.thumbSource = x.thumb ? '官方' : null; });
    return {
      games, ownedAll,
      totalChecked: games.reduce((s, g) => s + g.checked, 0),
      totalOwned: ownedAll.length,
      totalDiscovered: ownedAll.length,
      pricedCount: ownedAll.filter(x => x.price != null).length,
      noPriceCount: ownedAll.filter(x => x.price == null).length,
      cappedCount: ownedAll.filter(x => x.capped).length,
      selfCreatedCount: ownedAll.filter(x => x.selfCreated).length,
      blocked: discovered.blocked, discoverError: discovered.error,
      thirdPartyExactCount: ownedAll.filter(x => x.thirdPartyExact).length,
      thirdPartyEstimateCount: ownedAll.filter(x => x.thirdPartyR > 0 && !x.thirdPartyExact).length,
      thirdPartyCheckedAt: THIRDPARTY_CHECKED_AT,
      priceCap: GP_PRICE_CAP, fetchedAt,
    };
  }
}
