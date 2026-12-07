// CORS abierto: los sitios estáticos (otros dominios) mandan sus visitas aquí.
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

// Fecha local de México (YYYY-MM-DD), no UTC
function today(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: process.env.TZ_METRICAS || 'America/Mexico_City' }).format(d);
}

const clean = (s, max = 120) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);
const siteName = (s) => clean(s, 40).toLowerCase().replace(/[^a-z0-9._-]/g, '-') || 'sin-nombre';

module.exports = { cors, body, today, clean, siteName };
