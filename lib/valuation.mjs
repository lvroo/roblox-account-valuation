// v3.2 伺服器端實時估價：市集「本站估價」一律由系統即時計算，
// 不接受賣家手填、也不顯示刊登當下存的舊值。
// 計算規則與前端 public/app.js 的 compute() 完全相同（預設參數、
// 無補填、信箱未知不調整）。
// v3.2.1 快速路徑：不再經既有 api handlers（它們會抓縮圖、穿搭、
// 遊戲、群組圖示等估價不需要的資料，且 jfetch 無逾時、重試多次，
// 在 Vercel 冷啟動時整體超過 25 秒逾時）。改為只抓估價需要的欄位：
// Rolimons 與 Game Pass 固定清單在解析 username 前就平行啟動，
// profile/collectibles/inventory/bundles/gamepasses 全部平行、
// 高併發、每請求有逾時上限；各區塊有截止時間，逾時區塊以
// partial 標示回傳已算完的部分，不讓整筆估價失敗。
// 快取：成功且完整才快取 8 分鐘；partial 只快取 45 秒；
// 失敗/逾時絕不快取（v3.2 失敗被快取 1 分鐘、前端看起來像 8 分鐘
// 的 bug 已修），同帳號同時查詢仍去重（in-flight 共用）。
import { pool, cached, rolimons, roliInfo } from './roblox.mjs';
import { BUNDLES, BUNDLE_MARKET } from './bundles-data.mjs';
import { toycodePrice, isKnownPromo, gamepassThirdParty, GP_ACCOUNT_RESALE_RATE } from './thirdparty-data.mjs';

const P = { rate: 0.30, collectibleRate: 0.85, officialRate: 0.9, offSalePremium: 0.35, ugcRate: 0.1, ugcCap: 4000, bundleMarketRate: 0.85, bundleEstimateRate: 0.3, gamepassRate: 0.3 };
const CACHE_TTL_MS = 8 * 60 * 1000;
const PARTIAL_TTL_MS = 45 * 1000;
const DEADLINE_MS = 20000; // 整筆預算；各區塊再以剩餘時間截斷
const cache = new Map(); // usernameLower -> { t, ttl, promise }

// 有逾時上限的 JSON fetch；429/網路錯誤最多重試 1 次（短退避）。
async function jf(url, opt = {}, timeoutMs = 6000, retries = 1) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, {
        ...opt,
        signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; RobloxValuation/1.0)', accept: 'application/json', ...(opt.headers || {}) },
      });
      if (r.status === 429 && i < retries) { await new Promise(s => setTimeout(s, 350)); continue; }
      if (String(opt.method || 'GET').toUpperCase() === 'GET' && [502, 503, 504].includes(r.status) && i < retries) {
        await r.body?.cancel().catch(() => {}); await new Promise(s => setTimeout(s, 300)); continue;
      }
      const text = await r.text();
      let body = null; try { body = JSON.parse(text); } catch {}
      return { status: r.status, ok: r.ok, body, text };
    } catch (e) {
      if (i >= retries) throw e;
      await new Promise(s => setTimeout(s, 250));
    }
  }
}
const jfOrNull = (url, opt, timeoutMs, retries) => jf(url, opt, timeoutMs, retries).catch(() => null);

// 區塊截止：逾時回 fallback 並記錄 missing，不拖垮整筆。
function withDeadline(promise, ms, fallback, missing, label) {
  if (ms <= 0) { missing.push(label); return Promise.resolve(fallback); }
  let timer;
  return Promise.race([
    Promise.resolve(promise).catch(() => { missing.push(label); return fallback; }),
    new Promise(resolve => { timer = setTimeout(() => { missing.push(label); resolve(fallback); }, ms); }),
  ]).finally(() => clearTimeout(timer));
}


