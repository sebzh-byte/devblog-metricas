// Almacén de contadores.
//  - Con Upstash Redis (Vercel): usa su API REST con fetch, sin dependencias.
//  - Sin base de datos: guarda en memoria (solo para probar en local).
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const cloud = !!(URL_ && TOKEN);
const P = 'metricas:';

const mem = globalThis.__metricasMem || (globalThis.__metricasMem = new Map());

async function pipeline(cmds) {
  const r = await fetch(URL_.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  if (!r.ok) throw new Error('Redis ' + r.status);
  return (await r.json()).map((x) => x.result);
}

// Suma 1 a varios contadores: [[hash, campo], ...]
async function incr(pairs) {
  if (cloud) return pipeline(pairs.map(([h, f]) => ['HINCRBY', P + h, f, 1]));
  for (const [h, f] of pairs) {
    const m = mem.get(h) || new Map();
    m.set(f, (m.get(f) || 0) + 1);
    mem.set(h, m);
  }
}

// Lee varios hashes completos -> [{campo: número}, ...]
async function getAll(hashes) {
  if (cloud) {
    const res = await pipeline(hashes.map((h) => ['HGETALL', P + h]));
    return res.map((arr) => {
      const o = {};
      for (let i = 0; i < (arr || []).length; i += 2) o[arr[i]] = Number(arr[i + 1]);
      return o;
    });
  }
  return hashes.map((h) => Object.fromEntries(mem.get(h) || []));
}

async function reset(site) {
  const keys = ['sitios', `paginas:${site}`, `dias:${site}`, `origenes:${site}`];
  if (cloud) {
    await pipeline([['HDEL', P + 'sitios', site], ...keys.slice(1).map((k) => ['DEL', P + k])]);
    return;
  }
  mem.get('sitios')?.delete(site);
  keys.slice(1).forEach((k) => mem.delete(k));
}

module.exports = { cloud, incr, getAll, reset };
