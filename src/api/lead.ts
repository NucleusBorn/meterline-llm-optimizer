import { leadHandler } from './handlers.js';
import type { ApiRequest, ApiResponse } from './intake.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<ApiResponse> {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let body: unknown = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'bad json' }); }
  }
  const r = await leadHandler((body || {}) as { email?: unknown });
  return res.status(r.status).json(r.json);
}