// ---- 以下與 public/app.js 的 nameAnalysis / ageValue / compute 同步 ----
const WORDS = new Set('king queen dark light fire water star moon sun dragon wolf cat dog fox bear lion tiger ghost shadow storm thunder blade heart soul dream night day sky ocean earth wind rain snow ice gold silver ruby diamond royal epic legend hero magic power speed turbo hyper super mega ultra cool pro master chief captain pirate ninja samurai knight wizard witch angel demon devil god lord lady prince princess baby cute sweet happy lucky funny crazy wild free true real best top ace rex max leo sam tom ben tim joe bob rob dan kim amy ann sue zoe mia eva ivy joy'.split(' '));
function nameValueR(name, prevCount) {
  const n = name.toLowerCase(), len = name.length;
  const letters = (name.match(/[a-z]/gi) || []).length, digits = (name.match(/[0-9]/g) || []).length, under = name.includes('_');
  const vowels = (n.match(/[aeiou]/g) || []).length, vowelRatio = letters ? vowels / letters : 0;
  const pronounceable = vowelRatio >= 0.2 && vowelRatio <= 0.65 && !/(.)\1\1/.test(n);
  const isWord = WORDS.has(n.replace(/[^a-z]/g, ''));
  let base = len <= 3 ? 20000 : len === 4 ? (digits === 0 && !under ? 8000 : 3000) : len === 5 ? 800 : len === 6 ? 200 : 0;
  let mult = 1;
  if (pronounceable && base) mult *= 1.5;
  if (isWord) mult *= 2;
  if (digits || under) mult *= 0.5;
  if (prevCount > 5) mult *= 0.8;
  return Math.round(base * mult);
}
const AGE_TABLE = { 2006: 1500, 2007: 1400, 2008: 1300, 2009: 1200, 2010: 1100, 2011: 950, 2012: 850, 2013: 750, 2014: 650, 2015: 550, 2016: 470, 2017: 400, 2018: 330, 2019: 270, 2020: 210, 2021: 160, 2022: 110, 2023: 70, 2024: 40, 2025: 15, 2026: 0 };
function ageValueR(created) {
  if (!(created instanceof Date) || !Number.isFinite(created.getTime())) return 0;
  const y = created.getFullYear() + (created - new Date(created.getFullYear(), 0, 1)) / 31557600000;
  const y0 = Math.floor(y), y1 = y0 + 1;
  const v0 = AGE_TABLE[Math.max(2006, Math.min(2026, y0))] ?? 0;
  const v1 = AGE_TABLE[Math.max(2006, Math.min(2026, y1))] ?? 0;
  return Math.round(v0 + (v1 - v0) * (y - y0));
}
// data: { profile, collectibles, inventory, bundles, gamepasses }（handler JSON）
// 回傳合理市場價 NT$（無補填、信箱未知），規則同前端 compute()。
// v3.3：同時回傳組成明細與資產亮點（刊登詳情用），計價規則不變。
const fin = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const finPos = v => Math.max(0, fin(v));
export function computeDetail(data) {
  const prof = data?.profile || {}, u = prof.user || {};
  const nameR = nameValueR(String(u.name || ''), (prof.previousNames || []).length);
  const ageR = ageValueR(new Date(u.created));
  const followers = finPos(prof.counts?.followers);
  const socialR = Math.round(Math.min(3000, Math.max(0, (Math.log10(followers + 1) - 3)) * 300)
    + Math.min(2000, (prof.groups || []).filter(g => g.owned).reduce((s, g) => s + Math.log10(finPos(g.memberCount) + 1) * 100, 0))
    + Math.min(200, finPos(prof.counts?.friends)));
  const coll = (data.collectibles?.items || []).map(x => {
    const basis = finPos(x.rolimons?.value) || finPos(x.rap);
    const qty = finPos(x.qty);
    const serialBonus = x.serials?.some(s => s > 0 && s <= 100) ? 1.05 : 1;
    return { ...x, qty, rap: finPos(x.rap), contribR: basis * qty * P.collectibleRate * serialBonus };
  });
  const collR = coll.reduce((s, x) => s + x.contribR, 0);
  const bundles = (data.bundles?.owned || []).map(b => ({
    ...b, contribR: finPos(b.market) ? finPos(b.market) * P.bundleMarketRate : finPos(b.price) * P.bundleEstimateRate,
  }));
  const bundleR = bundles.reduce((s, x) => s + x.contribR, 0);
  const bundleItemIds = new Set(bundles.flatMap(b => b.items || []));
  const collIds = new Set(coll.map(x => x.assetId));
  const invItems = (data.inventory?.items || []).map(x => {
    let status = 'counted';
    if (collIds.has(x.id)) status = '已計入收藏品';
    else if (bundleItemIds.has(x.id)) status = '禮包內含部件';
    else if (x.limited) status = 'Limited（收藏品計價）';
    else if (x.price == null && !x.marketPrice && !(x.estimatePrice > 0)) status = '無價格資料';
    return { ...x, status };
  });
  const officialR = invItems
    .filter(x => x.status === 'counted' && x.official && (x.price > 0 || x.marketPrice > 0 || x.estimatePrice > 0))
    .reduce((s, x) => s + (finPos(x.marketPrice) > 0 ? finPos(x.marketPrice) * P.collectibleRate
      : x.promo ? (finPos(x.estimatePrice) > 0 ? finPos(x.estimatePrice) * P.collectibleRate : 0)
      : finPos(x.price) * P.officialRate * (x.forSale ? 1 : 1 + P.offSalePremium)), 0);
  const ugcRaw = invItems.filter(x => x.status === 'counted' && !x.official && finPos(x.price) > 0).sort((a, b) => finPos(b.price) - finPos(a.price));
  let ugcR = 0;
  ugcRaw.forEach((x, i) => { ugcR += Math.min(finPos(x.price) * P.ugcRate / Math.sqrt(i + 1), Math.max(0, P.ugcCap - ugcR)); });
  const gpList = data.gamepasses?.ownedAll || (data.gamepasses?.games || []).flatMap(g => (g.owned || []).map(x => ({ ...x, game: g.game })));
  let gpR = 0;
  const gpPriced = [];
  for (const pass of gpList) {
    if (pass.excluded || pass.price == null) continue;
    const basisR = finPos(pass.priceBasis ?? pass.price);
    const thirdPartyR = finPos(pass.thirdPartyR);
    const contribR = basisR > 0
      ? basisR * P.gamepassRate * (thirdPartyR > 0 ? thirdPartyR / (basisR * P.gamepassRate) : 1)
      : thirdPartyR;
    gpR += contribR;
    gpPriced.push({ id: pass.id ?? null, name: pass.name, game: pass.game || null, price: pass.price, thirdParty: thirdPartyR > 0, contribR });
  }
  const totalR = collR + officialR + ugcR + bundleR + gpR + nameR + ageR + socialR;
  const risks = [];
  if (u.isBanned) risks.push(-90);
  if (prof.canViewInventory === false) risks.push(-10);
  if ((prof.previousNames || []).length > 5) risks.push(-5);
  const projVal = coll.filter(x => x.rolimons?.projected).reduce((s, x) => s + x.contribR, 0);
  if (collR > 0 && projVal / collR > 0.3) risks.push(-5);
  const riskPct = Math.max(-95, risks.reduce((s, r) => s + r, 0));
  const totalNT = Math.max(0, Math.round(finPos(totalR) * P.rate * (1 + riskPct / 100)));
  const ntOf = r => Math.round(finPos(r) * P.rate);
  const breakdown = [
    { key: 'collectibles', label: '收藏品', nt: ntOf(collR) },
    { key: 'official', label: '官方飾品', nt: ntOf(officialR) },
    { key: 'ugc', label: 'UGC 飾品', nt: ntOf(ugcR) },
    { key: 'bundles', label: '角色禮包', nt: ntOf(bundleR) },
    { key: 'gamepasses', label: 'Game Pass', nt: ntOf(gpR) },
    { key: 'name', label: '名字價值', nt: ntOf(nameR) },
    { key: 'age', label: '帳齡', nt: ntOf(ageR) },
    { key: 'social', label: '社群', nt: ntOf(socialR) },
  ].filter(x => x.nt > 0).sort((a, b) => b.nt - a.nt);
  const bundleNames = bundles.map(b => b.name);
  const highlights = {
    totalRap: Math.round(coll.reduce((sum, x) => sum + (x.rap || 0) * x.qty, 0)),
    collectibleTypes: coll.length,
    collectibleQty: coll.reduce((sum, x) => sum + x.qty, 0),
    topCollectibles: [...coll].sort((a, b) => b.contribR - a.contribR).slice(0, 5)
      .map(x => ({ name: x.name, qty: x.qty, rap: x.rap || 0, value: x.rolimons?.value || null, assetId: x.assetId ?? null, thumb: null })),
    notableGamepasses: gpPriced.filter(x => (x.thirdParty || (x.game && x.price >= 1000)) && /[a-zA-Z]{3,}/.test(x.name || ''))
      .sort((a, b) => b.contribR - a.contribR).slice(0, 6)
      .map(x => ({ id: x.id ?? null, name: x.name, game: x.game, price: x.price, thumb: null })),
    gamepassCount: gpPriced.length,
    bundles: [...bundles].sort((a, b) => b.contribR - a.contribR).slice(0, 6).map(b => b.name),
    bundleCount: bundles.length,
    headless: bundleNames.some(n => /headless horseman/i.test(n)),
    korblox: bundleNames.some(n => /korblox deathspeaker/i.test(n)),
    officialCount: invItems.filter(x => x.status === 'counted' && x.official).length,
    ugcCount: ugcRaw.length,
  };
  return { totalNT, breakdown, highlights, riskPct };
}
export function computeMarketNT(data) { return computeDetail(data).totalNT; }


