// GET /api/stats            -> resumen de todos los sitios
// GET /api/stats?site=blog  -> detalle de un sitio (páginas, días y orígenes)
// DELETE /api/stats?site=blog con Authorization: Bearer <ADMIN_TOKEN> -> reinicia un sitio
const { getAll, reset, cloud } = require('../lib/store');
const { cors, today, siteName } = require('../lib/http');

function lastDays(map, n = 14) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = today(new Date(Date.now() - i * 864e5));
    out.push({ day, visits: map[day] || 0 });
  }
  return out;
}
const top = (map, n = 10) =>
  Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ name: k, visits: v }));

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).send('');

  if (req.method === 'DELETE') {
    const tok = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.ADMIN_TOKEN || tok !== process.env.ADMIN_TOKEN) return res.status(401).json({ error: 'No autorizado' });
    if (!req.query.site) return res.status(400).json({ error: 'Falta ?site=' });
    await reset(siteName(req.query.site));
    return res.json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'Usa GET' });

  res.setHeader('Cache-Control', 'no-store');
  if (req.query.site) {
    const site = siteName(req.query.site);
    const [sites, pages, days, refs] = await getAll(['sitios', `paginas:${site}`, `dias:${site}`, `origenes:${site}`]);
    return res.json({
      site,
      total: sites[site] || 0,
      today: days[today()] || 0,
      days: lastDays(days),
      pages: top(pages),
      referrers: top(refs)
    });
  }
  const [sites, all] = await getAll(['sitios', 'dias:_todos']);
  res.json({
    storage: cloud ? 'upstash-redis' : 'memoria',
    total: Object.values(sites).reduce((a, b) => a + b, 0),
    today: all[today()] || 0,
    days: lastDays(all),
    sites: top(sites, 50)
  });
};
