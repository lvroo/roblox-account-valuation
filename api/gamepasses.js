import { jfetch, send, rateLimited, isOwned, assetThumbs, pool, cached } from '../lib/roblox.mjs';
// universeIds verified 2026-12-13 via apis.roblox.com/universes place lookup + games API name check
const GAMES = [
  { name: 'Blox Fruits', universeId: 994732206 }, { name: 'RIVALS', universeId: 6035872082 },
  { name: 'Blade Ball', universeId: 4777817887 }, { name: 'Pet Simulator 99', universeId: 3317771874 },
  { name: 'Murder Mystery 2', universeId: 66654135 }, { name: 'Adopt Me', universeId: 383310974 },
  { name: 'Brookhaven RP', universeId: 1686885941 }, { name: 'DOORS', universeId: 2440500124 },
  { name: 'Tower of Hell', universeId: 703124385 }, { name: 'Anime Defenders', universeId: 5836869368 },
];
async function listPasses(game) {
  return cached('gp:' + game.universeId, 3600e3, async () => {
    let passes = [], token = '';
    for (let page = 0; page < 5; page++) {
      const r = await jfetch(`https://apis.roblox.com/game-passes/v1/universes/${game.universeId}/game-passes?passView=Full&pageSize=100${token ? '&pageToken=' + encodeURIComponent(token) : ''}`);
      if (!r.ok) break;
      passes.push(...(r.body.gamePasses || []));
      token = r.body.nextPageToken; if (!token) break;
    }
    return passes.filter(p => p.isForSale && p.price != null).map(p => ({ id: p.id, name: p.displayName || p.name, price: p.price, iconAssetId: p.displayIconImageAssetId || null }));
  });
}
export default async function handler(req, res) {
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query.userId);
  if (!userId) return send(res, 400, { error: '缺少 userId' });
  try {
    const perGame = await pool(GAMES, 5, async game => {
      const passes = await listPasses(game);
      const checked = await pool(passes, 14, async p => ({ ...p, game: game.name, owned: await isOwned(userId, 'GamePass', p.id) }));
      return { game: game.name, universeId: game.universeId, checked: passes.length, owned: checked.filter(x => x.owned === true), blocked: checked.filter(x => x.owned === 'blocked').length };
    });
    const ownedAll = perGame.flatMap(g => g.owned);
    const thumbs = await assetThumbs(ownedAll.map(x => x.iconAssetId).filter(Boolean));
    ownedAll.forEach(x => { x.thumb = x.iconAssetId ? (thumbs[x.iconAssetId] || null) : null; x.thumbSource = x.thumb ? '官方' : null; });
    send(res, 200, { games: perGame, totalChecked: perGame.reduce((s, g) => s + g.checked, 0), totalOwned: ownedAll.length });
  } catch (e) { send(res, 502, { error: e.message }); }
}
