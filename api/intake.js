import { intakeHandler } from './handlers.js';

// Vercel serverless wrapper: POST /api/intake
const hits=new Map(); function rateLimit(req){const ip=req.headers['x-forwarded-for']||'anon';const now=Date.now();const a=(hits.get(ip)||[]).filter(t=>now-t<60000);a.push(now);hits.set(ip,a);return a.length<=30;}
export default async function handler(req, res) {
  if(!rateLimit(req)) return res.status(429).json({error:'rate limited'});
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'bad json' }); }
  }
  const r = await intakeHandler(body || {});
  return res.status(r.status).json(r.json);
}
