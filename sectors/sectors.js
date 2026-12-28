
/* Sectors atlas explorer: timeline, sector chart, search/filter, maker, DB AI. */
(function(){
'use strict';var DATA=null,kindF='',eraF='',deferred=null;
var $=function(id){return document.getElementById(id)};
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function timeline(){
  var el=$('timeline');if(!el||!DATA)return;
  var eras=[['past','Past economies','#8fc1ff'],['present','Present sectors · industries · markets','#f5c451'],['future','Future scenarios (labeled)','#67e8f9']];
  el.innerHTML='<svg viewBox="0 0 960 150" role="img" aria-label="Timeline from past economies through present sectors to future scenarios" style="width:100%">'+
   '<line x1="40" y1="75" x2="920" y2="75" stroke="#2a4a8a" stroke-width="4"/>'+
   eras.map(function(e,i){var x=170+i*310,n=DATA.entries.filter(function(x2){return x2.era===e[0]}).length;
     return '<circle cx="'+x+'" cy="75" r="34" fill="#050d24" stroke="'+e[2]+'" stroke-width="3"/>'+
     '<text x="'+x+'" y="72" fill="#eef3ff" text-anchor="middle" font-weight="800" font-size="20">'+n+'</text>'+
     '<text x="'+x+'" y="90" fill="#b9c8e8" text-anchor="middle" font-size="11">entries</text>'+
     '<text x="'+x+'" y="132" fill="'+e[2]+'" text-anchor="middle" font-weight="700" font-size="14">'+e[1]+'</text>'}).join('')+'</svg>';
}
function sectorChart(){
  var el=$('sectorChart');if(!el||!DATA)return;
  var secs=DATA.entries.filter(function(e){return e.kind==='sector'});
  el.innerHTML=secs.map(function(s){
    return '<div class="barrow"><span>'+esc(s.name)+'</span><span class="bartrack"><i style="width:'+(s.industries.length/8*100)+'%"></i></span><b>'+s.industries.length+' industries</b></div>';
  }).join('');
}
function render(){
  if(!DATA)return;var q=($('q').value||'').toLowerCase();
  var rows=DATA.entries.filter(function(e){
    return(!q||(e.name+' '+e.definition+' '+e.service+' '+(e.sector||'')).toLowerCase().indexOf(q)>=0)
      &&(!kindF||e.kind===kindF)&&(!eraF||e.era===eraF)});
  $('count').textContent=rows.length+' of '+DATA.entries.length+' atlas entries · sectors, industries, markets, economies past/present/future · future = labeled scenarios';
  $('out').innerHTML=rows.slice(0,200).map(function(e){
    return '<article class="item"><span class="glyph">'+({sector:'⬡',industry:'▦',market:'∑',economy:'◎'}[e.kind]||'⬡')+'</span>'+
    '<b>'+esc(e.name)+'</b> <span class="pill">'+e.kind+'</span> <span class="pill '+(e.era==='present'?'live':'warn')+'">'+e.era+'</span>'+
    '<p>'+esc(e.definition)+'</p><p class="small"><b>Service does:</b> '+esc(e.service)+'</p>'+
    '<p class="small">'+Object.keys(e.links).map(function(k){return '<a href="'+esc(e.links[k])+'">'+k.replace(/_/g,' ')+'</a>'}).join(' · ')+'</p></article>';
  }).join('')||'<p>No entry matches — use the universal sector maker below; nothing is missed, even nothing.</p>';
}
function maker(){
  var name=($('mkName').value||'New sector').trim(),kind=$('mkKind').value,era=$('mkEra').value;
  var spec=['SECTOR/INDUSTRY/MARKET/ECONOMY SPEC — '+name,'Kind: '+kind+' · Era: '+era+(era==='future'?' (scenario, labeled — not a forecast as fact)':''),
   'Definition: '+(($('mkDef').value||'').trim()||'Define who produces, who pays, what moves, what rules apply.'),
   'Service the program does: planner + unit-cost calculator + simulator with labeled assumptions + guided-fix routing to occupation services + agent spec + website-type starter.',
   'Network: Jobs services, Agents, Website Types, Links Library, Capability Registry, Singularity Solver.',
   'Database: own records + database AI + database 2.0. Phone app: separate identity. Original + 2.0.',
   'Honest labels: historical/current/scenario stated; no invented market sizes.','Free to use. By Anonymous of Peace.'].join('\n');
  $('mkOut').textContent=spec;
  var a=$('mkDl');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(spec);
  a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-spec.txt';a.hidden=false;
}
function askAI(){
  var q=($('aiq').value||'').toLowerCase(),words=q.split(/[^a-z0-9]+/).filter(function(w){return w.length>2});
  var hits=DATA.entries.map(function(e){var hay=(e.name+' '+e.definition+' '+e.service).toLowerCase();
    return{e:e,s:words.reduce(function(a,w){return a+(hay.indexOf(w)>=0?1:0)},0)}})
    .filter(function(r){return r.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,8);
  $('aiout').textContent='Sectors Database AI checked '+DATA.entries.length+' records. Local/static; cloud NOT deployed.\n'+
   (hits.length?hits.map(function(r){return '• '+r.e.name+' ['+r.e.kind+' · '+r.e.era+'] — '+r.e.definition+'\n  Service: '+r.e.service}).join('\n')
   :'No match — named gap: make it with the universal sector maker below.');
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;$('installBtn').hidden=false});
document.addEventListener('DOMContentLoaded',function(){
  $('installBtn').addEventListener('click',function(){if(deferred)deferred.prompt()});
  fetch('sectors.json').then(function(r){return r.json()}).then(function(d){DATA=d;
    $('q').addEventListener('input',render);
    [['kindChips','kind'],['eraChips','era']].forEach(function(pair){
      $(pair[0]).addEventListener('click',function(ev){var b=ev.target.closest('[data-v]');if(!b)return;
        if(pair[1]==='kind')kindF=b.dataset.v;else eraF=b.dataset.v;
        [...$(pair[0]).children].forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});render()})});
    $('mkBtn').addEventListener('click',maker);$('aiBtn').addEventListener('click',askAI);
    timeline();sectorChart();render();
  });
  if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(function(){});
});
})();
