// GET /api/admin-records — password-protected search records for the admin page.
// Auth: x-admin-password header checked against ADMIN_PASSWORD (timing-safe).
// ?action=status is public and only reports whether setup is complete.
import { sendJson, ipHash, rateHit, passwordOk, supabase, supabaseConfigured, adminConfigured } from './_records.js';

function csvCell(v) {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function taipeiTodayStartUtc() {
  // Start of today in Asia/Taipei (UTC+8, no DST), as a UTC ISO string.
  const now = new Date();
  const taipei = new Date(now.getTime() + 8 * 3600e3);
  taipei.setUTCHours(0, 0, 0, 0);
  return new Date(taipei.getTime() - 8 * 3600e3).toISOString();
}

export default async function handler(req, res) {
  const q = req.query || {};
  if (q.action === 'public-stats') {
    // Public leaderboard: aggregate only (username, count, max estimate).
    if (!supabaseConfigured()) return sendJson(res, 200, { hot: [], top: [] });
    if (rateHit('public-stats:' + ipHash(req), 60, 60000)) return sendJson(res, 429, { error: 'too many requests' });
    try {
      const r = await supabase('/rest/v1/search_logs?select=username,estimate_twd,created_at&success=eq.true&order=created_at.desc&limit=10000');
      if (!r.ok) return sendJson(res, 200, { hot: [], top: [] });
      const weekAgo = Date.now() - 7 * 86400e3;
      const counts = new Map(), best = new Map();
      for (const x of r.body || []) {
        if (!x.username) continue;
        if (new Date(x.created_at).getTime() >= weekAgo) counts.set(x.username, (counts.get(x.username) || 0) + 1);
        if (x.estimate_twd > 0) best.set(x.username, Math.max(best.get(x.username) || 0, x.estimate_twd));
      }
      const hot = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([username, count]) => ({ username, count }));
      const top = [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([username, estimate_twd]) => ({ username, estimate_twd }));
      res.setHeader('cache-control', 'public, max-age=300');
      return sendJson(res, 200, { hot, top });
    } catch { return sendJson(res, 200, { hot: [], top: [] }); }
  }
  if (q.action === 'status') {
    return sendJson(res, 200, {
      configured: supabaseConfigured() && adminConfigured(),
      supabaseConfigured: supabaseConfigured(),
      adminConfigured: adminConfigured(),
    });
  }
  if (!adminConfigured() || !supabaseConfigured()) {
    return sendJson(res, 503, { error: '尚未設定搜尋紀錄（缺少環境變數）', configured: false });
  }
  const hash = ipHash(req);
  if (rateHit('admin:' + hash, 120, 60000)) return sendJson(res, 429, { error: 'too many requests' });
  if (!passwordOk(req.headers['x-admin-password'])) {
    if (rateHit('admin-fail:' + hash, 10, 10 * 60000)) {
      return sendJson(res, 429, { error: '登入失敗次數過多，請 10 分鐘後再試' });
    }
    return sendJson(res, 401, { error: '密碼錯誤' });
  }

  const page = Math.max(1, parseInt(q.page) || 1);
  const pageSize = Math.min(100, Math.max(5, parseInt(q.pageSize) || 25));
  const keyword = String(q.q || '').trim().slice(0, 40).replace(/[%_,()]/g, '');
  const from = /^\d{4}-\d{2}-\d{2}$/.test(q.from || '') ? q.from : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(q.to || '') ? q.to : '';
  const filters = [];
  if (keyword) filters.push(`username=ilike.*${encodeURIComponent(keyword)}*`);
  if (from) filters.push(`created_at=gte.${from}T00:00:00%2B08:00`);
  if (to) {
    const end = new Date(new Date(to + 'T00:00:00+08:00').getTime() + 86400e3).toISOString();
    filters.push(`created_at=lt.${encodeURIComponent(end)}`);
  }
  const filterQs = filters.length ? '&' + filters.join('&') : '';

  try {
    if (q.export === 'csv') {
      const r = await supabase(`/rest/v1/search_logs?select=created_at,username,estimate_twd,mode,success,country,device,browser,referer_host&order=created_at.desc&limit=5000${filterQs}`);
      if (!r.ok) return sendJson(res, 502, { error: '讀取紀錄失敗' });
      const head = 'time,username,estimate_twd,mode,success,country,device,browser,referer_host';
      const lines = (r.body || []).map(x => [x.created_at, x.username, x.estimate_twd, x.mode, x.success, x.country, x.device, x.browser, x.referer_host].map(csvCell).join(','));
      res.statusCode = 200;
      res.setHeader('content-type', 'text/csv; charset=utf-8');
      res.setHeader('content-disposition', 'attachment; filename="search-records.csv"');
      res.setHeader('cache-control', 'no-store');
      return res.end('\ufeff' + head + '\n' + lines.join('\n'));
    }

    const offset = (page - 1) * pageSize;
    const [listR, statsR] = await Promise.all([
      supabase(`/rest/v1/search_logs?select=id,created_at,username,estimate_twd,mode,success,country,device,browser,referer_host&order=created_at.desc&limit=${pageSize}&offset=${offset}${filterQs}`,
        { headers: { prefer: 'count=exact' } }),
      supabase('/rest/v1/search_logs?select=username,created_at&order=created_at.desc&limit=10000'),
    ]);
    if (!listR.ok) return sendJson(res, 502, { error: '讀取紀錄失敗，請確認資料表與環境變數' });
    const range = listR.headers.get('content-range') || '';
    const total = Number(range.split('/')[1]) || (listR.body || []).length;

    const rows = statsR.ok ? (statsR.body || []) : [];
    const todayStart = taipeiTodayStartUtc();
    const counts = new Map();
    let today = 0;
    for (const x of rows) {
      counts.set(x.username, (counts.get(x.username) || 0) + 1);
      if (x.created_at >= todayStart) today++;
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([username, count]) => ({ username, count }));

    return sendJson(res, 200, {
      records: listR.body || [],
      total, page, pageSize,
      stats: {
        today,
        totalAll: rows.length,
        uniqueUsernames: counts.size,
        top,
        statsCapped: rows.length >= 10000,
      },
    });
  } catch {
    return sendJson(res, 502, { error: '讀取紀錄失敗' });
  }
}
