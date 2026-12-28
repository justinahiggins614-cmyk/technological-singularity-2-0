/* AI Brain wave 2 — Shared Brain Vault, Unified Agent Memory, connectors,
   pricing/auth, research library. Original implementation from public
   patterns (sources in research.json); no copied content/branding/promo.
   On-device only; hosted memory/API NOT deployed, labeled plainly.
   By Anonymous of Peace. Free to use. */
(function(){'use strict';
var $=function(id){return document.getElementById(id);};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
function dl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function dlText(name,text,type){dl(name,new Blob([text],{type:type||'text/plain'}));}
/* store-only ZIP writer (no compression library needed) */
var CRC=genCrc();function genCrc(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;}
function crc32(bytes){var c=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)c=CRC[(c^bytes[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zip(files){var enc=new TextEncoder(),parts=[],central=[],off=0;
 Object.keys(files).forEach(function(name){var nb=enc.encode(name),data=enc.encode(files[name]),crc=crc32(data);
  var h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(10,0x21,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);
  parts.push(new Uint8Array(h.buffer),nb,data);
  var c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(14,0x21,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
  central.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+data.length;});
 var cdSize=central.reduce(function(s,p){return s+p.length;},0),e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,Object.keys(files).length,true);e.setUint16(10,Object.keys(files).length,true);
 e.setUint32(12,cdSize,true);e.setUint32(16,off,true);
 return new Blob(parts.concat(central,[new Uint8Array(e.buffer)]),{type:'application/zip'});}

/* ---------- Shared Brain Vault: interview -> markdown vault ZIP ---------- */
function vaultFiles(v){var f={},name=v.name||'Owner',today=new Date().toISOString().slice(0,10);
 var tools=(v.tools||[]).join(', ')||'any AI tool that reads markdown';
 f['README.md']='# Shared Brain Vault\n\nOne brain every AI tool reads. Plain markdown, vendor-agnostic: no tool owns this memory, you do.\nOwner: '+name+'\nCreated: '+today+'\nTools: '+tools+'\n\nStart: point any AI at AGENTS.md, then ask it to interview you and fill the seed notes. Open the folder in any markdown editor (graph view optional) to read/edit as a human.\nSync: keep this folder in a private Git repo (see System/github-sync.md). Never put passwords, keys or tokens in the vault.\n';
 f['AGENTS.md']='# AGENTS.md — rules every AI follows in this vault\n\n1. Read hot.md + index.md before guessing. Read the relevant project note before working.\n2. Write back what should outlive the session: decisions, state, next step, evidence. Append to log.md; never rewrite the owner\'s own notes.\n3. Rules in Personal/rules.md are human-gated: propose changes, never edit directly.\n4. Cite the note you used. Mark guesses as guesses. Dates on everything.\n5. No secrets in the vault. No private data about other people beyond what the owner wrote.\n6. Pick up where the last tool left off: check Projects/*/state.md first.\n';
 ['CLAUDE.md','GEMINI.md','GROK.md','CHATGPT.md','CURSOR.md'].forEach(function(n){f[n]='Read and follow AGENTS.md in this folder. It is the one rulebook for every AI tool.\n';});
 f['hot.md']='# Hot — live right now\n\nUpdated: '+today+'\nFocus: '+(v.focus||'(interview fills this)')+'\n';
 f['index.md']='# Index\n\n- [[hot]] live focus\n- [[log]] append-only history\n- Personal/ who, preferences, rules\n- Business/ work, offers, contacts\n- Projects/ one folder per project: dashboard, state, decisions, learnings\n- System/ templates, sync guide, memory API spec\n';
 f['log.md']='# Log (append-only)\n\n- '+today+' vault created by interview builder.\n';
 f['Personal/who-i-am.md']='# Who I am\n\nName: '+name+'\nRole: '+(v.role||'')+'\n'+(v.about||'')+'\n';
 f['Personal/preferences.md']='# Working preferences\n\n'+(v.prefs||'- (interview fills this)')+'\n';
 f['Personal/rules.md']='# Rules (human-gated — AI proposes, owner approves)\n\n- '+(v.rules||'Be honest about limits; show proof; never invent facts.')+'\n';
 f['Business/overview.md']='# Business overview\n\n'+(v.business||'(interview fills this)')+'\n';
 f['Business/contacts.md']='# Contacts\n\n| Name | Role | Notes |\n|---|---|---|\n';
 (v.projects||'First Project').split(/[,\n]/).map(function(s){return s.trim();}).filter(Boolean).forEach(function(p){
  var slug=p.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  f['Projects/'+slug+'/dashboard.md']='# '+p+'\n\nGoal: \nStatus: starting\nLinks: \n';
  f['Projects/'+slug+'/state.md']='# State — pick up here\n\nUpdated: '+today+'\nDone: vault created.\nNext: interview fills goal + first step.\nBlocked: nothing named yet.\n';
  f['Projects/'+slug+'/decisions.md']='# Decisions\n\n| Date | Decision | Why | Evidence |\n|---|---|---|---|\n';
  f['Projects/'+slug+'/learnings.md']='# Learnings\n\n- \n';});
 f['System/templates/note.md']='---\ndate: '+today+'\ntags: []\nsource: \n---\n# Title\n\n';
 f['System/templates/journal.md']='# Journal '+today+'\n\nDid: \nLearned: \nNext: \nEvidence: \n';
 f['System/github-sync.md']='# GitHub sync guide\n\n1. Create a PRIVATE repo (vault = your memory; never public by default).\n2. In this folder: git init, git add ., git commit, add the private remote, push.\n3. Before every push: scan for secrets (keys/tokens/passwords) — fail closed, do not push if found.\n4. Other devices/tools: clone the private repo, point the AI at AGENTS.md.\n5. Phone: any markdown/git app that can open the folder; or use the Brain page context pack.\n';
 f['System/memory-api.md']='# Unified agent memory API (spec — hosted version NOT deployed)\n\nPOST /memory {agent, project, tags[], text, evidence?} -> {id, stored}\nGET /memory?q=&project=&limit= -> ranked entries with scores + citations\nGET /context-pack?project=&q= -> markdown pack any AI reads to pick up where work left off\nDELETE /memory/:id (owner only)\nAuth: owner token in a secret store, never in the vault. Local demo on the Brain page implements the same shapes on-device.\n';
 f['vault.json']=JSON.stringify({name:'Shared Brain Vault',owner:name,created:today,tools:v.tools||[],folders:['Personal','Business','Projects','System'],rulebook:'AGENTS.md',honest:'Plain markdown you own. Hosted sync/API not deployed by Singularity; private Git sync is yours to run.'},null,1);
 return f;}
var lastVault=null;
function buildVault(){var tools=[];document.querySelectorAll('.vtool:checked').forEach(function(c){tools.push(c.value);});
 var v={name:$('vname').value,role:$('vrole').value,about:$('vabout').value,focus:$('vfocus').value,prefs:$('vprefs').value,rules:$('vrules').value,business:$('vbusiness').value,projects:$('vprojects').value,tools:tools};
 lastVault=vaultFiles(v);
 $('vaulttree').textContent=Object.keys(lastVault).sort().join('\n')+'\n\n'+Object.keys(lastVault).length+' files. Download the ZIP, unzip anywhere, point any AI at AGENTS.md.';
 try{localStorage.setItem('brain-vault-interview',JSON.stringify(v));}catch(e){}}
if($('buildvault')){$('buildvault').onclick=buildVault;
 $('dlvault').onclick=function(){if(!lastVault)buildVault();dl('shared-brain-vault.zip',zip(lastVault));};
 $('exportvault').onclick=function(){if(!lastVault)buildVault();dlText('shared-brain-vault.json',JSON.stringify(lastVault,null,1),'application/json');};
 $('importvault').onchange=function(){var file=this.files[0];if(!file)return;file.text().then(function(t){try{var f=JSON.parse(t);
   if(!f['AGENTS.md'])throw new Error('no AGENTS.md');lastVault=f;$('vaulttree').textContent='Imported vault: '+Object.keys(f).length+' files\n'+Object.keys(f).sort().join('\n');}
  catch(e){$('vaulttree').textContent='Import failed: '+e.message+' — expected vault JSON exported from this page.';}});};}

/* ---------- Unified Agent Memory demo (on-device) ---------- */
var MEMKEY='brain-unified-memory-v1';
function memLoad(){try{return JSON.parse(localStorage.getItem(MEMKEY)||'null');}catch(e){return null;}}
var memory=memLoad()||[
 {id:'m1',agent:'Solver',project:'Singularity',tags:['brain','vault'],text:'Brain wave 2: shared vault + unified memory live in /brain/ original+2.0.',date:'2026-12-28'},
 {id:'m2',agent:'Maker',project:'Websites',tags:['types','design'],text:'453 website types, top-notch visual standard, always better on 2.0.',date:'2026-12-27'},
 {id:'m3',agent:'ELF',project:'Legal',tags:['legal-only'],text:'ELF stays legal-only; profession ELFs are separate specialists.',date:'2026-12-27'}];
function memSave(){try{localStorage.setItem(MEMKEY,JSON.stringify(memory.slice(-500)));}catch(e){}}
function relevance(q,e){var words=q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),hay=(e.agent+' '+e.project+' '+e.tags.join(' ')+' '+e.text).toLowerCase(),s=0;
 words.forEach(function(w){if(hay.indexOf(w)>-1)s+=e.tags.join(' ').toLowerCase().indexOf(w)>-1?3:1;});return s;}
function renderMem(list){$('memlist').innerHTML=(list||memory).slice().reverse().map(function(e){
 return '<div class="item"><span class="pill live">'+esc(e.agent)+'</span> <b>'+esc(e.project)+'</b> <span class="muted small">'+esc(e.date)+' · '+esc(e.tags.join(', '))+(e.score!=null?' · relevance '+e.score:'')+'</span><p class="small">'+esc(e.text)+'</p></div>';}).join('')||'<p class="muted">No entries match.</p>';}
if($('memlist')){renderMem();
 $('addmem').onclick=function(){var text=$('memtext').value.trim();if(!text)return;
  memory.push({id:'m'+Date.now(),agent:$('memagent').value||'Agent',project:$('memproject').value||'General',
   tags:$('memtags').value.split(',').map(function(s){return s.trim();}).filter(Boolean),text:text,date:new Date().toISOString().slice(0,10)});
  memSave();renderMem();$('memtext').value='';};
 $('searchmem').onclick=function(){var q=$('memq').value;
  renderMem(memory.map(function(e){var c=Object.assign({},e);c.score=relevance(q,e);return c;}).filter(function(e){return e.score>0;}).sort(function(a,b){return b.score-a.score;}));};
 $('contextpack').onclick=function(){var q=$('memq').value||'current work';
  var ranked=memory.map(function(e){var c=Object.assign({},e);c.score=relevance(q,e);return c;}).sort(function(a,b){return b.score-a.score;}).slice(0,8);
  var pack='# Context pack — pick up where work left off\nQuery: '+q+'\nGenerated: '+new Date().toISOString()+'\nRules: cite entries used; mark guesses; write back decisions + next step; no secrets.\n\n'+
   ranked.map(function(e){return '- ['+e.agent+' · '+e.project+' · '+e.date+' · relevance '+e.score+'] '+e.text+' (tags: '+e.tags.join(', ')+')';}).join('\n')+
   '\n\nNext step for the receiving AI: state what you picked up, do the next useful step, then store what changed back into memory.';
  $('packout').value=pack;};
 $('copypack').onclick=function(){if(!$('packout').value)$('contextpack').click();
  if(navigator.clipboard)navigator.clipboard.writeText($('packout').value);$('packout').select();};
 $('dlpack').onclick=function(){if(!$('packout').value)$('contextpack').click();dlText('context-pack.md',$('packout').value);};
 $('forgetmem').onclick=function(){memory=[];memSave();renderMem();};}

/* ---------- Pricing / auth calculator (honest estimates) ---------- */
if($('pricecalc')){$('pricecalc').onclick=function(){
 var sub=+$('psub').value||0,tasks=+$('ptasks').value||0,intok=+$('pin').value||0,outtok=+$('pout').value||0,
     inrate=+$('pinrate').value||0,outrate=+$('poutrate').value||0,cache=Math.min(100,Math.max(0,+$('pcache').value||0))/100;
 var perTask=(intok*(1-cache)+intok*cache*0.1)/1e6*inrate+outtok/1e6*outrate;
 var monthly=perTask*tasks*30,breakeven=perTask>0?Math.ceil(sub/perTask/30):0;
 $('priceout').textContent='Estimate only — your rates, your numbers; check the provider page before switching.\n'+
  'API cost per task: $'+perTask.toFixed(4)+'\nAPI monthly ('+tasks+' tasks/day): $'+monthly.toFixed(2)+'\n'+
  'Subscription: $'+sub.toFixed(2)+'/month (capped allowance, sign-in/OAuth, interactive use)\n'+
  'Break-even: about '+breakeven+' tasks/day at these rates.\n'+
  (monthly<sub?'At this volume API pay-per-token estimates cheaper; light use wins on API.':'At this volume the subscription estimates cheaper; heavy all-day use wins on a seat.')+
  '\nWatch: output/reasoning tokens usually cost several times input; cache reads cut repeated-context cost hard; batch can halve non-urgent work; API needs key care + rate-limit handling; seats forbid some headless automation. Never paste keys into chat or the vault.';};}

/* ---------- Research library + connectors (fetch research.json) ---------- */
function card(r){return '<div class="item"><span class="pill '+(r.status==='live'?'live':'research')+'">'+esc(r.status)+'</span> <b>'+esc(r.title)+'</b>'+
 '<p class="small muted">'+esc(r.pattern)+'</p><p class="small">Made: '+esc(r.made)+'</p>'+
 (r.source?'<p class="small">Source: <a href="'+esc(r.source)+'">'+esc(r.source)+'</a></p>':'')+'</div>';}
fetch('research.json').then(function(r){return r.json();}).then(function(d){
 window.__brainResearch=d;
 if($('researchlist'))$('researchlist').innerHTML=d.records.map(card).join('');
 if($('connectorlist'))$('connectorlist').innerHTML=d.connectors.map(card).join('');
 if($('recipelist'))$('recipelist').innerHTML=d.recipes.map(card).join('');
 if($('researchcount'))$('researchcount').textContent=d.records.length+' research records · '+d.connectors.length+' connector/plugin/artifact records · '+d.recipes.length+' automation recipes · '+d.pricing.length+' pricing/auth records';
 if($('pricinglist'))$('pricinglist').innerHTML=d.pricing.map(card).join('');
}).catch(function(){if($('researchlist'))$('researchlist').textContent='Research records file did not load (offline?). Records also live in the Brain database.';});
if($('researchsearch')){$('researchsearch').onclick=function(){var q=$('researchq').value.toLowerCase(),d=window.__brainResearch;if(!d)return;
 var all=d.records.concat(d.connectors,d.recipes,d.pricing);
 $('researchlist').innerHTML=all.filter(function(r){return (r.title+' '+r.pattern+' '+r.made).toLowerCase().indexOf(q)>-1;}).map(card).join('')||'<p class="muted">No records match.</p>';};}

/* wave-2 graph nodes mini-map */
var cv=$('wave2graph');if(cv){var ctx=cv.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches,t=0;
 var N=[['BRAIN',30],['Vault',18],['Memory',18],['Connectors',14],['Pricing',12],['Research',16],['Context pack',14],['Maker',14],['Solver',16]];
 (function draw(){var W=cv.width,H=cv.height;ctx.clearRect(0,0,W,H);var cx=W/2,cy=H/2;
  N.slice(1).forEach(function(n,i){var a=i/(N.length-1)*Math.PI*2+(RM?0:t*.004),x=cx+Math.cos(a)*W*.36,y=cy+Math.sin(a)*H*.36;
   ctx.strokeStyle='rgba(103,232,249,.4)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();
   ctx.fillStyle='#f5c451';ctx.beginPath();ctx.arc(x,y,n[1]/2+4,0,7);ctx.fill();
   ctx.fillStyle='#eef3ff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(n[0],x,y-n[1]/2-8);});
  ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(cx,cy,30,0,7);ctx.fill();
  ctx.fillStyle='#050d24';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('BRAIN',cx,cy+5);
  if(!RM){t++;requestAnimationFrame(draw);}})();}
})();
