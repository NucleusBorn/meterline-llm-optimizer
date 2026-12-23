import {ALL_MODELS,TASKS} from './models.js';
// Deterministic plain-English intake. Also the fallback when the LLM endpoint
// is unavailable. Every field it guesses is listed in `inferred`.
const num=s=>{ if(!s) return null; const m=String(s).replace(/,/g,'').match(/([\d.]+)\s*(k|m|million|thousand)?/i);
  if(!m) return null; let v=parseFloat(m[1]); const u=(m[2]||'').toLowerCase();
  if(u==='k'||u==='thousand')v*=1e3; if(u==='m'||u==='million')v*=1e6; return v; };
export function parseWorkload(text){
  const t=' '+String(text||'').toLowerCase()+' '; const inferred=[];
  const model=ALL_MODELS.find(m=>t.includes(m.name.toLowerCase().split(' (')[0])||t.includes(m.id.replaceAll('-',' '))
      ||t.includes(m.name.toLowerCase().split(' ').slice(0,2).join(' ')))
    || ALL_MODELS.find(m=>t.includes(m.providerName.toLowerCase().split(' ')[0]));
  if(!model) inferred.push('modelId');
  const grab=(re,label,def)=>{const m=t.match(re); if(!m){inferred.push(label);return def;} return num(m[1]);};
  const requests=grab(/([\d.,]+\s*(?:k|m|million|thousand)?)\s*(?:requests|calls|queries)/,'requests',100000);
  const inputTokens=grab(/([\d.,]+\s*(?:k|m)?)\s*(?:input|prompt)\s*tokens/,'inputTokens',2000);
  const outputTokens=grab(/([\d.,]+\s*(?:k|m)?)\s*(?:output|completion)\s*tokens/,'outputTokens',500);
  const pct=(re,label)=>{const m=t.match(re); if(!m){inferred.push(label);return 0;} return Math.min(100,parseFloat(m[1]))/100;};
  const task=TASKS.find(x=>t.includes(x))||(/classif|extract/.test(t)?'classification':/summar/.test(t)?'summarisation':/code|coding/.test(t)?'code':/rag|retrieval/.test(t)?'rag':/agent/.test(t)?'agentic':'chat');
  const quality=/frontier|best quality|must stay/.test(t)?'frontier':/cheapest/.test(t)?'cheapest':'good';
  return {lines:[{modelId:(model||ALL_MODELS[0]).id,requests,inputTokens,outputTokens,task,quality,
    repeatedPrefixShare:pct(/([\d.]+)%[^.,]*?(?:repeated|prefix|cached|same prompt)/,'repeatedPrefixShare'),
    delayableShare:pct(/([\d.]+)%[^.,]*?(?:wait|delay|batch|overnight|24 ?h)/,'delayableShare'),
    easyShare:pct(/([\d.]+)%[^.,]*?(?:easy|simple)/,'easyShare')}],inferred};
}
export function validateWorkload(data){
  const errors=[];
  if(!data||!Array.isArray(data.lines)||!data.lines.length) return {ok:false,errors:['lines must be a non-empty array']};
  data.lines.forEach((l,i)=>{
    if(!ALL_MODELS.some(m=>m.id===l.modelId)) errors.push(`lines[${i}].modelId unknown`);
    for(const k of ['requests','inputTokens','outputTokens'])
      if(!(Number(l[k])>=0)) errors.push(`lines[${i}].${k} must be >= 0`);
    for(const k of ['repeatedPrefixShare','delayableShare','easyShare'])
      if(l[k]!=null&&!(Number(l[k])>=0&&Number(l[k])<=1)) errors.push(`lines[${i}].${k} must be 0..1`);
    if(!TASKS.includes(l.task)) errors.push(`lines[${i}].task invalid`);
    if(!['frontier','good','cheapest'].includes(l.quality)) errors.push(`lines[${i}].quality invalid`);
  });
  return {ok:errors.length===0,errors};
}
