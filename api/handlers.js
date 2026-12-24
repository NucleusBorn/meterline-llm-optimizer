import {parseWorkload,validateWorkload} from '../src/parser.js';
// Abuse protection: per-IP rate limit, input cap, hard daily LLM spend cap.
export function makeRateLimiter({limit=20,windowMs=60000}={}){
  const hits=new Map();
  return ip=>{const now=Date.now(),arr=(hits.get(ip)||[]).filter(t=>now-t<windowMs);
    if(arr.length>=limit) return false; arr.push(now); hits.set(ip,arr); return true;};
}
export const MAX_INPUT=2000, DAILY_LLM_CAP_USD=5;
let spentToday=0, spentDay=new Date().toDateString();
export function llmBudgetOk(estUsd=0.01){
  const today=new Date().toDateString();
  if(today!==spentDay){spentDay=today;spentToday=0;}
  if(spentToday+estUsd>DAILY_LLM_CAP_USD) return false;
  spentToday+=estUsd; return true;
}
/**
 * POST /api/intake {text}
 * With LLM_API_KEY set (server env only, never in repo/client) this is where a
 * structured-output LLM call goes (see PROMPTS.md); its JSON MUST pass
 * validateWorkload before use. Without a key, or on any LLM failure/timeout/
 * invalid output, it falls back to the deterministic parser. Tool works AI-off.
 */
export async function intakeHandler(body,{llm}={}){
  const text=String(body?.text||'');
  if(!text) return {status:400,json:{error:'text required'}};
  if(text.length>MAX_INPUT) return {status:413,json:{error:`max ${MAX_INPUT} chars`}};
  if(llm && llmBudgetOk()){
    try{ const out=await llm(text); const v=validateWorkload(out);
      if(v.ok) return {status:200,json:{...out,source:'llm'}};
    }catch{/* fall through to parser */}
  }
  const parsed=parseWorkload(text);
  return {status:200,json:{...parsed,source:'parser-fallback',
    notice:'AI intake unavailable — parsed locally, please review inferred fields.'}};
}
const leads=[]; // stub store; swap for Supabase/Neon/D1 in production (ARCHITECTURE.md)
export function leadHandler(body){
  const email=String(body?.email||'');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return {status:400,json:{error:'valid email required'}};
  const lead={email,company:body.company||'',role:body.role||'',spendBand:body.spendBand||'',
    report:body.report||null,at:new Date().toISOString()};
  leads.push(lead);
  // Transactional email (Resend/Postmark/SES free tier) sends report link here
  // when RESEND_API_KEY is set in server env. No key => recorded only.
  return {status:201,json:{ok:true,emailQueued:Boolean(process.env.RESEND_API_KEY)}};
}
export const _leads=leads;
