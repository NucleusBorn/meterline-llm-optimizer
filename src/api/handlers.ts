import { parseWorkload, validateWorkload } from '../parser.js';
import type { SharePayload } from '../engine.js';

export interface HandlerResult { status: number; json: Record<string, unknown>; }
type FetchFn = typeof fetch;

// Abuse protection: per-IP rate limit, input cap, hard daily LLM spend cap.
export function makeRateLimiter({ limit = 20, windowMs = 60000 }: { limit?: number; windowMs?: number } = {}): (ip: string) => boolean {
  const hits = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < windowMs);
    if (arr.length >= limit) return false;
    arr.push(now); hits.set(ip, arr); return true;
  };
}
export const MAX_INPUT = 2000, DAILY_LLM_CAP_USD = 5;
let spentToday = 0, spentDay = new Date().toDateString();
export function llmBudgetOk(estUsd = 0.01): boolean {
  const today = new Date().toDateString();
  if (today !== spentDay) { spentDay = today; spentToday = 0; }
  if (spentToday + estUsd > DAILY_LLM_CAP_USD) return false;
  spentToday += estUsd; return true;
}
/**
 * POST /api/intake {text}
 * With LLM_API_KEY set (server env only, never in repo/client) this is where a
 * structured-output LLM call goes (see PROMPTS.md); its JSON MUST pass
 * validateWorkload before use. Without a key, or on any LLM failure/timeout/
 * invalid output, it falls back to the deterministic parser. Tool works AI-off.
 */
export async function intakeHandler(
  body: { text?: unknown } | null | undefined,
  { llm }: { llm?: (text: string) => Promise<unknown> } = {},
): Promise<HandlerResult> {
  const text = String(body?.text || '');
  if (!text) return { status: 400, json: { error: 'text required' } };
  if (text.length > MAX_INPUT) return { status: 413, json: { error: `max ${MAX_INPUT} chars` } };
  if (llm && llmBudgetOk()) {
    try {
      const out = await llm(text);
      const v = validateWorkload(out);
      if (v.ok) return { status: 200, json: { ...(out as Record<string, unknown>), source: 'llm' } };
    } catch { /* fall through to parser */ }
  }
  const parsed = parseWorkload(text);
  return { status: 200, json: { ...parsed, source: 'parser-fallback',
    notice: 'AI intake unavailable — parsed locally, please review inferred fields.' } };
}

/**
 * Lead capture — real storage + email, configured purely by server env vars
 * (never commit secrets; see .env.example):
 *   Storage, first configured wins:
 *     SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY -> insert into `leads` table
 *       (SQL in README) via PostgREST.
 *     LEAD_WEBHOOK_URL -> POST the lead JSON (Zapier/Make/your own endpoint).
 *     neither -> in-memory only. Ephemeral: lost on restart/redeploy, and the
 *       response says stored:"memory" so the client never over-claims.
 *   Email: RESEND_API_KEY (+ optional LEAD_FROM_EMAIL) -> Resend sends the
 *     report summary to the lead. No key -> emailSent:false, honestly.
 * A configured store that fails returns 502 (lead NOT saved server-side; the
 * client keeps its local copy). Email failure after a successful store is a
 * warning, not a failure — the lead is saved.
 */
export interface Lead { email: string; company: string; role: string; spendBand: string; report: SharePayload | null; at: string; }
export type StoredIn = 'supabase' | 'webhook' | 'memory';
export interface LeadDeps { env?: Record<string, string | undefined>; fetchFn?: FetchFn; }

const memoryLeads: Lead[] = [];
export const _leads = memoryLeads;

async function storeLead(lead: Lead, env: Record<string, string | undefined>, fetchFn: FetchFn): Promise<StoredIn> {
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    const r = await fetchFn(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/leads`, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, ...(env.SUPABASE_SERVICE_ROLE_KEY.startsWith('eyJ') ? { authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` } : {}),
        'content-type': 'application/json', prefer: 'return=minimal' },
      body: JSON.stringify({ email: lead.email, company: lead.company, role: lead.role,
        spend_band: lead.spendBand, report: lead.report }),
    });
    if (!r.ok) throw new Error(`supabase insert failed: ${r.status}`);
    return 'supabase';
  }
  if (env.LEAD_WEBHOOK_URL) {
    const r = await fetchFn(env.LEAD_WEBHOOK_URL, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead),
    });
    if (!r.ok) throw new Error(`lead webhook failed: ${r.status}`);
    return 'webhook';
  }
  memoryLeads.push(lead);
  return 'memory';
}

async function emailReport(lead: Lead, env: Record<string, string | undefined>, fetchFn: FetchFn): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false;
  const money = (v: number): string => '$' + v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const r = lead.report;
  const text = r
    ? `Your Meterline report\n\nCurrent: ${money(r.current)}/mo\nOptimised: ${money(r.optimised)}/mo\nSaving: ${money(r.savings)}/mo (${money(r.savings * 12)}/yr)\n\n` +
      r.rows.map(row => `${row.from} -> ${row.to}: ${money(row.currentCost)} -> ${money(row.optimisedCost)}`).join('\n') +
      `\n\nEstimates from published per-token prices; verify quality on your own evals before switching.`
    : 'Thanks for trying Meterline — run the optimizer to generate your savings report.';
  const res = await fetchFn('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.LEAD_FROM_EMAIL || 'Meterline <onboarding@resend.dev>',
      to: [lead.email], subject: 'Your Meterline LLM cost report', text }),
  });
  if (!res.ok) throw new Error(`resend send failed: ${res.status}`);
  return true;
}

export async function leadHandler(
  body: { email?: unknown; company?: unknown; role?: unknown; spendBand?: unknown; report?: unknown } | null | undefined,
  deps: LeadDeps = {},
): Promise<HandlerResult> {
  const email = String(body?.email || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: 400, json: { error: 'valid email required' } };
  const env = deps.env ?? process.env;
  const fetchFn = deps.fetchFn ?? fetch;
  const lead: Lead = { email, company: String(body?.company || ''), role: String(body?.role || ''),
    spendBand: String(body?.spendBand || ''), report: (body?.report as SharePayload) || null,
    at: new Date().toISOString() };
  let stored: StoredIn;
  try {
    stored = await storeLead(lead, env, fetchFn);
  } catch (e) {
    return { status: 502, json: { ok: false, error: 'lead storage failed, please retry', detail: String((e as Error).message) } };
  }
  let emailSent = false, warning: string | undefined;
  try {
    emailSent = await emailReport(lead, env, fetchFn);
  } catch (e) {
    warning = `report email failed: ${(e as Error).message}`;
  }
  return { status: 201, json: { ok: true, stored, emailSent, ...(warning ? { warning } : {}) } };
}
