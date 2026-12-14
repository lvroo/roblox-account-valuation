import { send, rateLimited, isOwned, bundleThumbs, pool } from '../lib/roblox.mjs';
import { BUNDLES, BUNDLE_MARKET } from '../lib/bundles-data.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
    const results = await pool(BUNDLES, 16, async b => ({ ...b, owned: await isOwned(userId, 'Bundle', b.id), market: BUNDLE_MARKET[b.id]?.market ?? null, marketSource: BUNDLE_MARKET[b.id]?.source ?? null }));
    const owned = results.filter(x => x.owned === true);
    const thumbs = await bundleThumbs(owned.map(x => x.id));
    owned.forEach(x => { x.thumb = thumbs[x.id] || null; x.thumbSource = x.thumb ? '官方' : null; });
    send(res, 200, { checked: BUNDLES.length, owned, blocked: results.filter(x => x.owned === 'blocked').length, errors: results.filter(x => !x || x.__error || x.owned === 'error').length });
  } catch (e) { console.error('[bundles.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
