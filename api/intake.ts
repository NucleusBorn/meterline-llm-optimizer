import { intakeHandler } from './handlers.js';

// Minimal structural types for the Vercel Node request/response objects.
export interface ApiRequest { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown; }
export interface ApiResponse { status(code: number): ApiResponse; json(body: unknown): ApiResponse; }

const hits = new Map<string, number[]>();
function rateLimit(req: ApiRequest): boolean {
  const ip = String(req.headers['x-forwarded-for'] || 'anon');
  const now = Date.now();
  const a = (hits.get(ip) || []).filter(t => now - t < 60000);
  a.push(now); hits.set(ip, a);
  return a.length <= 30;
}
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<ApiResponse> {
  if (!rateLimit(req)) return res.status(429).json({ error: 'rate limited' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let body: unknown = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'bad json' }); }
  }
  const r = await intakeHandler((body || {}) as { text?: unknown });
  return res.status(r.status).json(r.json);
}
