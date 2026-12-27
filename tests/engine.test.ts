import test from 'node:test'; import assert from 'node:assert/strict';
import {analyze,analyzeLine,lineCost,encodeShare,decodeShare,sharePayload} from '../src/engine.js';
import {modelById,ALL_MODELS,PROVIDERS} from '../src/models.js';
import {parseWorkload,validateWorkload} from '../src/parser.js';
import {intakeHandler,leadHandler,makeRateLimiter} from '../src/api/handlers.js';
import type {WorkloadLine} from '../src/models.js';
const base:WorkloadLine={modelId:'claude-sonnet-4-5',requests:100000,inputTokens:2000,outputTokens:500,task:'chat',quality:'good',repeatedPrefixShare:0,delayableShare:0,easyShare:0};
test('catalogue: 6 providers x flagship/mid/small',()=>{
  assert.equal(PROVIDERS.length,6);
  for(const p of PROVIDERS) assert.deepEqual(p.models.map(m=>m.level),['flagship','mid','small']);
});
test('lineCost exact',()=>{
  assert.equal(lineCost(modelById('gpt-5-nano')!,{...base,requests:1e6,inputTokens:1000,outputTokens:1000}),0.05*1000+0.4*1000);
});
test('downgrade picks cheaper model meeting tier',()=>{
  const r=analyzeLine(base); assert.ok(r.levers.downgrade>0); assert.ok(r.optimisedCost<r.currentCost);
});
test('frontier quality blocks downgrade below tier 3',()=>{
  const r=analyzeLine({...base,modelId:'claude-opus-4-5',quality:'frontier',task:'agentic'});
  const rec=ALL_MODELS.find(m=>m.name===r.recommendedModel);
  assert.equal(rec!.tier,3);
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
  const r=analyze([base]); const p=sharePayload({...r,email:'a@b.com',company:'Secret'} as typeof r);
  assert.ok(!JSON.stringify(p).includes('a@b.com')&&!JSON.stringify(p).includes('Secret'));
  assert.equal(decodeShare(encodeShare(r)).savings,r.savings);
});
test('lead validation and rate limiter',async()=>{
  assert.equal((await leadHandler({email:'nope'},{env:{}})).status,400);
  const mem=await leadHandler({email:'a@b.com'},{env:{}});
  assert.equal(mem.status,201); assert.equal(mem.json.stored,'memory'); assert.equal(mem.json.emailSent,false);
  const limit=makeRateLimiter({limit:2}); assert.ok(limit('1.1.1.1')&&limit('1.1.1.1')&&!limit('1.1.1.1'));
});

test('lead stores via webhook and emails via Resend when configured',async()=>{
  const calls:{url:string;init?:RequestInit}[]=[];
  const fetchFn=(async(url:string,init?:RequestInit)=>{calls.push({url,init});return {ok:true,status:200} as Response;}) as typeof fetch;
  const env={LEAD_WEBHOOK_URL:'https://example.com/hook',RESEND_API_KEY:'test-key'};
  const r=await leadHandler({email:'a@b.com',company:'Acme',report:sharePayload(analyze([base]))},{env,fetchFn});
  assert.equal(r.status,201); assert.equal(r.json.stored,'webhook'); assert.equal(r.json.emailSent,true);
  assert.equal(calls.length,2);
  assert.ok(calls[0]!.url.includes('example.com/hook'));
  assert.ok(calls[1]!.url.includes('api.resend.com'));
  assert.ok(String(calls[1]!.init?.body).includes('a@b.com'));
});
test('lead stores via Supabase PostgREST when configured',async()=>{
  const calls:{url:string;init?:RequestInit}[]=[];
  const fetchFn=(async(url:string,init?:RequestInit)=>{calls.push({url,init});return {ok:true,status:201} as Response;}) as typeof fetch;
  const env={SUPABASE_URL:'https://xyz.supabase.co/',SUPABASE_SERVICE_ROLE_KEY:'svc'};
  const r=await leadHandler({email:'a@b.com',spendBand:'$1k–10k'},{env,fetchFn});
  assert.equal(r.json.stored,'supabase'); assert.equal(r.json.emailSent,false);
  assert.equal(calls[0]!.url,'https://xyz.supabase.co/rest/v1/leads');
  assert.ok(String(calls[0]!.init?.body).includes('spend_band'));
});
test('configured lead storage failure is 502, email failure is a warning',async()=>{
  const fail=(async()=>({ok:false,status:500} as Response)) as typeof fetch;
  const r=await leadHandler({email:'a@b.com'},{env:{LEAD_WEBHOOK_URL:'https://example.com/hook'},fetchFn:fail});
  assert.equal(r.status,502);
  let n=0;
  const flaky=(async()=>({ok:++n===1,status:n===1?200:500} as Response)) as typeof fetch;
  const r2=await leadHandler({email:'a@b.com'},{env:{LEAD_WEBHOOK_URL:'https://example.com/hook',RESEND_API_KEY:'k'},fetchFn:flaky});
  assert.equal(r2.status,201); assert.equal(r2.json.emailSent,false); assert.ok(String(r2.json.warning).includes('email'));
});
test('parser handles assignment example: chats plus nightly tickets',()=>{
  const {lines}=parseWorkload('We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.');
  assert.equal(lines.length,2); assert.equal(lines[0]!.requests,40000);
  assert.equal(lines[1]!.requests,200000); assert.equal(lines[1]!.task,'classification');
  assert.equal(lines[1]!.delayableShare,1);
});

test('parser: mini/nano not read as flagship, task beats model name',()=>{
  assert.equal(parseWorkload('GPT-5 mini chat 40k chats').lines[0]!.modelId,'gpt-5-mini');
  assert.equal(parseWorkload('GPT-5 nano classification 5m requests cheapest').lines[0]!.modelId,'gpt-5-nano');
  assert.equal(parseWorkload('DeepSeek Chat classification 1m requests cheapest').lines[0]!.task,'classification');
});

test('frontier never recommends Maverick/Mistral Large (tier 2, not frontier-equivalent)',()=>{
  assert.equal(modelById('llama-4-maverick')!.tier,2);
  assert.equal(modelById('mistral-large')!.tier,2);
  for(const modelId of ['gpt-5','claude-opus-4-5','gemini-3-pro']){
    const r=analyzeLine({...base,modelId,task:'agentic',quality:'frontier',requests:100000,inputTokens:3000,outputTokens:1000});
    const rec=ALL_MODELS.find(m=>m.name===r.recommendedModel);
    assert.equal(rec!.tier,3,`${modelId} -> ${r.recommendedModel}`);
    assert.ok(!/Maverick|Mistral/.test(r.recommendedModel));
    assert.ok(r.top3.every(m=>m.tier===3));
  }
});
test('confidence/quality-risk penalty on large savings',()=>{
  const same=analyzeLine({...base,modelId:'llama-3-1-8b',quality:'cheapest'});
  assert.equal(same.confidence,'high');
  const big=analyzeLine({...base,modelId:'claude-opus-4-5',quality:'good',task:'chat'});
  assert.ok(big.optimisedCost/big.currentCost<0.2);
  assert.equal(big.confidence,'low');
  assert.ok(big.qualityRisk.includes('100 representative prompts'));
});
