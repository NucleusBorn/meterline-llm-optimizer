import { ALL_MODELS, modelById, TASK_MIN_TIER, QUALITY_MIN_TIER } from './models.js';
import type { CatalogModel, Tier, WorkloadLine } from './models.js';

export type LeverName = 'downgrade' | 'caching' | 'batch' | 'routing' | 'committed';
export type Levers = Record<LeverName, number>;
export interface TopModel { id: string; name: string; providerName: string; tier: Tier; input: number; output: number; cost: number; tradeoff: string; }
export interface LineReport { line: WorkloadLine; currentModel: string; recommendedModel: string; currentCost: number; optimisedCost: number; savings: number; levers: Levers; top3: TopModel[]; reason: string; confidence: 'high'|'medium'|'low'; qualityRisk: string; }
export interface Report { rows: LineReport[]; current: number; optimised: number; savings: number; annualSavings: number; levers: Levers; verdict: 'high' | 'efficient' | 'moderate'; }
export interface SharePayload { v: 1; current: number; optimised: number; savings: number; rows: { from: string; to: string; requests: number; task: string; currentCost: number; optimisedCost: number; savings: number }[]; }
export interface AnalyzeOptions { committed?: boolean; }

const clamp01 = (v: unknown): number => Math.min(1, Math.max(0, Number(v) || 0));

export function lineCost(model: CatalogModel, line: WorkloadLine): number {
  const req = Math.max(0, Number(line.requests) || 0);
  return req * ((Number(line.inputTokens) || 0) * model.input + (Number(line.outputTokens) || 0) * model.output) / 1e6;
}
export function requiredTier(line: WorkloadLine): Tier {
  return Math.max(TASK_MIN_TIER[line.task] ?? 1, QUALITY_MIN_TIER[line.quality] ?? 1) as Tier;
}
export function cacheSavingFor(model: CatalogModel, line: WorkloadLine): number {
  return Math.max(0, Number(line.requests) || 0) * (Number(line.inputTokens) || 0) *
    clamp01(line.repeatedPrefixShare) * Math.max(0, model.input - model.cacheRead) / 1e6;
}
export function cheapestMeetingTier(line: WorkloadLine): { model: CatalogModel; cost: number } {
  // Rank by effective cost after prompt caching, so a model with real cache
  // pricing is not beaten by a nominally cheaper model with none.
  const tier = requiredTier(line);
  return ALL_MODELS.filter(m => m.tier >= tier)
    .map(m => ({ model: m, cost: lineCost(m, line) - cacheSavingFor(m, line) }))
    .sort((a, b) => a.cost - b.cost)[0]!;
}
export function topModels(line: WorkloadLine, n = 3): TopModel[] {
  const tier = requiredTier(line);
  return ALL_MODELS.filter(m => m.tier >= tier)
    .map(m => ({ id: m.id, name: m.name, providerName: m.providerName, tier: m.tier, input: m.input, output: m.output, cost: lineCost(m, line),
      tradeoff: m.tier === 3 ? 'Frontier tier, verify on your evals' : m.tier === 2 ? 'Strong tier-2 quality, not proven frontier-equivalent' : 'Cheapest, check quality on your evals' }))
    .sort((a, b) => a.cost - b.cost).slice(0, n);
}
/**
 * Levers applied sequentially to the REMAINING cost, so they cannot double-count:
 * 1 downgrade (exact repricing) -> 2 prompt caching (on downgraded model) ->
 * 3 batch (discount on delayable share of what is left) ->
 * 4 routing (easy share of what is left repriced to a small model) ->
 * 5 committed capacity (flat 20% off what is left, only if enabled).
 * Sum of lever savings === current - optimised, by construction.
 */
export function analyzeLine(line: WorkloadLine, opts: AnalyzeOptions = {}): LineReport {
  const current = modelById(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const currentCost = lineCost(current, line);
  let remaining = currentCost;
  const levers = {} as Levers;
  const best = cheapestMeetingTier(line);
  const downgraded = best.cost < remaining ? best.model : current;
  // Signed: a model chosen for its cache pricing can cost more at list price;
  // the caching lever then more than offsets it. Sum still equals total.
  levers.downgrade = remaining - lineCost(downgraded, line); remaining -= levers.downgrade;
  const cacheSaving = cacheSavingFor(downgraded, line);
  levers.caching = Math.min(remaining, cacheSaving); remaining -= levers.caching;
  levers.batch = remaining * clamp01(line.delayableShare) * (downgraded.batchDiscount || 0); remaining -= levers.batch;
  const small = ALL_MODELS.filter(m => m.tier === 1).map(m => ({ m, c: lineCost(m, line) })).sort((a, b) => a.c - b.c)[0]!;
  const base = lineCost(downgraded, line);
  const routeRatio = base > 0 ? Math.max(0, 1 - small.c / base) : 0;
  levers.routing = remaining * clamp01(line.easyShare) * routeRatio; remaining -= levers.routing;
  levers.committed = opts.committed ? remaining * 0.20 : 0; remaining -= levers.committed;
  const changed = downgraded.id !== current.id;
  const bigDrop = currentCost > 0 && remaining / currentCost < 0.2;
  return { line, currentModel: current.name, recommendedModel: downgraded.name,
    currentCost, optimisedCost: remaining, savings: currentCost - remaining, levers,
    top3: topModels(line),
    confidence: !changed ? 'high' : bigDrop ? 'low' : 'medium',
    qualityRisk: !changed ? 'Low — no model change.'
      : `Possible output differences${bigDrop ? ' — savings over 80% usually mean a real quality trade-off' : ''}; tier is a floor, not proof of equal quality. Test on 100 representative prompts before switching.`,
    reason: changed
      ? `${downgraded.name} meets your tier-${requiredTier(line)} floor for ${line.task} at a lower per-token price (not a claim of identical quality).`
      : `${current.name} is already the cheapest model meeting your quality tier.` };
}
export function analyze(lines: WorkloadLine[], opts: AnalyzeOptions = {}): Report {
  const rows = lines.map(l => analyzeLine(l, opts));
  const sum = (k: 'currentCost' | 'optimisedCost'): number => rows.reduce((a, r) => a + r[k], 0);
  const levers = {} as Levers;
  for (const k of ['downgrade', 'caching', 'batch', 'routing', 'committed'] as LeverName[])
    levers[k] = rows.reduce((a, r) => a + r.levers[k], 0);
  const current = sum('currentCost'), optimised = sum('optimisedCost'), savings = current - optimised;
  return { rows, current, optimised, savings, annualSavings: savings * 12, levers,
    verdict: savings > 1000 ? 'high' : savings < 50 ? 'efficient' : 'moderate' };
}
export function sharePayload(report: Report): SharePayload {
  // Public share version: models/volumes/savings only. Never email/company.
  return { v: 1, current: report.current, optimised: report.optimised, savings: report.savings,
    rows: report.rows.map(r => ({ from: r.currentModel, to: r.recommendedModel,
      requests: r.line.requests, task: r.line.task, currentCost: r.currentCost,
      optimisedCost: r.optimisedCost, savings: r.savings })) };
}
export const encodeShare = (r: Report): string => Buffer.from(JSON.stringify(sharePayload(r))).toString('base64url');
export const decodeShare = (s: string): SharePayload => JSON.parse(Buffer.from(s, 'base64url').toString('utf8')) as SharePayload;