// ---- v3.2.1 快速資料抓取（欄位與計價邏輯同既有 handlers，省略縮圖等非估價資料）----

// 只抓估價需要的 profile 欄位：user/曾用名/好友/追蹤者/群組（owned 計價）/可見性
async function fetchProfileBits(id, baseUser) {
  const [userR, history, friends, followers, groupsR, canViewR, headshotR, avatarFullR] = await Promise.all([
    jfOrNull(`https://users.roblox.com/v1/users/${id}`, {}, 6000, 2), // created/isBanned 為計價基礎，多給一次重試
    jfOrNull(`https://users.roblox.com/v1/users/${id}/username-history?limit=100&sortOrder=Desc`, {}, 4000, 0),
    jfOrNull(`https://friends.roblox.com/v1/users/${id}/friends/count`, {}, 4000, 0),
    jfOrNull(`https://friends.roblox.com/v1/users/${id}/followers/count`, {}, 4000, 0),
    jfOrNull(`https://groups.roblox.com/v2/users/${id}/groups/roles`, {}, 4000, 0),
    jfOrNull(`https://inventory.roblox.com/v1/users/${id}/can-view-inventory`, {}, 4000, 0),
    jfOrNull(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png`, {}, 4000, 0),
    // v4.0 全身大圖：官方 avatar 端點不支援 512x512（實測 invalid size），
    // 用最接近的合法大尺寸 720x720。
    jfOrNull(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${id}&size=720x720&format=Png`, {}, 4000, 0),
  ]);
  const user = userR?.ok && userR.body ? { ...baseUser, ...userR.body } : baseUser;
  return {
    user: { id, name: user.name, displayName: user.displayName, created: user.created, isBanned: !!user.isBanned, hasVerifiedBadge: !!user.hasVerifiedBadge },
    avatar: headshotR?.body?.data?.[0]?.imageUrl || null,
    avatarFull: avatarFullR?.body?.data?.[0]?.imageUrl || null,
    previousNames: (Array.isArray(history?.body?.data) ? history.body.data : [])
      .map(x => x?.name).filter(x => typeof x === 'string'),
    counts: { friends: friends?.body?.count ?? null, followers: followers?.body?.count ?? null },
    groups: (Array.isArray(groupsR?.body?.data) ? groupsR.body.data : [])
      .filter(g => g?.group && g?.role)
      .map(g => ({ id: g.group.id, memberCount: g.group.memberCount, owned: g.role.rank === 255 })),
    canViewInventory: canViewR?.body?.canView ?? null,
    incomplete: !history?.ok || !followers?.ok || !groupsR?.ok || !canViewR?.ok,
  };
}

