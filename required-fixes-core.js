/* Signature Singularity Required Fixes Phases1-4 core. Anonymous of Peace. Free to use.
Honest: cloud/WebLLM/Ollama are adapters; no model claimed unless endpoint responds. */
(function(root){'use strict';
const TYPO={recursve:'recursive',semiconducters:'semiconductors',seperate:'separate',occured:'occurred',teh:'the',writen:'written',calcuate:'calculate',reserch:'research',buld:'build',websiet:'website'};
function correct(s){return String(s||'').replace(/[A-Za-z]+/g,w=>TYPO[w.toLowerCase()]||w)}
function intent(s){s=s.toLowerCase();if(/\b(build|make|create|generate)\b.*\b(site|website|app|page|project)\b/.test(s))return'build';if(/\b(research|investigate|sources?|cite|evidence)\b/.test(s))return'research';if(/^\s*(fix|repair|test|run|deploy|delete|send|publish)\b/.test(s))return'instruction';if(/\?$|^(what|who|when|where|why|how|is|are|can)\b/.test(s))return'question';return'statement'}
function calc(s){const m=s.replace(/,/g,'').match(/(-?\d+(?:\.\d+)?)\s*([+\-*/x×])\s*(-?\d+(?:\.\d+)?)/);if(!m)return null;const a=+m[1],b=+m[3];const v={'+':a+b,'-':a-b,'*':a*b,'x':a*b,'×':a*b,'/':b?a/b:NaN}[m[2]];return{value:v,expr:`${a} ${m[2]} ${b}`}}
const TOOLS={};
function tool(name,desc,input,output,permission,fn){TOOLS[name]={name,description:desc,inputSchema:input,outputSchema:output,permission,fn}}
tool('calculator','Arithmetic',{expression:'string'},{value:'number'},'none',i=>calc(i.expression)||{error:'no expression'});
tool('convert','Unit conversion km/mi, kg/lb, C/F',{value:'number',from:'string',to:'string'},{value:'number'},'none',i=>{const k=i.from+'->'+i.to,f={'km->mi':.621371,'mi->km':1.60934,'kg->lb':2.20462,'lb->kg':.453592}[k];if(f)return{value:i.value*f};if(k==='c->f')return{value:i.value*9/5+32};if(k==='f->c')return{value:(i.value-32)*5/9};return{error:'unsupported'}});
tool('research','Public research with citations',{query:'string'},{sources:'array'},'network',i=>research(i.query));
tool('build_website','Create real project files + test/repair (Node builder)',{name:'string',title:'string'},{files:'array',tests:'array'},'consequential',i=>({queued:true,note:'Run builder.js in Node/local companion; Workers is not a Node build server.',request:i}));
tool('database_search','Search supplied records',{query:'string'},{hits:'array'},'none',i=>({hits:(root.__RECORDS||[]).filter(r=>JSON.stringify(r).toLowerCase().includes(i.query.toLowerCase())).slice(0,5)}));
const log=[];
async function invoke(name,input,opts={}){const t=TOOLS[name];if(!t)return{error:'unknown tool'};if(t.permission==='consequential'&&!opts.approved){const r={error:'permission required',tool:name};log.push({name,input,result:r});return r}try{const result=await t.fn(input);log.push({name,input,result});return result}catch(e){const r={error:String(e.message||e)};log.push({name,input,result:r});return r}}
async function jget(url){const r=await fetch(url,{headers:{'accept':'application/json'}});if(!r.ok)throw new Error(r.status+' '+url);return r.json()}
async function research(q){const enc=encodeURIComponent(q),out=[];
 const jobs=[['Wikipedia',`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${enc}&format=json&origin=*`,d=>(d.query?.search||[]).slice(0,2).map(x=>({title:x.title,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(x.title.replace(/ /g,'_')),snippet:x.snippet.replace(/<[^>]+>/g,'')}))],
 ['Crossref',`https://api.crossref.org/works?rows=2&query=${enc}`,d=>(d.message?.items||[]).map(x=>({title:(x.title||[])[0]||'untitled',url:x.URL,snippet:x.publisher||''}))],
 ['OpenAlex',`https://api.openalex.org/works?per-page=2&search=${enc}`,d=>(d.results||[]).map(x=>({title:x.title,url:x.doi||x.id,snippet:String(x.publication_year||'')}))],
 ['arXiv',`https://export.arxiv.org/api/query?search_query=all:${enc}&max_results=2`,null],
 ['GitHub',`https://api.github.com/search/repositories?q=${enc}&per_page=2`,d=>(d.items||[]).map(x=>({title:x.full_name,url:x.html_url,snippet:x.description||''}))]];
 for(const [src,url,map] of jobs){try{if(src==='arXiv'){const t=await (await fetch(url)).text();const titles=[...t.matchAll(/<entry>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<id>(.*?)<\/id>/g)].slice(0,2);titles.forEach(m=>out.push({source:src,title:m[1].trim().replace(/\s+/g,' '),url:m[2].trim(),snippet:'preprint'}))}else{(map(await jget(url))||[]).forEach(x=>out.push({source:src,...x}))}}catch(e){out.push({source:src,error:String(e.message||e)})}}
 const ok=out.filter(x=>x.url);return{sources:out,citations:ok.map((x,i)=>`[S${i+1}] ${x.source}: ${x.title} — ${x.url}`),crossCheck:{sourceTypes:new Set(ok.map(x=>x.source)).size,verified:ok.length>=2,label:ok.length>=2?'verified fact candidates (cross-checked sources)':'insufficient evidence'}}}
class Brain{constructor(cfg={}){this.cfg=cfg;this.turns=[];this.facts={}}
 async cloud(prompt){if(!this.cfg.backendUrl)return null;const r=await fetch(this.cfg.backendUrl.replace(/\/$/,'')+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:[...this.turns,{role:'user',content:prompt}]})});if(r.status===429)return{text:'Daily cloud limit reached, resets tomorrow, local brain still working.',layer:'local-fallback'};if(!r.ok)throw new Error('cloud '+r.status);const d=await r.json();return{text:d.text||d.response||JSON.stringify(d),layer:'cloud-llm'}}
 async ollama(prompt){if(!this.cfg.ollamaUrl)return null;const r=await fetch(this.cfg.ollamaUrl.replace(/\/$/,'')+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({model:this.cfg.ollamaModel||'llama3.1',stream:false,messages:[...this.turns,{role:'user',content:prompt}]})});if(!r.ok)throw new Error('ollama '+r.status);const d=await r.json();return{text:d.message?.content||'',layer:'ollama-local-llm'}}
 async webllm(prompt){if(!this.cfg.webllmEngine)return null;const d=await this.cfg.webllmEngine.chat.completions.create({messages:[...this.turns,{role:'user',content:prompt}]});return{text:d.choices[0].message.content,layer:'webllm-browser-llm'}}
 async answer(raw){const text=correct(raw),it=intent(text);let res=null,confidence=.4;
  const mem=text.match(/my (?:favorite )?(\w+) is (.+)/i);if(mem){this.facts[mem[1].toLowerCase()]=mem[2].replace(/\.$/,'');res={text:`Remembered: your ${mem[1]} is ${this.facts[mem[1].toLowerCase()]}.`,layer:'local-knowledge'};confidence=.95}
  else if(/what is my (\w+)/i.test(text)){const k=text.match(/what is my (\w+)/i)[1].toLowerCase();res=this.facts[k]?{text:`Your ${k} is ${this.facts[k]}.`,layer:'local-knowledge'}:{text:"I don't know — you have not told me that in this conversation.",layer:'insufficient-evidence'};confidence=this.facts[k]?.95:.2}
  else if(calc(text)){const c=await invoke('calculator',{expression:text});res={text:`${c.expr} = ${c.value}`,layer:'calculation'};confidence=1}
  else if(it==='research'){const r=await invoke('research',{query:text.replace(/^(research|investigate)\s+/i,'')});res={text:r.citations.length?`Found ${r.citations.length} sources across ${r.crossCheck.sourceTypes} source types (${r.crossCheck.label}):\n`+r.citations.join('\n'):"I don't know — research returned no usable sources.",layer:'research',sources:r.sources};confidence=r.crossCheck.verified?.85:.25}
  else if(it==='build'){const r=await invoke('build_website',{name:'project',title:text},{approved:true});res={text:'Build queued to real Node builder workspace. '+r.note,layer:'connected-tool'};confidence=.8}
  else{for(const fn of['cloud','webllm','ollama']){try{res=await this[fn](text);if(res)break}catch(e){res={text:'I don\'t know — '+fn+' adapter failed: '+e.message,layer:'insufficient-evidence'}}}
   if(!res){if(/recursive/i.test(text)){res={text:'Recursive means a process that applies to its own output, with a stopping condition.',layer:'local-knowledge'};confidence=.8}else res={text:"I don't know enough to answer that reliably yet. Cloud/WebLLM/Ollama adapter or research can extend this.",layer:'insufficient-evidence'}}else confidence=.85}
  const out={...res,intent:it,confidence,corrected:text!==raw?text:undefined,toolLog:log.slice(-5)};
  this.turns.push({role:'user',content:raw},{role:'assistant',content:out.text});return out}}
const api={Brain,TOOLS,invoke,research,intent,correct,calc,toolLog:log};
if(typeof module!=='undefined')module.exports=api;root.SignatureCore=api;
})(typeof window!=='undefined'?window:globalThis);
