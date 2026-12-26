import { intakeHandler } from './handlers.js';

// Vercel serverless wrapper: POST /api/intake
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'bad json' }); }
  }
  const r = await intakeHandler(body || {});
  return res.status(r.status).json(r.json);
}
