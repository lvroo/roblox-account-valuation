// 第三方市場價格資料庫（2026-12-14 大量查證整理）
// 原則：有第三方市場價的用第三方價計入並標來源；查不到誠實標推估，不編數字。
// 掛單價普遍高於成交價，明細會註明「掛單價」。
export const THIRDPARTY_CHECKED_AT = '2026-12-14';
// 美金換算 R$：本站匯率 NT$0.30/R$、約 US$1≈105 R$（與帳齡表一致）
export const USD_TO_ROBUX = 105;

// Toy code 飾品第三方市場價（Adurite 專門市場最低掛單，2026-12-14 查核；
// GGWTB/eBay 交叉核對。Adurite 926 件 listing，本表收錄查證到的代表品項，
// 以名稱對應官方飾品；Deadly Dark Dominus 僅單一賣家掛單 US$25,726，
// 可信度低，不收錄計價。）
export const TOYCODE_PRICES_USD = {
  'lady of the federation necklace': { usd: 111, source: 'Adurite 最低掛單（GGWTB $149）' },
  'golden horns of pwnage': { usd: 111, source: 'Adurite 最低掛單' },
  'rainbow barf face': { usd: 163, source: 'Adurite 最低掛單' },
  'feathered felt fedora': { usd: 32, source: 'Adurite 最低掛單' },
  'pizza face': { usd: 35, source: 'Adurite 最低掛單' },
  'white sword cane': { usd: 45, source: 'Adurite 最低掛單' },
  'navy queen of the night': { usd: 513, source: 'Adurite 最低掛單' },
  'golden bowler': { usd: 661, source: 'Adurite 最低掛單' },
  'developer longsword': { usd: 881, source: 'Adurite 最低掛單' },
  'bobux cloud': { usd: 881, source: 'Adurite 最低掛單' },
  'the fire skull of evermoor': { usd: 1098, source: 'Adurite 最低掛單' },
  'redvalk': { usd: 2416, source: 'Adurite 最低掛單（Etsy $4,249 灌水不採）' },
  "death's grin": { usd: 190, source: 'eBay 掛單' },
  'biteymcface': { usd: 203, source: 'eBay 掛單' },
  'golden cursed flames': { usd: 139, source: 'GGWTB 掛單' },
  'raven hunter hood': { usd: 6, source: 'eBay 掛單' },
  'famous at 18': { usd: 166, source: 'Adurite 最低掛單' },
  'frozen hair for cold people': { usd: 199, source: 'Adurite 最低掛單' },
  'official shrek backpack': { usd: 221, source: 'Adurite 最低掛單' },
  'jackpot r bag': { usd: 309, source: 'Adurite 最低掛單' },
  'mm2 shark seeker': { usd: 41, source: 'Adurite 最低掛單' },
  'swordburst solstice': { usd: 51, source: 'Adurite 最低掛單' },
  // v2.0 五大交易平台查證（2026-12-14，刊登價）
  'pretty pastel bee wings': { usd: 12, source: 'Eldorado.gg 刊登' },
  'dominus palliolum': { usd: 52.57, source: 'Eldorado.gg 刊登（Black 版 $120.16）' },
  'mm2 dartbringer': { usd: 200, source: 'Eldorado.gg toy code 刊登' },
  'strawberry prince shoulder plushies': { usd: 17.14, source: 'G2G toy code 刊登' },
  'top hat of gift cards past': { usd: 6.62, source: 'G2G toy code 刊登' },
  'blurple 8-bit wings': { usd: 1.50, source: 'G2G toy code 刊登' },
  'hungry orca hat': { usd: 5, source: 'PlayerAuctions code 刊登（$5 為平台最低刊登門檻，僅供參考）' },
  'evil clown mask': { usd: 7.99, source: 'PlayerAuctions code 刊登 $7.00-8.99 中位' },
  'mardi gras steampunk mask': { usd: 7.99, source: 'PlayerAuctions code 刊登' },
  'flaming hot chip head': { usd: 15, source: 'PlayerAuctions DLC code 刊登' },
};

