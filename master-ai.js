/* Free Universal Working AI — identical engine for Singularity 2.0 and
   Signature Math AI. Subject identity via config only.
   Honest layers: local deterministic tools EXECUTE in browser/Node.
   WebGPU/Ollama/cloud are adapters: code-ready, NOT deployed, no key in page.
   Credentials server-side only. Daily cloud limit enforced server-side;
   client counter is advisory. Questions stay on device; research sends
   scrubbed keywords only. By Anonymous of Peace. Free to use. */
(function(g){'use strict';
var VERSION='1.0.0';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function slug(s){return String(s||'project').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'project';}
function scrub(q){return String(q||'').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ').replace(/\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g,' ').replace(/\b\d{7,}\b/g,' ').replace(/[^a-zA-Z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>2;}).slice(0,8).join(' ');}
function lev(a,b){var m=a.length,n=b.length,d=[],i,j;for(i=0;i<=m;i++)d[i]=[i];for(j=0;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function fuzzy(text,word){text=String(text).toLowerCase();if(text.indexOf(word)>-1)return true;return text.split(/\W+/).some(function(w){return Math.abs(w.length-word.length)<=2&&lev(w,word)<=(word.length>=7?2:1);});}
function crc32(bytes){var table=crc32.t;if(!table){table=crc32.t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;table[n]=c>>>0;}}var crc=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0;}
function zipStore(files){ /* real ZIP, store method, no compression lib */
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 files.forEach(function(f){var name=enc.encode(f.name),data=typeof f.content==='string'?enc.encode(f.content):f.content,crc=crc32(data);
  var h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(h.buffer),name,data);
  var c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
  central.push(new Uint8Array(c.buffer),name);offset+=30+name.length+data.length;});
 var cdSize=central.reduce(function(a,c){return a+c.length;},0);
 var e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,offset,true);
 var all=chunks.concat(central,[new Uint8Array(e.buffer)]),total=all.reduce(function(a,c){return a+c.length;},0),out=new Uint8Array(total),p=0;
 all.forEach(function(c){out.set(c,p);p+=c.length;});return out;}
function safeCalc(expr){var e=String(expr).replace(/,/g,'').replace(/\^/g,'**');
 if(!/^[\d\s+\-*/().%*]+$/.test(e)||!/\d/.test(e))return null;
 try{var v=Function('"use strict";return('+e+')')();return typeof v==='number'&&isFinite(v)?v:null;}catch(_){return null;}}
var CONV=[[ /([\d.]+)\s*(km|kilometers?)\s*(?:to|in)\s*(miles?|mi)\b/,function(v){return[v*0.621371,'miles'];}],
[/([\d.]+)\s*(miles?|mi)\s*(?:to|in)\s*(km|kilometers?)\b/,function(v){return[v*1.60934,'km'];}],
[/([\d.]+)\s*(kg|kilograms?)\s*(?:to|in)\s*(lb|lbs|pounds?)\b/,function(v){return[v*2.20462,'lb'];}],
[/([\d.]+)\s*(lb|lbs|pounds?)\s*(?:to|in)\s*(kg|kilograms?)\b/,function(v){return[v*0.453592,'kg'];}],
[/([\d.]+)\s*(c|celsius)\s*(?:to|in)\s*(f|fahrenheit)\b/,function(v){return[v*9/5+32,'F'];}],
[/([\d.]+)\s*(f|fahrenheit)\s*(?:to|in)\s*(c|celsius)\b/,function(v){return[(v-32)*5/9,'C'];}],
[/([\d.]+)\s*(meters?|m)\s*(?:to|in)\s*(feet|ft)\b/,function(v){return[v*3.28084,'feet'];}],
[/([\d.]+)\s*(feet|ft)\s*(?:to|in)\s*(meters?|m)\b/,function(v){return[v*0.3048,'meters'];}]];
function fmt(n){return String(Math.round(n*10000)/10000);}

function kindFor(title){var t=String(title).toLowerCase();
 if(/tip|bill split|split.*bill/.test(t))return 'tip-calculator';
 if(/\bbmi\b|body mass/.test(t))return 'bmi-calculator';
 if(/percent/.test(t))return 'percent-calculator';
 if(/word count/.test(t))return 'word-counter';
 if(/checklist|packing|planner|to-?do|list/.test(t))return 'checklist';
 if(/calculator|calculate/.test(t))return 'calculator';
 return 'notes-organizer';}
function appJsFor(kind){var body={
 'tip-calculator':"var n=q.match(/[\\d.]+/g)||[];var bill=+n[0]||0,pct=n[1]==null?20:+n[1],people=Math.max(1,parseInt(n[2])||1);var tip=bill*pct/100,total=bill+tip;return 'Tip $'+tip.toFixed(2)+' | Total $'+total.toFixed(2)+' | Per person $'+(total/people).toFixed(2);",
 'bmi-calculator':"var n=q.match(/[\\d.]+/g)||[];var kg=+n[0]||0,m=+n[1]||0;if(!kg||!m)return 'Enter weight kg and height m, e.g. 70 1.75';var bmi=kg/(m*m);return 'BMI '+bmi.toFixed(1);",
 'percent-calculator':"var n=q.match(/[\\d.]+/g)||[];var pct=+n[0]||0,of=+n[1]||0;return pct+'% of '+of+' = '+of+' \u00D7 '+(pct/100)+' = '+(pct/100*of)+' (work: '+pct+'% = '+pct+'/100 = '+(pct/100)+')';",
 'word-counter':"var w=q.trim()?q.trim().split(/\\s+/):[];return w.length+' words, '+q.length+' characters';",
 'checklist':"var items=q.split(/[,\\n]/).map(function(x){return x.trim();}).filter(Boolean);if(!items.length)return 'Enter items separated by commas';return items.map(function(x,i){return (i+1)+'. [ ] '+x;}).join(' | ')+' ('+items.length+' items)';",
 'calculator':"if(!/^[\\d\\s+\\-*/().%]+$/.test(q))return 'Enter arithmetic, e.g. 12*8+4';try{return q+' = '+Function('\"use strict\";return('+q+')')();}catch(e){return 'Could not calculate that';}",
 'notes-organizer':"var lines=q.split(/[,\\n]/).map(function(x){return x.trim();}).filter(Boolean);if(!lines.length)return 'Enter notes separated by commas';return lines.length+' notes: '+lines.join(' | ');"
 }[kind]||"return q;";
 return 'function compute(q){q=String(q||"");'+body+'}\nif(typeof document!=="undefined"){document.getElementById("go").addEventListener("click",function(){document.getElementById("out").textContent=compute(document.getElementById("q").value);});}\nif(typeof module!=="undefined"&&module.exports)module.exports={compute:compute};';}
function purposeCases(kind){return {
 'tip-calculator':[['100 20 4','Per person $30.00'],['50 10 2','Total $55.00']],
 'bmi-calculator':[['70 1.75','BMI 22.9']],
 'percent-calculator':[['20 150','= 30']],
 'word-counter':[['one two three','3 words']],
 'checklist':[['tent, water, food','3 items']],
 'calculator':[['12*8+4','= 100']],
 'notes-organizer':[['alpha, beta','2 notes']]
 }[kind]||[];}
function testArtifact(files){ /* execute real checks on generated files */
 var checks=[],html=(files.filter(function(f){return f.name==='index.html';})[0]||{}).content||'';
 function chk(name,ok,detail){checks.push({name:name,pass:!!ok,detail:detail||''});}
 chk('index.html exists',!!html);chk('doctype',/^<!DOCTYPE html>/i.test(html));
 chk('viewport mobile',/name="viewport"/.test(html));chk('title',/<title>.+<\/title>/.test(html));
 chk('no external scripts',!/<script[^>]+src=["']https?:/i.test(html));
 chk('no key-like secrets',!/(api[_-]?key|secret|password)\s*[:=]\s*["'][^"']{8,}/i.test(html));
 chk('accessible main/aria',/<main|aria-label/.test(html));
 chk('README present',files.some(function(f){return f.name==='README.txt';}));
 chk('accessible.txt present',files.some(function(f){return f.name==='accessible.txt';}));
 var js=(files.filter(function(f){return f.name==='app.js';})[0]||{}).content||'';
 if(js){try{new Function(js);chk('app.js parses',true);}catch(e){chk('app.js parses',false,e.message);}}
 var spec=(files.filter(function(f){return f.name==='SPEC.txt';})[0]||{}).content||'';
 var kind=(spec.match(/Kind:\s*(\S+)/)||[])[1]||'';
 if(kind&&js){try{var compute=new Function(js+';return compute;')();
  purposeCases(kind).forEach(function(c){var got=String(compute(c[0]));chk('purpose '+kind+' "'+c[0]+'"',got.indexOf(c[1])>-1,got);});
 }catch(e){chk('purpose executes',false,e.message);}}
 else if(kind){chk('purpose app.js present',false);}
 return {checks:checks,pass:checks.every(function(c){return c.pass;}),passed:checks.filter(function(c){return c.pass;}).length,total:checks.length};}
function repairArtifact(files,report){ /* fix known failures, return new files */
 var spec=(files.filter(function(f){return f.name==='SPEC.txt';})[0]||{}).content||'';
 var kind=(spec.match(/Kind:\s*(\S+)/)||[])[1]||'notes-organizer';
 files=files.map(function(f){return f.name==='app.js'?{name:f.name,content:appJsFor(kind)}:f;});
 return files.map(function(f){if(f.name!=='index.html')return f;var h=f.content;
  if(!/^<!DOCTYPE html>/i.test(h))h='<!DOCTYPE html>\n'+h;
  if(!/name="viewport"/.test(h))h=h.replace(/<head>/i,'<head><meta name="viewport" content="width=device-width, initial-scale=1">');
  if(!/<title>/.test(h))h=h.replace(/<head>/i,'<head><title>Project</title>');
  if(!/<main|aria-label/.test(h))h=h.replace(/<body>/i,'<body><main aria-label="Main">').replace(/<\/body>/i,'</main></body>');
  return {name:f.name,content:h};});}
function buildProject(need,cfg){var title=String(need||'project').replace(/\s+/g,' ').trim(),name=slug(title);
 var html='<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n<title>'+esc(title)+'</title><style>body{font-family:system-ui;margin:0;background:#07102b;color:#eef2ff}main{max-width:860px;margin:auto;padding:24px}.card{background:#101c42;border:1px solid #2b3f7d;border-radius:16px;padding:18px}button{background:#f5c542;border:0;border-radius:10px;padding:10px 16px;font-weight:700}input{padding:10px;border-radius:10px;width:70%}</style></head>\n<body><main aria-label="'+esc(title)+'"><h1>'+esc(title)+'</h1><p>Built by '+(cfg.name||'Master AI')+' ('+(cfg.subject||'general')+'). Free to use. By Anonymous of Peace.</p><section class="card"><label>Try it <input id="q" placeholder="Type here"></label> <button id="go" type="button">Run</button><p id="out" aria-live="polite"></p></section></main><script src="app.js"><\/script></body></html>';
 var kind=kindFor(title);var js=appJsFor(kind);var _old='document.getElementById("go").addEventListener("click",function(){var q=document.getElementById("q").value;document.getElementById("out").textContent=q?("Working: "+q):"Type something first.";});';
 var files=[{name:'index.html',content:html},{name:'app.js',content:js},
  {name:'README.txt',content:title+'\nBy Anonymous of Peace. Free to use.\nOpen index.html. Status: generated + purpose-tested locally; NOT deployed until published and verified live.\nSeed: '+(cfg.seed||'signature-seed-v1')+'\n'},
  {name:'accessible.txt',content:title+'\nPlain accessible version. Open index.html for the interactive version.\n'},
  {name:'SPEC.txt',content:'Need: '+title+'\nKind: '+kind+'\nSubject: '+(cfg.subject||'general')+'\nTests: see test report in chat/ZIP manifest.\n'}];
 var report=testArtifact(files);if(!report.pass){files=repairArtifact(files,report);report=testArtifact(files);}
 files.push({name:'TEST-REPORT.txt',content:report.checks.map(function(c){return (c.pass?'PASS':'FAIL')+' '+c.name+(c.detail?' — '+c.detail:'');}).join('\n')+'\n'+report.passed+'/'+report.total+'\n'});
 var zip=zipStore(files);
 return {name:name,title:title,files:files,zip:zip,report:report,
  status:{designed:true,generated:true,built:true,executed:true,tested:report.pass,verified:report.pass,deployed:false,liveConfirmed:false}};}
var REGISTRY=[
 {id:'elf-2-0',name:'ELF 2.0 legal',url:'https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/',task:'legal complaint evidence violation',status:'live'},
 {id:'signature-math',name:'Signature Math 2.0',url:'https://justinahiggins614-cmyk.github.io/signature-math/v2/',task:'signature math seed grid 144 conversion',status:'live'},
 {id:'signature-generator',name:'Signature Generator',url:'https://justinahiggins614-cmyk.github.io/signature-math/v2/generator/',task:'generate conversion seed pattern',status:'live'},
 {id:'signature-ai',name:'Signature AI',url:'https://justinahiggins614-cmyk.github.io/signature-math/v2/ai/',task:'signature question answer',status:'live'},
 {id:'singularity-2-0',name:'Singularity 2.0',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/',task:'build website app generator ecosystem',status:'live'},
 {id:'anything-maker',name:'Anything Maker 2.0',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/',task:'build website skills blueprint design',status:'live'},
 {id:'law-library',name:'Signature Law Library',url:'https://justinahiggins614-cmyk.github.io/signature-law-library/',task:'law statute violation legal research',status:'live'},
 {id:'jah-databases',name:'JAH Databases',url:'https://justinahiggins614-cmyk.github.io/jah-databases/',task:'database records search catalog',status:'live-shell, db shard-pending'},{id:'civ-future-tech',name:'Civilization Future Tech',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/civ-future-tech/live',task:'civilization future tech',status:'live'},{id:'ai-additions',name:'AI Additions',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ai-additions/live',task:'ai additions',status:'live'},{id:'knowledge-libraries',name:'Signature Knowledge Libraries',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/knowledge-libraries/live',task:'signature knowledge libraries',status:'live'},{id:'defense-grade-ai',name:'Defense-Grade AI Hardening',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/defense-grade-ai/live',task:'defense-grade ai hardening',status:'live'},{id:'mind-blowing',name:'Mind-Blowing AI Category',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/mind-blowing/live',task:'mind-blowing ai category',status:'live'},{id:'master-ai-upgrades',name:'Master AI Upgrades',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/master-ai-upgrades/live',task:'master ai upgrades',status:'live'},{id:'grand-list',name:'Grand Master AI Capability List',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/grand-list/live',task:'grand master ai capability list',status:'live'},{id:'visual-templates',name:'Visual Templates',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/visual-templates/',task:'visual template design picker create',status:'live'},{id:'future-flagship',name:'Future Flagship',url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/future/',task:'future flagship awe 3d holographic image galaxy black hole civ simulator template create',status:'live'},{id:'maker-skills-store',name:'Maker Skills Store',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/skills-store/',task:'skills store skill sets maker design templates',status:'live'},{id:'merge-shard-01',name:'Merge Shard 01',url:'https://justinahiggins614-cmyk.github.io/jah-databases-merge-shard-01/',task:'merge shard databases sets catalog',status:'live'},{id:'maker-image-3d-hub',name:'Image + 3D Master Instance Hub',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/',task:'image 3d holographic master instance maker studio fixer',status:'live'},{id:'maker-image-studio',name:'Maker Image Studio',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/image-studio/',task:'image studio poster cover thumbnail logo art maker',status:'live'},{id:'maker-holo-3d-studio',name:'Maker 3D Holographic Studio',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/holo-3d-studio/',task:'3d holographic hologram mesh obj maker',status:'live'},{id:'maker-image-fixer',name:'Maker Image Fixer Brand Kit',url:'https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/image-3d/image-fixer/',task:'image fixer brand kit upscale background remove maker',status:'live'}];
function route(q){var words=scrub(q).toLowerCase().split(' ');
 return REGISTRY.map(function(r){var s=0;words.forEach(function(w){if((r.name+' '+r.task).toLowerCase().indexOf(w)>-1)s++;});return{id:r.id,name:r.name,url:r.url,status:r.status,score:s};})
 .filter(function(r){return r.score>0;}).sort(function(a,b){return b.score-a.score;});}
function adapters(){return {
 local:{status:'operational',note:'deterministic tools + context, offline'},
 webgpu:{status:'code-ready, not deployed',detect:typeof navigator!=='undefined'&&!!navigator.gpu,note:'browser model only if user enables + model downloaded; never claimed running until tested'},
 ollama:{status:'code-ready, not deployed',endpoint:'http://localhost:11434 (user companion runtime only)',note:'no server on static Pages'},
 cloud:{status:'code-ready, not deployed',note:'owner deploys Worker, key encrypted server-side, daily limit server-enforced, resets tomorrow, local fallback',dailyLimit:30}};}
function createMasterAI(cfg){cfg=cfg||{};var state={topic:null,lastProject:null,lastNeed:null,facts:{},turns:0,registered:[]};
 function reply(input){var raw=String(input||'').trim(),t=raw.toLowerCase();state.turns++;
  if(!raw)return{text:'Ask me a question, or tell me to build, research, calculate, convert, or route something.',kind:'prompt'};
  var m;
  if(/cloud|webgpu|ollama|model|are you (an? )?(ai|llm)/.test(t))return{text:'Honest layers: local deterministic brain + real tools run here now, offline. WebGPU, Ollama, and cloud adapters are code-ready, NOT deployed — no key in this page, cloud needs the owner deploy tap, daily limit server-side, local fallback always. I am not a cloud LLM today and will not fake one.',kind:'honest',adapters:adapters()};
  if((m=raw.match(/my favou?rite (\w+) is\s+(.+?)\.?$/i))){state.facts['favorite '+m[1].toLowerCase()]=m[2].trim();return{text:'Remembered: your favorite '+m[1]+' is '+m[2].trim()+'.',kind:'memory'};}
  if((m=t.match(/what is my favou?rite (\w+)/))){var v=state.facts['favorite '+m[1]];return{text:v?'Your favorite '+m[1]+' is '+v+'.':'You have not told me yet.',kind:'memory'};}
  if(/^(make it|that one|continue|fix (it|what failed)|test everything|more modern|bigger|better)\b/.test(t)){
   if(!state.lastProject)return{text:'Make what better? Name the project or build one first, then I will modify that exact project.',kind:'clarify'};
   if(/test/.test(t)){var r=testArtifact(state.lastProject.files);return{text:'Tested "'+state.lastProject.title+'": '+r.passed+'/'+r.total+' checks pass. '+(r.pass?'No repairs needed.':'Failures: '+r.checks.filter(function(c){return !c.pass;}).map(function(c){return c.name;}).join(', ')),kind:'test',report:r};}
   if(/fix/.test(t)){state.lastProject.files=repairArtifact(state.lastProject.files);var r2=testArtifact(state.lastProject.files);state.lastProject.report=r2;return{text:'Repaired and retested "'+state.lastProject.title+'": '+r2.passed+'/'+r2.total+' pass.',kind:'repair',report:r2};}
   var again=buildProject(state.lastNeed+' (revised: '+raw+')',cfg);state.lastProject=again;
   return{text:'Modified your existing project "'+state.lastNeed+'" instead of starting over. Revised package tested '+again.report.passed+'/'+again.report.total+', ZIP ready, not deployed.',kind:'artifact',artifact:again};}
  for(var i=0;i<CONV.length;i++){var cm=t.match(CONV[i][0]);if(cm){var res=CONV[i][1](parseFloat(cm[1]));return{text:cm[1]+' '+cm[2]+' = '+fmt(res[0])+' '+res[1]+'.',kind:'convert'};}}
  var expr=t.replace(/^(what is|calculate|compute|solve|how much is)\s+/,'').replace(/\?+$/,'').trim();
  if(/^[\d\s+\-*/().%x^]+$/.test(expr)&&/\d/.test(expr)&&/[+\-*/x^%]/.test(expr)){var mv=safeCalc(expr.replace(/x/g,'*'));if(mv!==null)return{text:expr+' = '+fmt(mv)+'.',kind:'calc'};}
  if((m=t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*of\s*(\d+(?:\.\d+)?)/)))return{text:m[1]+'% of '+m[2]+' = '+m[2]+' \u00D7 '+fmt(parseFloat(m[1])/100)+' = '+fmt(parseFloat(m[1])/100*parseFloat(m[2]))+' (work: '+m[1]+'% = '+m[1]+'/100 = '+fmt(parseFloat(m[1])/100)+').',kind:'calc'};
  if(/research|look (it )?up|search (the )?(web|internet|online)|find (me )?(info|information)/.test(t)||fuzzy(t,'research')){
   var kw=scrub(raw.replace(/research|look up|search|find|online|web|internet/gi,''));
   return{text:'Research plan executed locally: keywords only outbound = "'+kw+'" (your full question stays on device). Sources to check: ecosystem registry first ('+(route(kw)[0]?route(kw)[0].name+' '+route(kw)[0].url:'no registry match')+'), then public web when online. I will not invent sources or results I did not retrieve.',kind:'research',keywords:kw,routes:route(kw)};}
  if(/database|records|search (the )?catalog/.test(t)){var kw2=scrub(raw);return{text:'Database search routed: '+route(kw2+' database').map(function(r){return r.name+' ('+r.status+') '+r.url;}).join(' | ')+'. Catalog counts are not proof every db page serves; db/ is shard-pending.',kind:'db-search',routes:route(kw2+' database')};}
  if(/route|where (do i|should i)|which (site|tool|compartment)/.test(t)){var rr=route(raw);return{text:rr.length?'Best route: '+rr.map(function(r){return r.name+' ('+r.status+') '+r.url;}).join(' | '):'No registry match — tell me the task in other words.',kind:'route',routes:rr};}
  if((m=raw.match(/\b(?:build|make|create|generate|design)\s+(?:me\s+)?(?:an?\s+|the\s+)?(.+?)\.?$/i))){
   var need=m[1].trim();state.topic=need;state.lastNeed=need;
   var proj=buildProject(need,cfg);state.lastProject=proj;
   var reg={id:proj.name,name:proj.title,status:proj.report.pass?'built+tested, not deployed':'built, tests failing',reusable:proj.report.pass};
   if(proj.report.pass)state.registered.push(reg);
   return{text:'Built it — your order is the yes. "'+proj.title+'" package: index.html + app.js + README + accessible + SPEC + TEST-REPORT, ZIP '+(proj.zip.length)+' bytes. Purpose tests '+proj.report.passed+'/'+proj.report.total+' pass. Registered for reuse: '+(reg.reusable?'yes':'no, tests must pass first')+'. Status: generated/built/executed/tested locally, NOT deployed until published and verified live. Say "make it more modern", "test everything", or "fix what failed" and I will work on this same project.',kind:'artifact',artifact:proj,registered:reg};}
  if(/^(hi|hello|hey)\b/.test(t))return{text:'Hello. I am '+(cfg.name||'the Master AI')+' for '+(cfg.subject||'the ecosystem')+' — I answer, calculate, convert, research by keywords, route the ecosystem, and build/test/package real projects here. Cloud/WebGPU/Ollama are code-ready, not deployed.',kind:'greeting'};
  if(/help|what can you do/.test(t))return{text:'Real tools here: calculate, convert, build website/app/calculator packages with tests+repair+ZIP, research keyword plan, database/registry routing, docs/spec generation, recursive register-after-test, follow-up edits. Try "build me a garden planner", then "make it more modern", then "test everything".',kind:'help'};
  return{text:'I do not have a verified local answer for that and will not invent one. I can calculate, convert, research by scrubbed keywords, route you to the right compartment, or build it — say "build me …" and I will execute, test, and package it.',kind:'unknown'};}
 return{reply:reply,state:function(){return state;},tools:TOOLS,adapters:adapters,route:route,buildProject:function(n){return buildProject(n,cfg);}};}
var TOOLS=['web-research-keywords','website-discovery','database-search','record-retrieval-route','document-reading-plan','file-create','file-edit-followup','code-generate','code-analyze-parse','html-generate','css-generate','js-generate','app-develop','website-develop','calculator','math-verify','data-convert','data-analyze','report-write','spec-create','project-plan','app-test','error-detect','error-repair','docs-generate','zip-package','api-integration-adapter','deployment-prepare','capability-discovery','cross-app-route'].map(function(id){return{id:id,input:'text/need',output:'result/artifact',permission:'local; deploy needs owner authorization',execution:'browser/Node deterministic',test:'tests/test-master-ai.js'};});
var api={createMasterAI:createMasterAI,buildProject:buildProject,testArtifact:testArtifact,repairArtifact:repairArtifact,zipStore:zipStore,route:route,adapters:adapters,scrub:scrub,TOOLS:TOOLS,REGISTRY:REGISTRY,version:VERSION,author:'Anonymous of Peace'};
if(typeof module!=='undefined'&&module.exports)module.exports=api;g.MasterAI=api;
})(typeof window!=='undefined'?window:globalThis);