async function fetchCollectibles(id, roliP) {
  let items = [], cursor = '', pages = 0, blocked = false, incomplete = false;
  const seenCursors = new Set();
  while (pages < 30) {
    const r = await jfOrNull(`https://inventory.roblox.com/v1/users/${id}/assets/collectibles?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, {}, 6000);
    if (!r) { incomplete = true; break; }
    if (r.status === 403) { blocked = true; break; }
    if (!r.ok || !Array.isArray(r.body?.data)) { incomplete = true; break; }
    items.push(...r.body.data); pages++;
    cursor = r.body.nextPageCursor;
    if (!cursor) break;
    if (seenCursors.has(cursor)) { incomplete = true; break; } // cursor 重複：避免無限翻頁與重複計價
    seenCursors.add(cursor);
    if (pages >= 30) incomplete = true; // 超大帳號截斷須標 partial，不能當完整估價快取
  }
  const byAsset = new Map();
  for (const it of items) {
    if (!it || !Number.isSafeInteger(Number(it.assetId)) || Number(it.assetId) <= 0) continue;
    const cur = byAsset.get(it.assetId) || { assetId: it.assetId, name: it.name, rap: it.recentAveragePrice || 0, qty: 0, serials: [] };
    cur.qty++; if (it.serialNumber) cur.serials.push(it.serialNumber);
    byAsset.set(it.assetId, cur);
  }
  const list = [...byAsset.values()];
  const roli = await roliP;
  if (!roli && list.length) incomplete = true;
  for (const x of list) x.rolimons = roli ? roliInfo(roli.items[String(x.assetId)]) : null;
  return { blocked, incomplete, items: list };
}

// 與 api/inventory.js 相同計價分類（PRICED 類型、promo 辨識、第三方價鏈），
// 省略非計價分類與縮圖；details 高併發、每請求逾時。
const PRICED_TYPES = [2, 8, 11, 12, 17, 18, 19, 24, 27, 28, 29, 30, 31, 32, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 61, 64, 65, 66, 67, 68, 69, 70, 71, 72, 76, 77, 78, 79, 88, 89, 90];
const ACCESSORY_TYPES = new Set([8, 19, 41, 42, 43, 44, 45, 46, 47, 64, 65, 66, 68, 69, 70, 71, 72, 76, 77, 89, 90]);
const PROMO_TYPES = new Set([...ACCESSORY_TYPES, 2, 11, 12, 17, 18, 67, 79]); // 衣物/臉/頭部也有 toy code 禮品卡
const PROMO_RE = /toy|gift\s*card|redeem|promo|exclusive|event|limited\s*time|builder'?s club|premium|membership|reward|bonus|chaser|code\b/i;
function promoEstimate(typeId) {
  if ([8, 19].includes(typeId)) return 150;
  if (ACCESSORY_TYPES.has(typeId)) return 100;
  if ([2, 11, 12, 67].includes(typeId)) return 50;
  if ([17, 18, 79].includes(typeId)) return 100;
  return 0;
}
function assetDetailFast(id) {
  return cached('asset:' + id, 3600e3, async () => {
    const r = await jfOrNull(`https://economy.roblox.com/v2/assets/${id}/details`, {}, 5000);
    if (!r?.ok || !r.body) return null;
    const b = r.body;
    // 形狀必須與 lib/roblox.mjs assetDetail 完全相同：共用 'asset:' 快取鍵，
    // 先寫入者形狀不完整會讓另一邊缺欄位（created/sales/iconAssetId）。
    return {
      id: Number(id), name: b.Name, typeId: b.AssetTypeId,
      price: (b.PriceInRobux ?? null), forSale: !!b.IsForSale, limited: !!(b.IsLimited || b.IsLimitedUnique),
      creator: b.Creator ? { id: b.Creator.Id, name: b.Creator.Name, type: b.Creator.CreatorType } : null,
      created: b.Created, sales: b.Sales ?? null, iconAssetId: b.IconImageAssetId || null, description: b.Description || '',
    };
  });
}
async function fetchInventory(id, roliP) {
  const categories = await pool(PRICED_TYPES, 16, async (typeId) => {
    let assetIds = [], cursor = '', pages = 0, status = 'ok';
    const seenCursors = new Set();
    while (pages < 20) {
      const r = await jfOrNull(`https://inventory.roblox.com/v2/users/${id}/inventory/${typeId}?limit=100&sortOrder=Asc${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, {}, 6000);
      if (!r) { status = 'error'; break; }
      if (r.status === 403) { status = 'blocked'; break; }
      if (!r.ok || !Array.isArray(r.body?.data)) { status = 'error'; break; }
      assetIds.push(...r.body.data.map(x => x?.assetId)
        .filter(x => Number.isSafeInteger(Number(x)) && Number(x) > 0)); pages++;
      cursor = r.body.nextPageCursor;
      if (!cursor) break;
      if (seenCursors.has(cursor)) { status = 'error'; break; }
      seenCursors.add(cursor);
      if (pages >= 20) status = 'error'; // 截斷標 incomplete
    }
    return { typeId, status, assetIds };
  });
  const blocked = categories.some(c => c.status === 'blocked');
  const pricedIds = new Map();
  for (const c of categories) {
    if (!c || c.__error || !Array.isArray(c.assetIds)) continue;
    for (const aid of c.assetIds) if (!pricedIds.has(aid)) pricedIds.set(aid, c.typeId);
  }
  const ids = [...pricedIds.keys()];
  const [details, roli] = await Promise.all([pool(ids, 32, aid => assetDetailFast(aid)), roliP]);
  const prelim = ids.map((aid, i) => {
    const d = details[i] && !details[i].__error ? details[i] : null;
    const official = d?.creator?.name === 'Roblox';
    const promoText = PROMO_RE.test(`${d?.name || ''} ${d?.description || ''}`);
    const knownPromo = isKnownPromo(d?.name) || !!toycodePrice(d?.name);
    const promo = !!(official && PROMO_TYPES.has(pricedIds.get(aid)) &&
      (knownPromo || (!d?.forSale && (d?.price == null || (d?.price <= 1 && promoText)))));
    return { id: aid, d, official, promo };
  });
  const needMarket = prelim.filter(x => x.official && PROMO_TYPES.has(pricedIds.get(x.id)) && (x.promo || x.d?.limited || (!x.d?.forSale && (x.d?.price ?? 0) >= 500)));
  const resale = await pool(needMarket, 16, async x => {
    const info = roli ? roliInfo(roli.items[String(x.id)]) : null;
    if (info && (info.value || info.rap)) return { marketPrice: info.value || info.rap };
    const tc = toycodePrice(x.d?.name);
    if (tc && !tc.estimate) return { marketPrice: tc.marketPrice };
    const [rb, rr] = await Promise.all([
      cached('rbxinvest:' + x.id, 6 * 3600e3, async () => {
        const r = await jfOrNull(`https://rbxinvest.com/item/${x.id}.md`, {}, 2500, 0);
        if (!r?.ok || !r.text) return null;
        const num = k => { const m = r.text.match(new RegExp('^' + k + ':\\s*([0-9]+)', 'm')); return m ? Number(m[1]) : null; };
        const rap = num('rap'), lowest = num('lowest_resale_price');
        if (!rap && !lowest) return null;
        // 與 lib rbxInvestItem 同形狀（共用快取鍵，inventory 需要 asOf）
        const asOf = (r.text.match(/^data_as_of:\s*"?([^"\n]+)"?/m) || [])[1] || null;
        return { rap, lowest, asOf };
      }).catch(() => null),
      cached('resale:' + x.id, 3600e3, async () => {
        const r = await jfOrNull(`https://economy.roblox.com/v1/assets/${x.id}/resale-data`, {}, 2500, 0);
        // 與 lib resaleRap 同形狀（共用快取鍵）
        return r?.ok && r.body ? { rap: r.body.recentAveragePrice ?? null, originalPrice: r.body.originalPrice ?? null, stock: r.body.assetStock ?? null } : null;
      }).catch(() => null),
    ]);
    if (rb && (rb.lowest || rb.rap)) return { marketPrice: rb.lowest || rb.rap };
    if (rr?.rap) return { marketPrice: rr.rap };
    if (tc?.estimate) return { marketPrice: null, estimatePrice: tc.marketPrice };
    return { marketPrice: null };
  });
  const marketMap = new Map(needMarket.map((x, i) => [x.id, resale[i] && !resale[i].__error ? resale[i] : { marketPrice: null }]));
  const items = prelim.map(({ id: aid, d, official, promo }) => {
    const typeId = pricedIds.get(aid);
    const info = roli ? roliInfo(roli.items[String(aid)]) : null;
    let marketPrice = null, estimatePrice = null;
    if (d?.limited && info && (info.value || info.rap)) {
      marketPrice = info.value || info.rap;
    } else if (marketMap.has(aid)) {
      const m = marketMap.get(aid) || {};
      marketPrice = m.marketPrice ?? null;
      if (promo && !marketPrice) {
        estimatePrice = m.estimatePrice === 0 ? 0 : (promoEstimate(typeId) || m.estimatePrice || 0);
      }
    }
    return {
      id: aid, typeId, name: d?.name || null,
      price: d?.price ?? null, forSale: d?.forSale ?? null, limited: d?.limited ?? false,
      official, promo, marketPrice, estimatePrice,
    };
  });
  const incomplete = categories.some(c => !c || c.__error || c.status === 'error') || details.some(d => !d || d.__error);
  return { blocked, incomplete, items };
}