// Game Pass 第三方價格：代送/禮物市場（買新通行證送到帳號）多來源查證。
// Blox Fruits 六件有多來源美金價，取中位數；來源：RB Blox、Stashly、
// PetMart、Itemku（2026-12-14 查核，掛單價）。
export const GAMEPASS_THIRDPARTY = {
  'Blox Fruits': {
    'fruit notifier': { usd: 18.90, sources: 'RB Blox $24.03／Stashly $25.82／PetMart $18.90／Itemku $16.97／G2G $12.00，中位數' },
    'dark blade': { usd: 8.40, sources: 'Eldorado.gg 中位 $8.25（131 筆）／G2G $5.99／PlayerAuctions $17.64／RB Blox $10.68／Stashly $11.48／PetMart $8.40／Itemku $7.54，中位數' },
    '2x money': { usd: 3.22, sources: 'Eldorado.gg 中位 $3.29（105 筆）／G2G $2.28／RB Blox $4.01／Stashly $4.30／PetMart $3.15／Itemku $2.83，中位數' },
    '2x mastery': { usd: 3.15, sources: 'G2G $2.28／RB Blox $4.01／Stashly $4.30／PetMart $3.15／Itemku $2.83，中位數' },
    'fast boats': { usd: 2.45, sources: 'G2G $1.77／RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x boss drops': { usd: 2.45, sources: 'G2G $1.77／RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x drop chance': { usd: 2.45, sources: 'RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x boss drop chance': { usd: 2.45, sources: 'RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '+1 fruit storage': { usd: 2.80, sources: 'PetMart $2.60-2.80／BloxTop $2.98／RB Blox $3.56，中位數' },
  },
  'RIVALS': {
    'starter': { usd: 0.44, sources: 'RB Blox 掛單' },
    'rpg': { usd: 1.10, sources: 'RB Blox 掛單' },
    'medkit': { usd: 2.22, sources: 'RB Blox 掛單' },
    'exogun': { usd: 4.29, sources: 'G2G $2.80／RB Blox $5.78，中位數' },
    'classic': { usd: 10.23, sources: 'RB Blox 掛單' },
    'energy': { usd: 8.54, sources: 'Eldorado.gg 中位 $8.54（67 筆）／PlayerAuctions $8.06／RB Blox $11.56，中位數' },
    'standard weapons': { usd: 6.65, sources: 'G2G $4.40／RB Blox $8.89，中位數' },
    'heavy duty': { usd: 12.60, sources: 'G2G $8.30／RB Blox $16.90，中位數' },
  },
  'Blade Ball': {
    'vip': { usd: 1.97, sources: 'RB Blox $2.14／Silv Market $1.80，中位數' },
    'double coins': { usd: 1.75, sources: 'RB Blox $2.14／Silv Market $1.35，中位數' },
    'instant spin': { usd: 1.04, sources: 'RB Blox $1.07／Silv Market $1.00，中位數' },
    'trading sign': { usd: 1.00, sources: 'RB Blox 掛單' },
  },
};
// 通用第三方代送行情：約 US$7-9 / 1,000 R$（Carousell S$7/1k、PetMart
// $7/1k、RB Blox $8.9/1k、Itemku $6.3/1k、Eldorado Robux $4.10/1k 為
// Robux 本身非通行證）。取共識中位 US$7.5/1,000 R$ 作為第三方取代成本，
// 再以帳號轉售折扣計入（通行證綁帳號、不能單獨轉售）。
export const GP_GIFT_USD_PER_1000 = 7.5;
export const GP_ACCOUNT_RESALE_RATE = 0.45; // 帳號轉售實現率（第三方研究：代送取代成本為上限、全球帳號刊登殘值含盜號污染為下限，取乾淨帳號中間值，推估標示）

// v2.0 五大第三方交易平台查證（2026-12-14，皆刊登價非成交價）
// 取得方式：Eldorado.gg 前端公開 JSON（未文件化，低頻快照建庫，不即時打）；
// G2G 分類頁伺服器渲染刊登（robots 允許 /categories，低頻快照）；
// PlayerAuctions 搜尋索引快照（網站 Cloudflare 403、官方 API 需賣家 key）；
// U7BUY 分類 JSON-LD 區間＋部落格價格表＋賣家頁快照（Cloudflare 403）；
// ZeusX 刊登頁 JSON-LD 快照（Cloudflare 擋直接抓取、robots 禁 /api/）。
// 過濾：中位數/IQR 截尾、去重、排除 $0.05 量販與隨機老帳、抽獎型、占位價。
export const MARKETPLACE_SOURCES = [
  { site: 'Eldorado.gg', method: '前端公開 JSON 低頻快照', scale: 'Blox 帳號 4,474 筆／Adopt Me 4,229／MM2 2,696／RIVALS 1,496／toy code 1,424／Robux 210 筆刊登樣本', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'PlayerAuctions', method: '搜尋索引快照（即時需賣家 API key）', scale: 'MM2 分類 885 筆＋具名刊登約 30 筆', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'G2G', method: '分類頁刊登快照', scale: 'Roblox 道具 95,251 筆／帳號 16,537／禮品卡 225 筆刊登', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'U7BUY', method: '分類價格區間＋部落格價格表＋賣家快照', scale: '12 個分類區間＋約 15 筆個別刊登/價格表', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'ZeusX', method: '刊登頁 JSON-LD 快照', scale: '帳號 20 筆＋Robux/禮品卡 8 筆具名刊登', checkedAt: THIRDPARTY_CHECKED_AT },
];
// Robux 行情（US$/1,000 R$，刊登價）：Eldorado 中位 5.45（210 筆，4.20-7.05）、
// G2G 禮品卡約 8.45-9.00、ZeusX 代儲約 6.97、U7BUY 宣稱 1,000 R$ 通常低於 $9、
// PlayerAuctions 舊刊登包稅約 9。官方網頁價 9.99 為上限。
export const ROBUX_MARKET_USD_PER_1000 = { eldoradoMedian: 5.45, g2gGiftCard: '8.45-9.00', zeusxTopUp: 6.97, official: 9.99, checkedAt: THIRDPARTY_CHECKED_AT };
// 帳號市場樣本（刊登價，賣家自述未驗證）：G2G 2010/2011 空帳 $11.20、2010 搜尋中位 $9.45；
// Eldorado 2012 老帳樣本中位 $12、2013 中位 $20（含疊滿帳，偏高）；ZeusX 2011 含資產 $67、
// 2009 含資產 $58；Headless 帳號 Eldorado 中位約 $450、Korblox 約 $169（樣本中位）。
export const ACCOUNT_MARKET_SAMPLES = 'G2G 2010/2011 空帳 US$11.20・Eldorado 2012 老帳中位 US$12・ZeusX 2009/2011 含資產帳 US$58-67（2026-12-14 刊登價）';

export function toycodePrice(name) {
  if (!name) return null;
  const hit = TOYCODE_PRICES_USD[String(name).trim().toLowerCase()];
  if (!hit) return null;
  return { marketPrice: Math.round(hit.usd * USD_TO_ROBUX), usd: hit.usd, source: `第三方市場價（${hit.source}，US$${hit.usd}×${USD_TO_ROBUX} R$，${THIRDPARTY_CHECKED_AT} 查核，掛單價）` };
}
export function gamepassThirdParty(game, name, officialPrice) {
  const g = GAMEPASS_THIRDPARTY[game];
  const hit = g && name ? g[String(name).trim().toLowerCase()] : null;
  if (hit) {
    return { usd: hit.usd, robuxEq: Math.round(hit.usd * USD_TO_ROBUX), source: `第三方市場價（${hit.sources}，${THIRDPARTY_CHECKED_AT} 查核，掛單價）`, exact: true };
  }
  if (officialPrice > 0) {
    const usd = officialPrice / 1000 * GP_GIFT_USD_PER_1000;
    return { usd, robuxEq: Math.round(usd * USD_TO_ROBUX), source: `第三方代送行情推估（US$${GP_GIFT_USD_PER_1000}/1,000 R$ 共識，Carousell／PetMart／RB Blox／Itemku，${THIRDPARTY_CHECKED_AT} 查核）`, exact: false };
  }
  return null;
}
