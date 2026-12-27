import {ALL_MODELS,TASKS} from './models.js';
import type {CatalogModel,Quality,Task,Tier,WorkloadLine} from './models.js';
export interface ParsedWorkload { lines: WorkloadLine[]; inferred: string[]; }
export interface ValidationResult { ok: boolean; errors: string[]; }
export interface UnknownModel { name: string; tier: Tier; estimatedInput: number; estimatedOutput: number; note: string; }
// Deterministic plain-English intake. Also the fallback when the LLM endpoint
// is unavailable. Every field it guesses is listed in `inferred`.
const num=(s:string|undefined):number|null=>{ if(!s) return null; const m=String(s).replace(/,/g,'').match(/([\d.]+)\s*(k|m|million|thousand)?/i);
  if(!m) return null; let v=parseFloat(m[1]); const u=(m[2]||'').toLowerCase();
  if(u==='k'||u==='thousand')v*=1e3; if(u==='m'||u==='million')v*=1e6; return v; };
const ALIASES:Record<string,string>={'gpt-4':'gpt-5','gpt4':'gpt-5','chatgpt':'gpt-5','gpt-4o':'gpt-5','opus':'claude-opus-4-5','sonnet':'claude-sonnet-4-5','haiku':'claude-haiku-4-5','claude':'claude-sonnet-4-5','gemini pro':'gemini-3-pro','gemini flash':'gemini-3-flash','gemini':'gemini-3-flash','deepseek r1':'deepseek-reasoner','deepseek':'deepseek-chat','llama':'llama-3-3-70b','mistral':'mistral-medium'};
export function detectModel(text:unknown):CatalogModel|null{const t=' '+String(text||'').toLowerCase()+' ';
 const exact=[...ALL_MODELS].sort((a,b)=>b.name.length-a.name.length).find(m=>t.includes(m.name.toLowerCase().split(' (')[0])||t.includes(m.id.replaceAll('-',' ')));
 if(exact) return exact;
 for(const [a,id] of Object.entries(ALIASES).sort((x,y)=>y[0].length-x[0].length)) if(t.includes(a)) return ALL_MODELS.find(m=>m.id===id)??null;
 return ALL_MODELS.find(m=>t.includes(m.providerName.toLowerCase().split(' ')[0]!))||null;}
export function parseWorkload(text:unknown):ParsedWorkload{
  const t=' '+String(text||'').toLowerCase()+' '; const inferred:string[]=[];
  const model=detectModel(text);
  if(!model) inferred.push('modelId');
  const grab=(re:RegExp,label:string,def:number):number=>{const m=t.match(re); if(!m){inferred.push(label);return def;} return num(m[1])??def;};
  const requests=grab(/([\d.,]+\s*(?:k|m|million|thousand)?)\s*(?:requests|calls|queries|chats|conversations|tickets|messages)/,'requests',100000);
  const inputTokens=grab(/([\d.,]+\s*(?:k|m)?)\s*(?:input|prompt)\s*tokens/,'inputTokens',2000);
  const outputTokens=grab(/([\d.,]+\s*(?:k|m)?)\s*(?:output|completion)\s*tokens/,'outputTokens',500);
  const pct=(re:RegExp,label:string):number=>{const m=t.match(re); if(!m){inferred.push(label);return 0;} return Math.min(100,parseFloat(m[1]))/100;};
  const task:Task=/classif|extract|tagging/.test(t)?'classification':/summar/.test(t)?'summarisation':/\bcode\b|coding/.test(t)?'code':/\brag\b|retrieval/.test(t)?'rag':/agent/.test(t)?'agentic':'chat';
  const quality:Quality=/frontier|best quality|must stay/.test(t)?'frontier':/cheapest/.test(t)?'cheapest':'good';
  const lines:WorkloadLine[]=[{modelId:(model||ALL_MODELS[0]!).id,requests,inputTokens,outputTokens,task,quality,
    repeatedPrefixShare:/long system prompt|shared context/.test(t)?(inferred.push('repeatedPrefixShare'),0.6):pct(/([\d.]+)%[^.,]*?(?:repeated|prefix|cached|same prompt)/,'repeatedPrefixShare'),
    delayableShare:pct(/([\d.]+)%[^.,]*?(?:wait|delay|batch|overnight|24 ?h)/,'delayableShare'),
    easyShare:pct(/([\d.]+)%[^.,]*?(?:easy|simple)/,'easyShare')}];
  const ticket=t.match(/([\d.,]+\s*(?:k|m|million|thousand)?)\s*tickets/);
  if(ticket&&/nightly|tag/.test(t)&&num(ticket[1])!==requests){inferred.push('lines[1].inputTokens','lines[1].outputTokens');
    lines.push({modelId:(model||ALL_MODELS[0]!).id,requests:num(ticket[1])??0,inputTokens:1000,outputTokens:50,task:'classification',quality:'cheapest',repeatedPrefixShare:0,delayableShare:1,easyShare:0});}
  return {lines,inferred};
}
export function validateWorkload(data:unknown):ValidationResult{
  const errors:string[]=[];
  const d=data as {lines?:unknown[]}|null;
  if(!d||!Array.isArray(d.lines)||!d.lines.length) return {ok:false,errors:['lines must be a non-empty array']};
  (d.lines as Record<string,unknown>[]).forEach((l,i)=>{
    if(!ALL_MODELS.some(m=>m.id===l.modelId)) errors.push(`lines[${i}].modelId unknown`);
    for(const k of ['requests','inputTokens','outputTokens'] as const)
      if(!(Number(l[k])>=0)) errors.push(`lines[${i}].${k} must be >= 0`);
    for(const k of ['repeatedPrefixShare','delayableShare','easyShare'] as const)
      if(l[k]!=null&&!(Number(l[k])>=0&&Number(l[k])<=1)) errors.push(`lines[${i}].${k} must be 0..1`);
    if(!TASKS.includes(l.task as Task)) errors.push(`lines[${i}].task invalid`);
    if(!['frontier','good','cheapest'].includes(l.quality as string)) errors.push(`lines[${i}].quality invalid`);
  });
  return {ok:errors.length===0,errors};
}

// Unknown / latest model handling: user may name a model newer than our catalog.
// Infer its tier from naming signals, estimate current cost from tier median,
// and let the engine recommend the best optimised catalog alternative.
export function detectUnknownModel(text:unknown):UnknownModel|null{
  const t=String(text||'').toLowerCase();
  const m=t.match(/(gpt|claude|gemini|llama|mistral|deepseek|grok|qwen|command|nova|phi|sonar)[\s\-]?([a-z0-9.\-]*)\s*(pro|max|ultra|opus|reasoning|mini|nano|flash|haiku|lite|small|turbo)?/);
  if(!m) return null;
  const name=(m[1]+' '+(m[2]||'')+' '+(m[3]||'')).trim();
  const tier:Tier=/(pro|max|ultra|opus|reasoning)/.test(name)?3:/(mini|nano|flash|haiku|lite|small)/.test(name)?1:2;
  const peers=ALL_MODELS.filter(x=>x.tier===tier);
  const median=(a:number[]):number=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]!;
  return {name, tier, estimatedInput:median(peers.map(x=>x.input)), estimatedOutput:median(peers.map(x=>x.output)),
    note:'Model not in catalog yet — tier and price estimated from similar models; recommendation searches full catalog.'};
}