async function fetchBundles(id) {
  const results = await pool(BUNDLES, 24, async b => {
    const r = await jfOrNull(`https://inventory.roblox.com/v1/users/${id}/items/Bundle/${b.id}/is-owned`, {}, 4000, 0);
    const owned = !r ? 'error' : r.status === 403 ? 'blocked' : !r.ok ? 'error' : r.body === true;
    return { ...b, owned, market: BUNDLE_MARKET[b.id]?.market ?? null };
  });
  return { owned: results.filter(x => x.owned === true), incomplete: results.some(x => !x || x.__error || x.owned === 'error') };
}

// 固定 10 遊戲清單（標遊戲名供第三方價比對），與 username 解析平行啟動、快取 1 小時
const GP_GAMES = [
  { name: 'Blox Fruits', universeId: 994732206 }, { name: 'RIVALS', universeId: 6035872082 },
  { name: 'Blade Ball', universeId: 4777817887 }, { name: 'Pet Simulator 99', universeId: 3317771874 },
  { name: 'Murder Mystery 2', universeId: 66654135 }, { name: 'Adopt Me', universeId: 383310974 },
  { name: 'Brookhaven RP', universeId: 1686885941 }, { name: 'DOORS', universeId: 2440500124 },
  { name: 'Tower of Hell', universeId: 703124385 }, { name: 'Anime Defenders', universeId: 5836869368 },
];
const GP_PRICE_CAP = 10000;
function listPassesFast(game) {
  return cached('gp:' + game.universeId, 3600e3, async () => {
    let passes = [], token = '', partial = false;
    for (let page = 0; page < 5; page++) {
      const r = await jfOrNull(`https://apis.roblox.com/game-passes/v1/universes/${game.universeId}/game-passes?passView=Full&pageSize=100${token ? '&pageToken=' + encodeURIComponent(token) : ''}`, {}, 6000);
      if (!r?.ok || !Array.isArray(r.body?.gamePasses)) { partial = true; break; }
      passes.push(...r.body.gamePasses.filter(x => x && x.id != null));
      token = r.body.nextPageToken || '';
      if (!token) break;
    }
    // 與 api/gamepasses.js listPasses 同形狀（共用 'gp:' 快取鍵，
    // gamepasses 需要 isForSale/iconAssetId）；partial 只短快取。
    const out = passes.map(p => ({ id: p.id, name: p.displayName || p.name, price: p.price ?? null, isForSale: !!p.isForSale, iconAssetId: p.displayIconImageAssetId || null }));
    if (partial) out.__partial = true;
    return out;
  }, { shortenIf: v => !!v?.__partial });
}
async function fetchGamepasses(id, listsP) {
  const discoverP = (async () => {
    const out = []; let start = null, blocked = false, incomplete = false;
    for (let page = 0; page < 25; page++) {
      const r = await jfOrNull(`https://apis.roblox.com/game-passes/v1/users/${id}/game-passes?count=100${start ? '&exclusiveStartId=' + encodeURIComponent(start) : ''}`, {}, 6000);
      if (!r) { incomplete = true; break; }
      if (r.status === 403) { blocked = true; break; }
      if (!r.ok || !Array.isArray(r.body?.gamePasses)) { incomplete = true; break; }
      const gps = r.body.gamePasses;
      if (!gps.length) break;
      out.push(...gps);
      const nextStart = gps[gps.length - 1]?.gamePassId;
      if (gps.length < 100) break;
      if (nextStart == null || nextStart === start) { incomplete = true; break; }
      start = nextStart;
      if (page === 24) incomplete = true; // 截斷標 partial
    }
    return { passes: out, blocked, incomplete };
  })();
  const [discovered, perGameLists] = await Promise.all([discoverP, listsP]);
  const known = new Map();
  for (const g of perGameLists) for (const p of g.passes || []) known.set(p.id, { game: g.game, ...p });
  const seen = new Set();
  const ownedAll = [];
  for (const g of discovered.passes) {
    if (!g || g.gamePassId == null || seen.has(g.gamePassId)) continue;
    seen.add(g.gamePassId);
    const k = known.get(g.gamePassId);
    const price = g.price ?? k?.price ?? null;
    const selfCreated = g.creator?.creatorType === 'User' && Number(g.creator?.creatorId) === id;
    const tp = selfCreated ? null : gamepassThirdParty(k?.game || g.creator?.name || '', g.name, price == null ? null : Math.min(price, GP_PRICE_CAP));
    ownedAll.push({
      id: g.gamePassId, name: g.name, game: k?.game || null, price,
      thirdPartyR: tp ? Math.round(tp.robuxEq * GP_ACCOUNT_RESALE_RATE) : null,
      priceBasis: price == null ? null : Math.min(price, GP_PRICE_CAP),
      excluded: selfCreated ? '自己建立的通行證（捐贈型，不計價）' : null,
    });
  }
  return { ownedAll, blocked: discovered.blocked, incomplete: discovered.blocked || discovered.incomplete };
}

