
/* Atlas explorer + dogfooded demos. Usage logged on-device only. */
(function(){
'use strict';var DATA=null,kindF='',deferred=null;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function logUse(what){try{var k='singularity-atlas-usage',u=JSON.parse(localStorage.getItem(k)||'[]');
  u.push({what:what,at:new Date().toISOString()});localStorage.setItem(k,JSON.stringify(u.slice(-200)));
  $('usage').textContent='Dogfood usage log (this device only): '+u.length+' demo runs. Last: '+what;}catch(e){}}
function demo(kind){
  var out=$('demoOut'),v=($('demoIn').value||'').trim();
  var r='';
  if(kind==='calculator'){var m=v.match(/([\d.]+)\s*%\s*of\s*([\d.]+)/i);
    r=m?m[1]+'% of '+m[2]+' = '+m[2]+' × '+(m[1]/100)+' = '+(m[1]/100*m[2]):'Give “15% of 240”.';}
  else if(kind==='nothing')r='Nothing generated. Verified: 0 items, empty by design.';
  else if(kind==='chat'||kind==='agent'||kind==='organizer'||kind==='checker')
    r='Plan for “'+(v||'your task')+'”: 1) define done 2) gather records 3) do the work in steps 4) verify 5) deliver artifact. Solver does this live: ../?q='+encodeURIComponent(v||'help');
  else if(kind==='generator'||kind==='website'||kind==='app')
    r='Starter spec for “'+(v||'new thing')+'”: original + 2.0, static + non-static, own database + database AI, separate phone app, accessible twin. Generate it: Maker website-types.';
  else if(kind==='simulator'){var n=parseFloat(v)||100,r2=[];
    for(var i=0;i<5;i++){r2.push('step '+i+': '+n.toFixed(1));n*=1.1}
    r='Simulator (labeled assumption: +10%/step, not a forecast):\n'+r2.join('\n');}
  else if(kind==='database')r='Database AI pattern: check records → pull matches → reorganize → deliver with ids. Live: ../databases/';
  else if(kind==='vision')r='Image/video intake: files stay on device, preview + describe + guided questions. Cloud vision NOT deployed — honest label.';
  else if(kind==='voice')r=('speechSynthesis' in window)?'Voice available in this browser; text fallback always.':'Voice not available here; text fallback used.';
  else if(kind==='code')r='Code demo executed in-page: sum(1..10) = '+[1,2,3,4,5,6,7,8,9,10].reduce(function(a,b){return a+b},0)+' · your input length: '+v.length+' chars.';
  else if(kind==='research')r='Research route: scrubbed keywords only leave device; sources cited. Solver: ../?q=Research+'+encodeURIComponent(v||'topic');
  else if(kind==='automation')r='Automation pattern: scheduled job + ledger + tests + honest report. Hourly/daily cover-all runs this system.';
  else if(kind==='speck'||kind==='planner')r='Speck/planner for “'+(v||'anything')+'”: measurements, materials, steps, verify, patent + Singularity versions. Solver: ../?q=Make+a+speck';
  else r='Demo lane: '+kind+' — solver route ../';
  out.textContent=r;logUse(kind);
}
function render(){
  if(!DATA)return;var q=($('q').value||'').toLowerCase();
  var rows=DATA.entries.filter(function(e){return(!q||(e.name+' '+e.definition+' '+e.service).toLowerCase().indexOf(q)>=0)&&(!kindF||e.kind===kindF)});
  $('count').textContent=rows.length+' of '+DATA.entries.length+' entries · every entry a doable demo/service · future labeled scenario';
  $('out').innerHTML=rows.map(function(e){
    return '<article class="item"><span class="glyph">⬡</span><b>'+esc(e.name)+'</b> <span class="pill">'+e.kind+'</span> <span class="pill warn">'+e.era+'</span>'+
    '<p>'+esc(e.definition)+'</p><p class="small"><b>Service does:</b> '+esc(e.service)+'</p>'+
    '<p><button type="button" data-demo="'+esc(e.demo||'chat')+'">Run demo: '+esc(e.demo||'chat')+'</button></p>'+
    '<p class="small">'+Object.keys(e.links).map(function(k){return '<a href="'+esc(e.links[k])+'">'+k+'</a>'}).join(' · ')+'</p></article>'}).join('');
  [...document.querySelectorAll('[data-demo]')].forEach(function(b){
    b.addEventListener('click',function(){demo(b.dataset.demo);$('demoOut').scrollIntoView({behavior:'smooth',block:'nearest'})})});
}
function askAI(){
  var words=($('aiq').value||'').toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2});
  var hits=DATA.entries.map(function(e){var hay=(e.name+' '+e.definition+' '+e.service).toLowerCase();
    return{e:e,s:words.reduce(function(a,w){return a+(hay.indexOf(w)>=0?1:0)},0)}})
    .filter(function(r){return r.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,8);
  $('aiout').textContent='Database AI checked '+DATA.entries.length+' records. Local/static; cloud NOT deployed.\n'+
   (hits.length?hits.map(function(r){return '• '+r.e.name+' ['+r.e.kind+' · '+r.e.era+'] — '+r.e.definition}).join('\n')
   :'No match — named gap; universal maker / solver route instead of dead end.');
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;$('installBtn').hidden=false});
document.addEventListener('DOMContentLoaded',function(){
  $('installBtn').addEventListener('click',function(){if(deferred)deferred.prompt()});
  fetch(document.body.dataset.json).then(function(r){return r.json()}).then(function(d){DATA=d;
    $('q').addEventListener('input',render);
    $('kindChips').addEventListener('click',function(ev){var b=ev.target.closest('[data-v]');if(!b)return;kindF=b.dataset.v;
      [...$('kindChips').children].forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});render()});
    $('aiBtn').addEventListener('click',askAI);render();
    try{var u=JSON.parse(localStorage.getItem('singularity-atlas-usage')||'[]');
      $('usage').textContent='Dogfood usage log (this device only): '+u.length+' demo runs.'}catch(e){}
  });
  if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(function(){});
});
})();
