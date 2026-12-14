// Guarda lo que se marca en la app en Upstash Redis (conectado desde Vercel).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PIN = process.env.APP_PIN;
const P = 'perro:';

async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error('Redis ' + r.status + ': ' + (await r.text()));
  return (await r.json()).map((x) => { if (x.error) throw new Error(x.error); return x.result; });
}
const obj = (a) => { const o = {}; for (let i = 0; i < (a || []).length; i += 2) o[a[i]] = a[i + 1]; return o; };
const str = (v, n = 80) => typeof v === 'string' && v.length > 0 && v.length <= n;
const CFG = ['manana', 'mediodia', 'noche', 'doxySlot'];
const OFF = ['hemo', 'spray', 'epi', 'oti'];

async function read() {
  const [done, baths, off, cfg] = await redis([
    ['HGETALL', P + 'done'], ['SMEMBERS', P + 'baths'], ['HGETALL', P + 'off'], ['HGETALL', P + 'cfg'],
  ]);
  let b = baths || [];
  if (!b.length) { await redis([['SADD', P + 'baths', '2026-12-10']]); b = ['2026-12-10']; }
  return { done: obj(done), baths: b, off: obj(off), cfg: obj(cfg) };
}

function toCmd(o) {
  if (!o || typeof o !== 'object') return null;
  if (o.t === 'done' && str(o.k) && str(o.v)) return ['HSET', P + 'done', o.k, o.v];
  if (o.t === 'undone' && str(o.k)) return ['HDEL', P + 'done', o.k];
  if (o.t === 'bath' && /^\d{4}-\d{2}-\d{2}$/.test(o.d)) return [o.on ? 'SADD' : 'SREM', P + 'baths', o.d];
  if (o.t === 'off' && OFF.includes(o.id)) return o.on ? ['HSET', P + 'off', o.id, '1'] : ['HDEL', P + 'off', o.id];
  if (o.t === 'cfg' && CFG.includes(o.k) && str(o.v, 10)) return ['HSET', P + 'cfg', o.k, o.v];
  return null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(500).send('Falta conectar la base de datos Upstash Redis en Vercel.');
  if (!PIN) return res.status(500).send('Falta la variable APP_PIN en Vercel.');
  if (req.headers['x-pin'] !== PIN) return res.status(401).send('Código incorrecto');
  try {
    if (req.method === 'POST') {
      const ops = Array.isArray(req.body && req.body.ops) ? req.body.ops.slice(0, 200) : [];
      const cmds = ops.map(toCmd).filter(Boolean);
      if (cmds.length) await redis(cmds);
    } else if (req.method !== 'GET') return res.status(405).send('Método no permitido');
    return res.status(200).json(await read());
  } catch (e) {
    return res.status(500).send(String(e.message || e));
  }
};