// v4.0：topCollectibles / notableGamepasses 官方縮圖（best effort，逾時或失敗留 null）
async function enrichHighlightThumbs(highlights, budgetMs = 3500) {
  const timeoutMs = Math.min(3500, budgetMs);
  if (timeoutMs <= 0) return; // 已逾整筆預算，不再為縮圖拖延回應
  const jobs = [];
  const collIds = (highlights.topCollectibles || []).map(x => x.assetId).filter(Boolean);
  if (collIds.length) jobs.push((async () => {
    const r = await jfOrNull(`https://thumbnails.roblox.com/v1/assets?assetIds=${collIds.join(',')}&size=150x150&format=Png&isCircular=false`, {}, timeoutMs, 0);
    const map = new Map((r?.body?.data || []).filter(d => d.state === 'Completed' && d.imageUrl).map(d => [Number(d.targetId), d.imageUrl]));
    for (const x of highlights.topCollectibles) x.thumb = map.get(Number(x.assetId)) || null;
  })());
  const gpIds = (highlights.notableGamepasses || []).map(x => x.id).filter(Boolean);
  if (gpIds.length) jobs.push((async () => {
    const r = await jfOrNull(`https://thumbnails.roblox.com/v1/game-passes?gamePassIds=${gpIds.join(',')}&size=150x150&format=Png`, {}, timeoutMs, 0);
    const map = new Map((r?.body?.data || []).filter(d => d.state === 'Completed' && d.imageUrl).map(d => [Number(d.targetId), d.imageUrl]));
    for (const x of highlights.notableGamepasses) x.thumb = map.get(Number(x.id)) || null;
  })());
  await Promise.all(jobs);
}

