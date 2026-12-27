import {PROVIDERS,ALL_MODELS,TASKS} from './src/models.js';
import {analyze,sharePayload} from './src/engine.js';
import {parseWorkload,validateWorkload,detectModel,detectUnknownModel} from './src/parser.js';
import type {WorkloadLine} from './src/models.js';
import type {Report,SharePayload} from './src/engine.js';
const $=<T extends HTMLElement=HTMLElement>(s:string):T=>document.querySelector(s) as T, esc=(s:unknown):string=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'} as Record<string,string>)[c]!), money=(v:number):string=>'$'+v.toLocaleString(undefined,{maximumFractionDigits:2});
let parsedLines:WorkloadLine[]|null; try{parsedLines=JSON.parse(localStorage.getItem('meterline-lines')||'null') as WorkloadLine[]|null}catch{parsedLines=null} let lines:WorkloadLine[]=parsedLines?.length?parsedLines:
 [{modelId:'claude-sonnet-4-5',requests:500000,inputTokens:2000,outputTokens:500,task:'chat',quality:'good',repeatedPrefixShare:.6,delayableShare:.3,easyShare:.4}];
const opts=(vals:readonly string[],cur:string):string=>vals.map(v=>`<option ${v===cur?'selected':''}>${v}</option>`).join('');
function render():void{
 $('#lines').innerHTML=lines.map((l,i)=>`<div class="line"><div class="grid">
 <label>Model<select data-i="${i}" data-k="modelId">${PROVIDERS.map(p=>`<optgroup label="${p.name}">${p.models.map(m=>`<option value="${m.id}" ${m.id===l.modelId?'selected':''}>${m.name} (${m.level})</option>`).join('')}</optgroup>`).join('')}</select></label>
 <label>Requests/month<input type="number" min="0" data-i="${i}" data-k="requests" value="${l.requests}"></label>
 <label>Avg input tokens<input type="number" min="0" data-i="${i}" data-k="inputTokens" value="${l.inputTokens}"></label>
 <label>Avg output tokens<input type="number" min="0" data-i="${i}" data-k="outputTokens" value="${l.outputTokens}"></label>
 <label>Task<select data-i="${i}" data-k="task">${opts(TASKS,l.task)}</select></label>
 <label>Quality<select data-i="${i}" data-k="quality">${opts(['frontier','good','cheapest'],l.quality)}</select></label>
 <label>Repeated prefix %<input type="number" min="0" max="100" data-i="${i}" data-k="repeatedPrefixShare" data-pct="1" value="${l.repeatedPrefixShare*100}"></label>
 <label>Can wait 24h %<input type="number" min="0" max="100" data-i="${i}" data-k="delayableShare" data-pct="1" value="${l.delayableShare*100}"></label>
 <label>Easy requests %<input type="number" min="0" max="100" data-i="${i}" data-k="easyShare" data-pct="1" value="${l.easyShare*100}"></label>
 </div><button data-dup="${i}">Duplicate</button> <button data-remove="${i}">Remove line</button></div>`).join('');
 document.querySelectorAll<HTMLInputElement|HTMLSelectElement>('[data-k]').forEach(el=>el.oninput=()=>{
   const v=el.dataset.pct?Number(el.value)/100:(el.type==='number'?Number(el.value):el.value);
   const line=lines[Number(el.dataset.i)]!; (line as unknown as Record<string,unknown>)[el.dataset.k!]=v; localStorage.setItem('meterline-lines',JSON.stringify(lines));});
 document.querySelectorAll<HTMLButtonElement>('[data-dup]').forEach(b=>b.onclick=()=>{lines.splice(Number(b.dataset.dup)+1,0,{...lines[Number(b.dataset.dup)]!});render();});
 document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(b=>b.onclick=()=>{lines.splice(Number(b.dataset.remove),1);render();});
}
$('#add').onclick=()=>{lines.push(lines[0]?{...lines[0]}:{modelId:'claude-sonnet-4-5',requests:100000,inputTokens:2000,outputTokens:500,task:'chat',quality:'good',repeatedPrefixShare:0,delayableShare:0,easyShare:0});render();};
$('#parse').onclick=async()=>{
  const text=$<HTMLTextAreaElement>('#intake').value; let data:{lines:WorkloadLine[];inferred?:string[];notice?:string;error?:string};
  try{const r=await fetch('/api/intake',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text})});
    data=await r.json() as typeof data; if(!r.ok) throw new Error(data.error);
  }catch{ data={...parseWorkload(text),notice:'Parsed locally — review inferred fields.'}; }
  if(!validateWorkload(data).ok){$('#notice').textContent='Could not parse that — please use the manual form.';return;}
  const det=detectModel(text); const unk=!det?detectUnknownModel(text):null;
  lines=data.lines; localStorage.setItem('meterline-lines',JSON.stringify(lines)); render();
  $('#notice').textContent=(unk?`🤖 Detected new model: ${unk.name} (tier ${unk.tier}, est. $${unk.estimatedInput}/$${unk.estimatedOutput} per 1M). ${unk.note} Detection only: calculation uses closest catalog model — check the form, then Calculate for best optimised alternative. `:det?`🤖 Detected model: ${det.name} (${det.providerName}). Hit Calculate and I'll search all providers for the best optimised alternative. `:'')+(data.notice||'Parsed.')+(data.inferred?.length?` Inferred: ${data.inferred.join(', ')} — please check.`:'');
};
let lastReport:Report|null=null;
$('#calc').onclick=()=>{
  const r=analyze(lines,{committed:$<HTMLInputElement>('#committed').checked}); lastReport=r;
  const share=location.origin+location.pathname+'?r='+btoa(JSON.stringify(sharePayload(r))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  const max=Math.max(1,...Object.values(r.levers));
  $('#results').hidden=false; $('#lead').hidden=false;
  $('#results').innerHTML=`<h2>Results</h2>
   <p>Current <span class="big">${money(r.current)}/mo</span> → Optimised <span class="big">${money(r.optimised)}/mo</span></p>
   <p><strong>Annual savings: ${money(r.annualSavings)} (${r.current?Math.round((r.current-r.optimised)/r.current*100):0}% reduction)</strong></p><h3>Spending forecast (estimate)</h3><p>Optimised: 3mo ${money(r.optimised*3)} · 6mo ${money(r.optimised*6)} · 12mo ${money(r.optimised*12)} at current volume. What-if: <label>Volume change <input type=range id=whatif min=-50 max=200 value=0> <span id=whatifVal>0%</span></label> <span id=whatifOut></span></p><button onclick='window.print()'>Export PDF (print)</button>
   ${r.verdict==='high'?'<p><strong>Saving over $1,000/mo — talk to Meterline to lock this in.</strong></p>':''}
   ${r.verdict==='efficient'?'<p>Honestly, you are already efficient — savings under $50/mo. Sign up for price-drop alerts instead.</p>':''}
   ${r.rows.map(row=>`<p>${row.currentModel} ${money(row.currentCost)} → ${row.recommendedModel} ${money(row.optimisedCost)} — saves ${money(row.savings)}. ${row.reason}<br>
     Confidence: ${row.recommendedModel===row.currentModel?'High — no model change':'Medium — same quality tier, verify on your eval set'}. Quality risk: ${row.recommendedModel===row.currentModel?'Low':'Possible output differences on hard cases'}. Test before switching: run 100 representative prompts on both models, compare quality + cost, then roll out 10% traffic. Assumptions: prices checked 2026-12-23, shares as entered.<br>Top 3: ${row.top3.map(m=>`${m.name} ${money(m.cost)} (tier ${m.tier}, ${m.tradeoff})`).join(' · ')}</p>`).join('')}
   <h3>Savings by lever</h3>${Object.entries(r.levers).map(([k,v])=>`<div class="barRow"><span>${k}</span><div class="bar" style="width:${Math.max(0,v/max*100)}%"></div><span>${money(v)}</span></div>`).join('')}
   <p>Levers apply in order downgrade → caching → batch → routing → committed, each on the remaining cost, so nothing is double-counted.</p>
   <label>Shareable report URL (no email/company)<input readonly value="${share}"></label>`;
  $('#results').scrollIntoView();
 const w=document.querySelector<HTMLInputElement>('#whatif'); if(w) w.oninput=()=>{const f=1+Number(w.value)/100;document.querySelector('#whatifVal')!.textContent=w.value+'%';document.querySelector('#whatifOut')!.textContent=`→ optimised ${money(r.optimised*f)}/mo, saving ${money((r.current-r.optimised)*f)}/mo`;};
};
$<HTMLFormElement>('#leadForm').onsubmit=async e=>{e.preventDefault();
  const body:Record<string,unknown>=Object.fromEntries(new FormData(e.target as HTMLFormElement)); body.report=lastReport?sharePayload(lastReport):null;
  localStorage.setItem('meterline-lead',JSON.stringify(body));
  try{const r=await fetch('/api/lead',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({})) as {stored?:string;emailSent?:boolean};
    $('#leadMsg').textContent=!r.ok?'Saved locally; server rejected it, check email.'
      :j.emailSent?'Saved — report emailed to you.'
      :j.stored&&j.stored!=='memory'?'Saved — report recorded.'
      :'Saved for this session (durable storage/email not configured on this deployment).';
  }catch{$('#leadMsg').textContent='Saved locally (backend unreachable in static preview).';}
};
const shared=new URLSearchParams(location.search).get('r');
if(shared){try{const d=JSON.parse(atob(shared.replaceAll('-','+').replaceAll('_','/'))) as SharePayload;
  $('#results').hidden=false;
  $('#results').innerHTML=`<h2>Shared report</h2><p>Current ${money(d.current)}/mo → Optimised ${money(d.optimised)}/mo, saving ${money(d.savings)}/mo.</p>`+
   d.rows.map(r=>`<p>${esc(r.from)} → ${esc(r.to)}: ${money(r.currentCost)} → ${money(r.optimisedCost)}</p>`).join('');
}catch{}}
render();

$('#sample').onclick=()=>{$<HTMLTextAreaElement>('#intake').value='500k requests a month on Claude Sonnet for chat, 2000 input tokens, 500 output tokens, 60% repeated prefix, 30% can wait for batch, 40% easy';$('#parse').click();setTimeout(()=>$('#calc').click(),600);};
