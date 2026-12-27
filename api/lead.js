import { leadHandler } from './handlers.js';

async function storeLead(body) {
  const lead = { email: body.email, company: body.company || null, role: body.role || null, monthly_spend: body.monthlySpend || body.spendBand || body.monthly_spend || null, tools: body.tools || null, payload: body };
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (supabaseUrl && supabaseKey) {
    const headers = { apikey: supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=representation' };
    if (supabaseKey.startsWith('eyJ')) headers.Authorization = `Bearer ${supabaseKey}`;
    const r = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/leads`, { method: 'POST', headers, body: JSON.stringify(lead) });
    if (!r.ok) throw new Error(`supabase ${r.status}: ${await r.text()}`);
    const rows = await r.json().catch(() => []);
    return { storage: 'supabase', id: rows[0]?.id ?? null };
  }
  if (process.env.LEAD_WEBHOOK_URL) {
    const r = await fetch(process.env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...lead, source: 'meterline' }) });
    if (!r.ok) throw new Error(`webhook ${r.status}`);
    return { storage: 'webhook', id: null };
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ ok: true, supabaseConfigured: Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)), webhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'bad json' }); }
  }
  const r = leadHandler(body || {});
  if (r.status >= 400) return res.status(r.status).json(r.json);
  try {
    const stored = await storeLead(body || {});
    return res.status(r.status).json({ ...r.json, stored: Boolean(stored), ...(stored || {}) });
  } catch (e) {
    console.error('lead storage failed', e);
    return res.status(502).json({ error: 'lead storage failed', detail: String(e.message || e).slice(0, 300), stored: false });
  }
}
