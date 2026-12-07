// GET /api/health -> estado del servicio
const { cloud } = require('../lib/store');
module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({ ok: true, service: 'devblog-metricas', storage: cloud ? 'upstash-redis' : 'memoria', time: new Date().toISOString() });
};