async function estimateUncached(username) {
  const started = Date.now();
  const remaining = () => DEADLINE_MS - (Date.now() - started);
  // 不需 userId 的查詢先平行啟動（Rolimons 大檔、Game Pass 固定清單）
  const roliP = rolimons().catch(() => null);
  const gpListsP = pool(GP_GAMES, 5, async game => ({ game: game.name, passes: await listPassesFast(game).catch(() => []) }));
  const resolveR = await jfOrNull('https://users.roblox.com/v1/usernames/users', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
  }, 6000);
  if (!resolveR?.ok) {
    return { ok: false, username, estimateTwd: null, reason: 'fetch_failed', message: '暫時查不到這個帳號的資料，請稍後再試一次。', estimatedAt: new Date().toISOString() };
  }
  const baseUser = resolveR.body?.data?.[0] || null;
  if (!baseUser) {
    return { ok: false, username, estimateTwd: null, reason: 'not_found', message: '找不到這個帳號，請確認名稱拼字是否正確。', estimatedAt: new Date().toISOString() };
  }
  const id = baseUser.id;
  const missing = [];
  // 全部區塊平行；各區塊截止時間 = 整筆剩餘預算（profile 較短）
  const [profile, collectibles, inventory, bundles, gamepasses] = await Promise.all([
    withDeadline(fetchProfileBits(id, baseUser), remaining(),
      { user: { id, name: baseUser.name, displayName: baseUser.displayName, created: baseUser.created, isBanned: !!baseUser.isBanned }, previousNames: [], counts: {}, groups: [], canViewInventory: null },
      missing, 'profile'),
    withDeadline(fetchCollectibles(id, roliP), remaining(), { items: [], blocked: true }, missing, 'collectibles'),
    withDeadline(fetchInventory(id, roliP), remaining(), { items: [], blocked: true }, missing, 'inventory'),
    withDeadline(fetchBundles(id), remaining(), { owned: [] }, missing, 'bundles'),
    withDeadline(fetchGamepasses(id, gpListsP), remaining(), { ownedAll: [] }, missing, 'gamepasses'),
  ]);
  if (!profile.user.created || !Number.isFinite(new Date(profile.user.created).getTime())) {
    // 帳齡是計價基礎；profile 區塊失敗且無建立日期時誠實回失敗（不快取，前端重試）
    return { ok: false, username, estimateTwd: null, reason: 'fetch_failed', message: '暫時查不到這個帳號的資料，請稍後再試一次。', estimatedAt: new Date().toISOString() };
  }
  const data = { profile, collectibles, inventory, bundles, gamepasses };
  const inventoryPublic = profile.canViewInventory === false || collectibles.blocked || inventory.blocked ? false : (profile.canViewInventory == null ? null : true);
  if (profile.incomplete) missing.push('profile');
  if (collectibles.incomplete) missing.push('collectibles');
  if (inventory.incomplete) missing.push('inventory');
  if (bundles.incomplete) missing.push('bundles');
  if (gamepasses.incomplete) missing.push('gamepasses');
  const partial = missing.length > 0;
  const detail = computeDetail(data);
  // v4.0 亮點官方圖（抓不到留 null，不影響估價）：收藏品 asset 圖 + Game Pass 圖
  await enrichHighlightThumbs(detail.highlights, remaining()).catch(() => {});
  return {
    ok: true,
    username: profile.user.name,
    userId: id,
    estimateTwd: detail.totalNT,
    inventoryPublic,
    account: {
      displayName: profile.user.displayName || profile.user.name,
      avatar: profile.avatar || null,
      avatarFull: profile.avatarFull || null,
      created: profile.user.created,
      followers: profile.counts?.followers ?? null,
      friends: profile.counts?.friends ?? null,
      hasVerifiedBadge: !!profile.user.hasVerifiedBadge,
      previousNameCount: (profile.previousNames || []).length,
    },
    breakdown: detail.breakdown,
    highlights: detail.highlights,
    riskPct: detail.riskPct,
    ...(partial ? { partial: true, missing: [...new Set(missing)] } : {}),
    estimatedAt: new Date().toISOString(),
  };
}

