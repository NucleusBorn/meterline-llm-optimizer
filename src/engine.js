import {ALL_MODELS,modelById,TASK_MIN_TIER,QUALITY_MIN_TIER} from './models.js';
const clamp01=v=>Math.min(1,Math.max(0,Number(v)||0));
export function lineCost(model,line){
  const req=Math.max(0,Number(line.requests)||0);
  return req*((Number(line.inputTokens)||0)*model.input+(Number(line.outputTokens)||0)*model.output)/1e6;
}
export function requiredTier(line){
  return Math.max(TASK_MIN_TIER[line.task]??1, QUALITY_MIN_TIER[line.quality]??1);
}
export function cacheSavingFor(model,line){
  return Math.max(0,Number(line.requests)||0)*(Number(line.inputTokens)||0)*
    clamp01(line.repeatedPrefixShare)*Math.max(0,model.input-model.cacheRead)/1e6;
}
export function cheapestMeetingTier(line){
  // Rank by effective cost after prompt caching, so a model with real cache
  // pricing is not beaten by a nominally cheaper model with none.
  const tier=requiredTier(line);
  return ALL_MODELS.filter(m=>m.tier>=tier)
    .map(m=>({model:m,cost:lineCost(m,line)-cacheSavingFor(m,line)}))
    .sort((a,b)=>a.cost-b.cost)[0];
}
export function topModels(line,n=3){
  const tier=requiredTier(line);
  return ALL_MODELS.filter(m=>m.tier>=tier)
    .map(m=>({id:m.id,name:m.name,providerName:m.providerName,tier:m.tier,input:m.input,output:m.output,cost:lineCost(m,line),
      tradeoff:m.tier===3?'Frontier quality, highest price':m.tier===2?'Good quality, mid price':'Cheapest, check quality on your evals'}))
    .sort((a,b)=>a.cost-b.cost).slice(0,n);
}
/**
 * Levers applied sequentially to the REMAINING cost, so they cannot double-count:
 * 1 downgrade (exact repricing) -> 2 prompt caching (on downgraded model) ->
 * 3 batch (discount on delayable share of what is left) ->
 * 4 routing (easy share of what is left repriced to a small model) ->
 * 5 committed capacity (flat 20% off what is left, only if enabled).
 * Sum of lever savings === current - optimised, by construction.
 */
export function analyzeLine(line,opts={}){
  const current=modelById(line.modelId);
  if(!current) throw new Error(`Unknown model: ${line.modelId}`);
  const currentCost=lineCost(current,line);
  let remaining=currentCost; const levers={};
  // 1 downgrade
  const best=cheapestMeetingTier(line);
  const downgraded = best.cost<remaining ? best.model : current;
  // Signed: a model chosen for its cache pricing can cost more at list price;
  // the caching lever then more than offsets it. Sum still equals total.
  levers.downgrade=remaining-lineCost(downgraded,line); remaining-=levers.downgrade;
  // 2 caching: repeated-prefix share of input tokens billed at cacheRead price
  const cacheSaving=cacheSavingFor(downgraded,line);
  levers.caching=Math.min(remaining,cacheSaving); remaining-=levers.caching;
  // 3 batch
  levers.batch=remaining*clamp01(line.delayableShare)*(downgraded.batchDiscount||0); remaining-=levers.batch;
  // 4 routing easy requests to cheapest small model
  const small=ALL_MODELS.filter(m=>m.tier===1).map(m=>({m,c:lineCost(m,line)})).sort((a,b)=>a.c-b.c)[0];
  const base=lineCost(downgraded,line);
  const routeRatio=base>0?Math.max(0,1-small.c/base):0;
  levers.routing=remaining*clamp01(line.easyShare)*routeRatio; remaining-=levers.routing;
  // 5 committed capacity: stated assumption, flat 20% off list on the remainder
  levers.committed=opts.committed?remaining*0.20:0; remaining-=levers.committed;
  return {line,currentModel:current.name,recommendedModel:downgraded.name,
    currentCost,optimisedCost:remaining,savings:currentCost-remaining,levers,
    top3:topModels(line),
    reason: downgraded.id!==current.id
      ? `${downgraded.name} meets your quality tier for ${line.task} at a lower per-token price.`
      : `${current.name} is already the cheapest model meeting your quality tier.`};
}
export function analyze(lines,opts={}){
  const rows=lines.map(l=>analyzeLine(l,opts));
  const sum=k=>rows.reduce((a,r)=>a+r[k],0);
  const levers={}; for(const k of ['downgrade','caching','batch','routing','committed'])
    levers[k]=rows.reduce((a,r)=>a+r.levers[k],0);
  const current=sum('currentCost'),optimised=sum('optimisedCost'),savings=current-optimised;
  return {rows,current,optimised,savings,annualSavings:savings*12,levers,
    verdict: savings>1000?'high':savings<50?'efficient':'moderate'};
}
export function sharePayload(report){
  // Public share version: models/volumes/savings only. Never email/company.
  return {v:1,current:report.current,optimised:report.optimised,savings:report.savings,
    rows:report.rows.map(r=>({from:r.currentModel,to:r.recommendedModel,
      requests:r.line.requests,task:r.line.task,currentCost:r.currentCost,
      optimisedCost:r.optimisedCost,savings:r.savings}))};
}
export const encodeShare=r=>Buffer.from(JSON.stringify(sharePayload(r))).toString('base64url');
export const decodeShare=s=>JSON.parse(Buffer.from(s,'base64url').toString('utf8'));
