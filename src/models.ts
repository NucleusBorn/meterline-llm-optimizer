// Prices are USD per 1M tokens, checked 2026-12-28. See PRICING_SOURCES.md.
export type Tier = 1 | 2 | 3;
export type Level = 'flagship' | 'mid' | 'small';
export type Task = 'chat' | 'classification' | 'summarisation' | 'code' | 'rag' | 'agentic';
export type Quality = 'frontier' | 'good' | 'cheapest';
export interface Model { id: string; name: string; level: Level; tier: Tier; input: number; output: number; cacheRead: number; batchDiscount: number; }
export interface Provider { id: string; name: string; source: string; models: Model[]; }
export interface CatalogModel extends Model { provider: string; providerName: string; source: string; }
export interface WorkloadLine { modelId: string; requests: number; inputTokens: number; outputTokens: number; task: Task; quality: Quality; repeatedPrefixShare: number; delayableShare: number; easyShare: number; }
export const PROVIDERS: Provider[] = [
 {id:'openai',name:'OpenAI',source:'https://openai.com/api/pricing/',models:[
  {id:'gpt-5',name:'GPT-5',level:'flagship',tier:3,input:1.25,output:10,cacheRead:0.125,batchDiscount:0.5},
  {id:'gpt-5-mini',name:'GPT-5 mini',level:'mid',tier:2,input:0.25,output:2,cacheRead:0.025,batchDiscount:0.5},
  {id:'gpt-5-nano',name:'GPT-5 nano',level:'small',tier:1,input:0.05,output:0.4,cacheRead:0.005,batchDiscount:0.5}]},
 {id:'anthropic',name:'Anthropic',source:'https://www.anthropic.com/pricing',models:[
  {id:'claude-opus-4-5',name:'Claude Opus 4.5',level:'flagship',tier:3,input:5,output:25,cacheRead:0.5,batchDiscount:0.5},
  {id:'claude-sonnet-4-5',name:'Claude Sonnet 4.5',level:'mid',tier:2,input:3,output:15,cacheRead:0.3,batchDiscount:0.5},
  {id:'claude-haiku-4-5',name:'Claude Haiku 4.5',level:'small',tier:1,input:1,output:5,cacheRead:0.1,batchDiscount:0.5}]},
 {id:'google',name:'Google (Gemini)',source:'https://ai.google.dev/gemini-api/docs/pricing',models:[
  {id:'gemini-3-pro',name:'Gemini 3 Pro',level:'flagship',tier:3,input:2,output:12,cacheRead:0.2,batchDiscount:0.5},
  {id:'gemini-3-flash',name:'Gemini 3 Flash',level:'mid',tier:2,input:0.5,output:3,cacheRead:0.05,batchDiscount:0.5},
  {id:'gemini-2-5-flash-lite',name:'Gemini 2.5 Flash-Lite',level:'small',tier:1,input:0.1,output:0.4,cacheRead:0.01,batchDiscount:0.5}]},
 {id:'mistral',name:'Mistral',source:'https://mistral.ai/pricing',models:[
  {id:'mistral-large',name:'Mistral Large 3',level:'flagship',tier:2,input:0.5,output:1.5,cacheRead:0.05,batchDiscount:0.5},
  {id:'mistral-medium',name:'Mistral Medium 3.5',level:'mid',tier:2,input:1.5,output:7.5,cacheRead:0.15,batchDiscount:0.5},
  {id:'mistral-small',name:'Mistral Small 4',level:'small',tier:1,input:0.15,output:0.6,cacheRead:0.015,batchDiscount:0.5}]},
 {id:'deepseek',name:'DeepSeek',source:'https://api-docs.deepseek.com/quick_start/pricing',models:[
  {id:'deepseek-reasoner',name:'DeepSeek V4 Pro (peak)',level:'flagship',tier:3,input:1.32,output:3.96,cacheRead:0.044,batchDiscount:0},
  {id:'deepseek-chat',name:'DeepSeek V4.1 Flash (peak)',level:'mid',tier:2,input:0.3,output:1.2,cacheRead:0.006,batchDiscount:0},
  {id:'deepseek-chat-offpeak',name:'DeepSeek V4.1 Flash (off-peak)',level:'small',tier:1,input:0.15,output:0.6,cacheRead:0.003,batchDiscount:0}]},
 {id:'groq',name:'Groq (open-weight Llama)',source:'https://groq.com/pricing/',models:[
  {id:'llama-4-maverick',name:'Llama 4 Maverick (Groq)',level:'flagship',tier:2,input:0.2,output:0.6,cacheRead:0.1,batchDiscount:0.5},
  {id:'llama-3-3-70b',name:'Llama 3.3 70B (Groq)',level:'mid',tier:2,input:0.59,output:0.79,cacheRead:0.295,batchDiscount:0.5},
  {id:'llama-3-1-8b',name:'Llama 3.1 8B (Groq)',level:'small',tier:1,input:0.05,output:0.08,cacheRead:0.025,batchDiscount:0.5}]},
];
// Tier is capability evidence, not provider marketing level: a provider 'flagship'
// can be tier 2 (Mistral Large 3, Llama 4 Maverick) if benchmarks do not show
// frontier equivalence. See MODEL_TIERS.md.
export const ALL_MODELS: CatalogModel[] = PROVIDERS.flatMap(p=>p.models.map(m=>({...m,provider:p.id,providerName:p.name,source:p.source})));
export const modelById = (id: string): CatalogModel | undefined => ALL_MODELS.find(m=>m.id===id);
export const TASKS: Task[] = ['chat','classification','summarisation','code','rag','agentic'];
// Minimum tier a task normally needs; quality requirement can raise it. See MODEL_TIERS.md.
export const TASK_MIN_TIER: Record<Task, Tier> = {chat:1,classification:1,summarisation:1,code:2,rag:2,agentic:3};
export const QUALITY_MIN_TIER: Record<Quality, Tier> = {frontier:3,good:2,cheapest:1};
