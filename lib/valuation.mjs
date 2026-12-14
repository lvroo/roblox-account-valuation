// v3.2 伺服器端實時估價：市集「本站估價」一律由系統即時計算，
// 不接受賣家手填、也不顯示刊登當下存的舊值。
// 計算規則與前端 public/app.js 的 compute() 完全相同（預設參數、
// 無補填、信箱未知不調整），資料來自既有 api handlers（profile /
// collectibles / inventory / bundles / gamepasses），不新增 api 檔案。
// 結果短快取 8 分鐘（視為實時，顯示估價時間），同帳號同時查詢去重。
import profileHandler from '../api/profile.js';
import collectiblesHandler from '../api/collectibles.js';
import inventoryHandler from '../api/inventory.js';
import bundlesHandler from '../api/bundles.js';
import gamepassesHandler from '../api/gamepasses.js';
import { pool } from './roblox.mjs';

const P = { rate: 0.30, collectibleRate: 0.85, officialRate: 0.9, offSalePremium: 0.35, ugcRate: 0.1, ugcCap: 4000, bundleMarketRate: 0.85, bundleEstimateRate: 0.3, gamepassRate: 0.3 };
const CACHE_TTL_MS = 8 * 60 * 1000;
const TIMEOUT_MS = 25000;
const cache = new Map(); // usernameLower -> { t, promise }

