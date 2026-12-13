// 本機開發伺服器：同時服務 public/ 靜態檔與 api/ handlers（模擬 Vercel）。
// 用法：node scripts/dev-server.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2] || process.env.PORT || 3000);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      const name = url.pathname.slice(5).replace(/[^a-z0-9_-]/gi, '');
      const mod = await import(path.join(root, 'api', name + '.js'));
      req.query = Object.fromEntries(url.searchParams);
      return mod.default(req, res);
    }
    let file = url.pathname === '/' ? '/index.html' : url.pathname;
    const fp = path.join(root, 'public', file);
    if (!fp.startsWith(path.join(root, 'public')) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.statusCode = 404; return res.end('Not found');
    }
    res.setHeader('content-type', MIME[path.extname(fp)] || 'application/octet-stream');
    fs.createReadStream(fp).pipe(res);
  } catch (e) { res.statusCode = 500; res.end('Server error: ' + e.message); }
});
server.listen(port, () => console.log(`Roblox 帳號估價網站：http://localhost:${port}`));
