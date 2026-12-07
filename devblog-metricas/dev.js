// Servidor local que imita a Vercel: sirve /public y ejecuta las funciones de /api.
// Uso: npm run dev
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const PORT = process.env.PORT || 4100;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

// Carga .env si existe (sin dependencias)
try {
  for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {}

function apiFile(pathname) {
  const rel = pathname.replace(/^\/api\/?/, '').replace(/\/$/, '') || 'index';
  const direct = path.join(ROOT, 'api', rel + '.js');
  if (direct.startsWith(path.join(ROOT, 'api')) && fs.existsSync(direct)) return direct;
  const idx = path.join(ROOT, 'api', rel, 'index.js');
  if (idx.startsWith(path.join(ROOT, 'api')) && fs.existsSync(idx)) return idx;
  return null;
}

http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { res.statusCode = 400; return res.end('URL inválida'); }
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith('/api')) {
    const file = apiFile(pathname);
    if (!file) { res.statusCode = 404; res.setHeader('Content-Type', 'application/json'); return res.end('{"error":"Ruta no encontrada"}'); }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      req.query = Object.fromEntries(url.searchParams);
      req.body = raw;
      if ((req.headers['content-type'] || '').includes('application/json') && raw) { try { req.body = JSON.parse(raw); } catch { req.body = raw; } }
      res.status = (c) => { res.statusCode = c; return res; };
      res.json = (o) => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
      res.send = (b) => { res.end(b); return res; };
      try {
        delete require.cache[require.resolve(file)];
        await require(file)(req, res);
      } catch (e) {
        console.error(e);
        if (!res.headersSent) res.status(500).json({ error: 'Error del servidor' });
      }
    });
    return;
  }

  let rel = pathname === '/' ? '/index.html' : pathname;
  if (!path.extname(rel) && fs.existsSync(path.join(PUBLIC, rel + '.html'))) rel += '.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('No encontrado'); }
  res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`\n  Listo: http://localhost:${PORT}\n`));