// 以 mock req/res 直接呼叫既有 handler，取得與前端相同的 JSON。
// x-forwarded-for 用一次性值，避免內部查詢互相觸發 handler 的限流
// （對外端點本身已有自己的限流）。
function callHandler(handler, query) {
  return new Promise((resolve) => {
    const req = {
      query,
      headers: { 'x-forwarded-for': 'internal-valuation-' + Date.now() + '-' + Math.random().toString(36).slice(2) },
    };
    const res = {
      statusCode: 200,
      setHeader() {},
      end(body) {
        let json = null;
        try { json = JSON.parse(body); } catch {}
        resolve({ status: res.statusCode, json });
      },
    };
    Promise.resolve(handler(req, res)).catch(e => resolve({ status: 502, json: { error: String(e.message || e) } }));
  });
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
  const y = created.getFullYear() + (created - new Date(created.getFullYear(), 0, 1)) / 31557600000;
  const y0 = Math.floor(y), y1 = y0 + 1;
  const v0 = AGE_TABLE[Math.max(2006, Math.min(2026, y0))] ?? 0;
  const v1 = AGE_TABLE[Math.max(2006, Math.min(2026, y1))] ?? 0;
  return Math.round(v0 + (v1 - v0) * (y - y0));
}
// data: { profile, collectibles, inventory, bundles, gamepasses }（handler JSON）
// 回傳合理市場價 NT$（無補填、信箱未知），規則同前端 compute()。
export function computeMarketNT(data) {
  const prof = data.profile, u = prof.user;
  const nameR = nameValueR(u.name, (prof.previousNames || []).length);
  const ageR = ageValueR(new Date(u.created));
  const followers = prof.counts?.followers || 0;
  const socialR = Math.round(Math.min(3000, Math.max(0, (Math.log10(followers + 1) - 3)) * 300)
    + Math.min(2000, (prof.groups || []).filter(g => g.owned).reduce((s, g) => s + Math.log10((g.memberCount || 0) + 1) * 100, 0))
    + Math.min(200, prof.counts?.friends || 0));
  const coll = (data.collectibles?.items || []).map(x => {
    const basis = x.rolimons?.value || x.rap || 0;
    const serialBonus = x.serials?.some(s => s > 0 && s <= 100) ? 1.05 : 1;
    return { ...x, contribR: basis * x.qty * P.collectibleRate * serialBonus };
  });
  const collR = coll.reduce((s, x) => s + x.contribR, 0);
  const bundles = (data.bundles?.owned || []).map(b => ({
    ...b, contribR: b.market ? b.market * P.bundleMarketRate : b.price * P.bundleEstimateRate,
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
    .reduce((s, x) => s + (x.marketPrice > 0 ? x.marketPrice * P.collectibleRate
      : (x.promo && x.estimatePrice > 0) ? x.estimatePrice * P.collectibleRate
      : x.price * P.officialRate * (x.forSale ? 1 : 1 + P.offSalePremium)), 0);
  const ugcRaw = invItems.filter(x => x.status === 'counted' && !x.official && x.price > 0).sort((a, b) => b.price - a.price);
  let ugcR = 0;
  ugcRaw.forEach((x, i) => { ugcR += Math.min(x.price * P.ugcRate / Math.sqrt(i + 1), Math.max(0, P.ugcCap - ugcR)); });
  const gpList = data.gamepasses?.ownedAll || (data.gamepasses?.games || []).flatMap(g => (g.owned || []).map(x => ({ ...x, game: g.game })));
  let gpR = 0;
  for (const pass of gpList) {
    if (pass.excluded || pass.price == null) continue;
    const basisR = pass.priceBasis ?? pass.price ?? 0;
    const coef = pass.thirdPartyR > 0 ? pass.thirdPartyR / ((pass.priceBasis ?? pass.price ?? 1) * P.gamepassRate) : 1;
    gpR += basisR * P.gamepassRate * coef;
  }
  const totalR = collR + officialR + ugcR + bundleR + gpR + nameR + ageR + socialR;
  const risks = [];
  if (u.isBanned) risks.push(-90);
  if (prof.canViewInventory === false) risks.push(-10);
  if ((prof.previousNames || []).length > 5) risks.push(-5);
  const projVal = coll.filter(x => x.rolimons?.projected).reduce((s, x) => s + x.contribR, 0);
  if (collR > 0 && projVal / collR > 0.3) risks.push(-5);
  const riskPct = Math.max(-95, risks.reduce((s, r) => s + r, 0));
  return Math.max(0, Math.round(totalR * P.rate * (1 + riskPct / 100)));
}

async function estimateUncached(username) {
  const profR = await callHandler(profileHandler, { username });
  if (profR.status === 404) return { ok: false, username, estimateTwd: null, reason: 'not_found', estimatedAt: new Date().toISOString() };
  if (profR.status !== 200 || !profR.json?.user) {
    return { ok: false, username, estimateTwd: null, reason: 'fetch_failed', estimatedAt: new Date().toISOString() };
  }
  const profile = profR.json, id = profile.user.id;
  const [collR, invR, bunR, gpR] = await Promise.all([
    callHandler(collectiblesHandler, { userId: String(id) }),
    callHandler(inventoryHandler, { userId: String(id) }),
    callHandler(bundlesHandler, { userId: String(id) }),
    callHandler(gamepassesHandler, { userId: String(id) }),
  ]);
  const data = {
    profile,
    collectibles: collR.status === 200 ? collR.json : { items: [], blocked: true },
    inventory: invR.status === 200 ? invR.json : { items: [], blocked: true },
    bundles: bunR.status === 200 ? bunR.json : { owned: [] },
    gamepasses: gpR.status === 200 ? gpR.json : { ownedAll: [] },
  };
  const inventoryPublic = profile.canViewInventory !== false && !data.collectibles.blocked && !data.inventory.blocked;
  return {
    ok: true,
    username: profile.user.name,
    userId: id,
    estimateTwd: computeMarketNT(data),
    inventoryPublic,
    estimatedAt: new Date().toISOString(),
  };
}

// 實時估價（8 分鐘短快取）。永遠 resolve，不 throw。
export function estimateAccount(username) {
  const key = String(username || '').trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(key)) {
    return Promise.resolve({ ok: false, username, estimateTwd: null, reason: 'bad_username', estimatedAt: new Date().toISOString() });
  }
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < CACHE_TTL_MS) return hit.promise;
  const promise = Promise.race([
    estimateUncached(key),
    new Promise(resolve => setTimeout(() => resolve({
      ok: false, username: key, estimateTwd: null, reason: 'timeout', estimatedAt: new Date().toISOString(),
    }), TIMEOUT_MS)),
  ]).catch(() => ({ ok: false, username: key, estimateTwd: null, reason: 'fetch_failed', estimatedAt: new Date().toISOString() }));
  cache.set(key, { t: Date.now(), promise });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  // 失敗結果只快取 1 分鐘，避免暫時失敗被記太久
  promise.then(r => { if (!r.ok) { const e = cache.get(key); if (e) e.t = Date.now() - CACHE_TTL_MS + 60000; } });
  return promise;
}

// 多筆平行估價（併發 3，避免打爆 Roblox API / 逾時）。回傳 { lowerName: result }
export async function estimateAccounts(usernames) {
  const uniq = [...new Set((usernames || []).map(s => String(s || '').trim()).filter(Boolean))].slice(0, 24);
  const results = await pool(uniq, 3, name => estimateAccount(name));
  const out = {};
  uniq.forEach((name, i) => {
    const r = results[i];
    out[name.toLowerCase()] = (r && !r.__error) ? r
      : { ok: false, username: name, estimateTwd: null, reason: 'fetch_failed', estimatedAt: new Date().toISOString() };
  });
  return out;
}
