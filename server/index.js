import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const host = '127.0.0.1';
const port = 8787;
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };
if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('Build local absent. Exécuter : npm run build:local');
  process.exit(1);
}
const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  const requestedHost = req.headers.host;
  if (!['127.0.0.1:8787', 'localhost:8787'].includes(requestedHost)) { res.writeHead(403); return res.end('Host non autorisé'); }
  const url = new URL(req.url, `http://${requestedHost}`);
  if (url.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end(JSON.stringify({ status: 'ok', component: 'ia4mbse-local-node', llm: 'disabled', bind: host }));
  }
  if (url.pathname.startsWith('/api/')) { res.writeHead(404); return res.end('API inconnue'); }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  if (pathname.includes('\0')) { res.writeHead(400); return res.end(); }
  const candidate = path.resolve(root, '.' + pathname);
  const relative = path.relative(root, candidate);
  if (relative.startsWith('..') || path.isAbsolute(relative)) { res.writeHead(403); return res.end(); }
  const target = fs.existsSync(candidate) && fs.statSync(candidate).isFile() ? candidate : pathname === '/' ? path.join(root, 'index.html') : null;
  if (!target) { res.writeHead(404); return res.end('Fichier introuvable'); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(target).pipe(res);
});
server.listen(port, host, () => console.log(`IA4MBSE local : http://${host}:${port}/`));