// 實時估價。成功完整快取 8 分鐘、partial 45 秒、失敗絕不快取。永遠 resolve。
export function estimateAccount(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(key)) {
    return Promise.resolve({ ok: false, username, estimateTwd: null, reason: 'bad_username', message: '帳號名稱格式不正確，請確認後再試。', estimatedAt: new Date().toISOString() });
  }
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < hit.ttl) {
    cache.delete(key); cache.set(key, hit); // LRU touch
    return hit.promise;
  }
  const promise = estimateUncached(key)
    .catch(() => ({ ok: false, username: key, estimateTwd: null, reason: 'fetch_failed', message: '暫時查不到這個帳號的資料，請稍後再試一次。', estimatedAt: new Date().toISOString() }));
  const entry = { t: Date.now(), ttl: CACHE_TTL_MS, promise };
  cache.set(key, entry);
  while (cache.size > 500) cache.delete(cache.keys().next().value);
  promise.then(r => {
    if (!r.ok) { if (cache.get(key) === entry) cache.delete(key); } // 失敗不快取，下次重算
    else if (r.partial) entry.ttl = PARTIAL_TTL_MS;
  });
  return promise;
}

// 多筆平行估價（併發 3，避免打爆 Roblox API）。回傳 { lowerName: result }
export async function estimateAccounts(usernames) {
  const seenLower = new Set();
  const uniq = (usernames || []).map(s => String(s || '').trim()).filter(s => {
    const k = s.toLowerCase();
    if (!s || seenLower.has(k)) return false;
    seenLower.add(k); return true;
  }).slice(0, 12);
  const results = await pool(uniq, 4, name => estimateAccount(name));
  const out = {};
  uniq.forEach((name, i) => {
    const r = results[i];
    out[name.toLowerCase()] = (r && !r.__error) ? r
      : { ok: false, username: name, estimateTwd: null, reason: 'fetch_failed', message: '暫時查不到這個帳號的資料，請稍後再試一次。', estimatedAt: new Date().toISOString() };
  });
  return out;
}
