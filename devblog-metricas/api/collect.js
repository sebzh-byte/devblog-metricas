// POST /api/collect  { site, path, ref }  -> registra una visita
// Lo usa el script /metrics.js que se pega en cada sitio estático.
const { incr } = require('../lib/store');
const { cors, body, today, clean, siteName } = require('../lib/http');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Usa POST' });

  const b = body(req);
  const site = siteName(b.site);
  let path = clean(b.path, 200) || '/';
  if (!path.startsWith('/')) path = '/' + path;
  path = path.split('?')[0].split('#')[0];
  let ref = 'directo';
  try {
    if (b.ref) {
      const host = new URL(b.ref).hostname;
      if (host) ref = host.replace(/^www\./, '');
    }
  } catch {}

  // Ignora bots comunes
  if (/bot|crawler|spider|preview/i.test(req.headers['user-agent'] || '')) return res.status(204).send('');

  await incr([
    ['sitios', site],
    [`paginas:${site}`, path],
    [`dias:${site}`, today()],
    [`origenes:${site}`, ref],
    ['dias:_todos', today()]
  ]);
  res.status(201).json({ ok: true, site, path, day: today() });
};
