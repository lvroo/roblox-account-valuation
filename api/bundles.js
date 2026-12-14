import { send, rateLimited, isOwned, bundleThumbs, pool, cached } from '../lib/roblox.mjs';
import { BUNDLES, BUNDLE_MARKET } from '../lib/bundles-data.mjs';
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
  if (rateLimited(req)) return send(res, 429, { error: '查詢太頻繁' });
  const userId = Number(req.query?.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return send(res, 400, { error: '缺少 userId' });
  try {
    // 同帳號 60 秒重查用快取；blocked/error 只快取 10 秒，同時查詢去重。
    const obj = await cached('bundles:' + userId, 60000, () => buildBundles(userId), {
      shortTtlMs: 10000,
      shortenIf: o => o.blocked > 0 || o.errors > 0,
    });
    send(res, 200, obj);
  } catch (e) { console.error('[bundles.js]', String(e?.message || e).slice(0, 200)); send(res, 502, { error: '暫時查不到資料，請稍後再試一次。', retryable: true }); }
}
async function buildBundles(userId) {
  {
    // 266 個禮包逐一查持有：併發 24、單請求逾時 4 秒＋重試 1 次
    // （原 16 併發、6 秒逾時重試 2 次，最壞情況整筆拖很久）。
    const results = await pool(BUNDLES, 24, async b => ({ ...b, owned: await isOwned(userId, 'Bundle', b.id, { timeoutMs: 4000, retries: 1 }).catch(() => 'error'), market: BUNDLE_MARKET[b.id]?.market ?? null, marketSource: BUNDLE_MARKET[b.id]?.source ?? null }));
    const owned = results.filter(x => x?.owned === true);
    const thumbs = await bundleThumbs(owned.map(x => x.id));
    owned.forEach(x => { x.thumb = thumbs[x.id] || null; x.thumbSource = x.thumb ? '官方' : null; });
    return { checked: BUNDLES.length, owned, blocked: results.filter(x => x?.owned === 'blocked').length, errors: results.filter(x => !x || x.__error || x.owned === 'error').length };
  }
}
