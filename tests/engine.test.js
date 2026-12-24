import test from 'node:test'; import assert from 'node:assert/strict';
import {analyze,analyzeLine,lineCost,encodeShare,decodeShare,sharePayload} from '../src/engine.js';
import {modelById,ALL_MODELS,PROVIDERS} from '../src/models.js';
import {parseWorkload,validateWorkload} from '../src/parser.js';
import {intakeHandler,leadHandler,makeRateLimiter} from '../api/handlers.js';
const base={modelId:'claude-sonnet-4-5',requests:100000,inputTokens:2000,outputTokens:500,task:'chat',quality:'good',repeatedPrefixShare:0,delayableShare:0,easyShare:0};
test('catalogue: 6 providers x flagship/mid/small',()=>{
  assert.equal(PROVIDERS.length,6);
  for(const p of PROVIDERS) assert.deepEqual(p.models.map(m=>m.level),['flagship','mid','small']);
});
test('lineCost exact',()=>{
  assert.equal(lineCost(modelById('gpt-5-nano'),{requests:1e6,inputTokens:1000,outputTokens:1000}),0.05*1000+0.4*1000);
});
test('downgrade picks cheaper model meeting tier',()=>{
  const r=analyzeLine(base); assert.ok(r.levers.downgrade>0); assert.ok(r.optimisedCost<r.currentCost);
});
test('frontier quality blocks downgrade below tier 3',()=>{
  const r=analyzeLine({...base,modelId:'claude-opus-4-5',quality:'frontier',task:'agentic'});
  const rec=ALL_MODELS.find(m=>m.name===r.recommendedModel);
  assert.equal(rec.tier,3);
});
test('caching saves only on repeated prefix',()=>{
  const a=analyzeLine(base),b=analyzeLine({...base,repeatedPrefixShare:1});
  assert.equal(a.levers.caching,0); assert.ok(b.levers.caching>0);
});
test('batch saves only on delayable share',()=>{
  const r=analyzeLine({...base,delayableShare:1}); assert.ok(r.levers.batch>0);
  assert.equal(analyzeLine(base).levers.batch,0);
});
test('routing + committed apply to remainder',()=>{
  const r=analyzeLine({...base,easyShare:1},{committed:true});
  assert.ok(r.levers.routing>0&&r.levers.committed>0);
});
test('no double counting: lever sum equals total savings',()=>{
  const line={...base,repeatedPrefixShare:.8,delayableShare:.5,easyShare:.5};
  const r=analyze([line,line],{committed:true});
  const leverSum=Object.values(r.levers).reduce((a,b)=>a+b,0);
  assert.ok(Math.abs(leverSum-r.savings)<1e-9);
  assert.ok(Math.abs(r.current-r.optimised-r.savings)<1e-9);
});
test('already efficient verdict under $50',()=>{
  const r=analyze([{...base,modelId:'llama-3-1-8b',requests:10,quality:'cheapest'}]);
  assert.equal(r.verdict,'efficient');
});
test('parser extracts workload and flags inferred',()=>{
  const {lines,inferred}=parseWorkload('500k requests on Claude Sonnet for chat, 2000 input tokens, 500 output tokens, 60% repeated prefix, 30% can wait 24h');
  assert.equal(lines[0].requests,500000); assert.equal(lines[0].repeatedPrefixShare,.6);
  assert.equal(lines[0].delayableShare,.3); assert.ok(Array.isArray(inferred));
  assert.equal(validateWorkload({lines}).ok,true);
});
test('validator rejects bad LLM output',()=>{
  assert.equal(validateWorkload({lines:[{modelId:'nope',requests:-1,inputTokens:0,outputTokens:0,task:'x',quality:'y'}]}).ok,false);
  assert.equal(validateWorkload(null).ok,false);
});
test('intake falls back to parser and caps input',async()=>{
  const ok=await intakeHandler({text:'100k requests for classification'});
  assert.equal(ok.json.source,'parser-fallback');
  assert.equal((await intakeHandler({text:'x'.repeat(2001)})).status,413);
  const badLlm=await intakeHandler({text:'100k requests'},{llm:async()=>({lines:[{modelId:'fake'}]})});
  assert.equal(badLlm.json.source,'parser-fallback');
});
test('share payload strips email/company and round-trips',()=>{
  const r=analyze([base]); const p=sharePayload({...r,email:'a@b.com',company:'Secret'});
  assert.ok(!JSON.stringify(p).includes('a@b.com')&&!JSON.stringify(p).includes('Secret'));
  assert.equal(decodeShare(encodeShare(r)).savings,r.savings);
});
test('lead validation and rate limiter',()=>{
  assert.equal(leadHandler({email:'nope'}).status,400);
  assert.equal(leadHandler({email:'a@b.com'}).status,201);
  const limit=makeRateLimiter({limit:2}); assert.ok(limit('1.1.1.1')&&limit('1.1.1.1')&&!limit('1.1.1.1'));
});
