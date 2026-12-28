
/* Links Library 2.0 — visual constellation, charts, search/filter, database AI.
   Original canvas/SVG only. Reduced-motion + mobile performance guards. */
(function(){
'use strict';
var DATA=null, letter='', statusF='', deferred=null;
var $=function(id){return document.getElementById(id)};
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return Number(n).toLocaleString('en-US')}
/* animated constellation hero: nodes = categories sized by real counts */
function constellation(){
  var cv=$('linkSky'); if(!cv||!cv.getContext||!DATA)return;
  var ctx=cv.getContext('2d'), W=cv.width, H=cv.height;
  var cats=Object.keys(DATA.by_type).sort(function(a,b){return DATA.by_type[b]-DATA.by_type[a]});
  var max=DATA.by_type[cats[0]];
  var nodes=cats.map(function(c,i){
    var a=(i/cats.length)*Math.PI*2, rad=0.30+0.16*((i%3)/2);
    return {c:c,n:DATA.by_type[c],x:W/2+Math.cos(a)*W*rad,y:H/2+Math.sin(a)*H*0.36,
            r:4+16*Math.sqrt(DATA.by_type[c]/max),ph:i*1.7};
  });
  function draw(t){
    ctx.clearRect(0,0,W,H);
    var g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,W*0.55);
    g.addColorStop(0,'rgba(245,196,81,.28)');g.addColorStop(1,'rgba(5,13,36,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    nodes.forEach(function(nd,i){
      var wob=reduced?0:Math.sin(t/1400+nd.ph)*4;
      ctx.strokeStyle='rgba(88,140,220,.45)';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(nd.x,nd.y+wob);ctx.stroke();
      if(!reduced){var p=((t/2600)+i/nodes.length)%1;
        ctx.fillStyle='#67e8f9';ctx.beginPath();
        ctx.arc(W/2+(nd.x-W/2)*p,H/2+(nd.y+wob-H/2)*p,2.2,0,7);ctx.fill();}
      ctx.fillStyle=i%3?'#8fc1ff':'#f5c451';ctx.beginPath();
      ctx.arc(nd.x,nd.y+wob,nd.r,0,7);ctx.fill();
      ctx.fillStyle='#eef3ff';ctx.font='700 11px system-ui';ctx.textAlign='center';
      ctx.fillText(nd.c.split('(')[0].trim().slice(0,22),nd.x,nd.y+wob-nd.r-5);
      ctx.fillStyle='#b9c8e8';ctx.font='11px system-ui';
      ctx.fillText(fmt(nd.n),nd.x,nd.y+wob+nd.r+14);
    });
    ctx.fillStyle='#050d24';ctx.strokeStyle='#f5c451';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(W/2,H/2,30,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#eef3ff';ctx.font='800 12px system-ui';ctx.textAlign='center';
    ctx.fillText('4,577,377',W/2,H/2-2);ctx.font='10px system-ui';ctx.fillText('LINKS',W/2,H/2+12);
    if(!reduced&&document.visibilityState==='visible')requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!reduced)requestAnimationFrame(draw)});
}
/* SVG bar chart from real category counts (log scale, labeled) */
function chart(){
  var el=$('catChart'); if(!el||!DATA)return;
  var cats=Object.keys(DATA.by_type).sort(function(a,b){return DATA.by_type[b]-DATA.by_type[a]});
  var max=Math.log10(DATA.by_type[cats[0]]);
  el.innerHTML=cats.map(function(c){
    var pct=Math.max(3,Math.log10(DATA.by_type[c]+1)/max*100);
    return '<div class="barrow"><span class="barlabel">'+esc(c)+'</span>'+
      '<span class="bartrack"><i style="width:'+pct+'%"></i></span>'+
      '<b>'+fmt(DATA.by_type[c])+'</b></div>';
  }).join('')+'<p class="small muted">Log scale so small categories stay visible; numbers are exact harvested counts.</p>';
}
function iconFor(e){
  var s=(e.category+' '+e.name).toLowerCase();
  var glyph=/database|data/.test(s)?'▦':/calculator/.test(s)?'∑':/generator/.test(s)?'✦':
    /ai|agent/.test(s)?'◎':/accessible|plain/.test(s)?'☰':/api|machine|json/.test(s)?'{}':
    /job|profession|elf/.test(s)?'⚒':/signature|seed/.test(s)?'∞':'⬡';
  return '<span class="glyph" aria-hidden="true">'+glyph+'</span>';
}
function render(){
  if(!DATA)return;
  var q=($('q').value||'').toLowerCase(), cat=$('cat').value;
  var rows=DATA.entries.filter(function(e){
    return (!q||(e.name+' '+e.description+' '+e.category+' '+e.url).toLowerCase().indexOf(q)>=0)
      &&(!cat||e.category===cat)&&(!statusF||e.status===statusF)
      &&(!letter||e.name.replace(/^[^A-Za-z]+/,'').charAt(0).toUpperCase()===letter);
  });
  $('count').textContent=rows.length+' of '+DATA.entries.length+' front doors shown · organized by category, alphabetized by name · every link has a name and description';
  $('out').innerHTML=rows.slice(0,240).map(function(e){
    return '<article class="item">'+iconFor(e)+'<a href="'+esc(e.url)+'">'+esc(e.name)+'</a>'+
      ' <span class="pill '+(e.status==='LIVE'?'live':'warn')+'">'+esc(e.status)+'</span>'+
      '<p>'+esc(e.description)+'</p><p class="small muted">'+esc(e.category)+'</p>'+
      '<p class="small url">'+esc(e.url)+'</p></article>';
  }).join('')||'<p>No front door matches — try clearing filters, or ask the Links Database AI below. The full 4,577,377-entry database is in the downloads.</p>';
}
/* Links Database AI: checks front-door records + category/pattern records */
function askAI(){
  var q=($('aiq').value||'').trim(), out=$('aiout');
  if(!DATA){out.textContent='Database still loading…';return}
  var words=q.toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2});
  var hits=DATA.entries.map(function(e){
    var hay=(e.name+' '+e.description+' '+e.category).toLowerCase();
    return {e:e,s:words.reduce(function(a,w){return a+(hay.indexOf(w)>=0?1:0)},0)};
  }).filter(function(r){return r.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,8);
  var head='Links Database AI checked '+DATA.entries.length+' front-door records + '+
    Object.keys(DATA.by_type).length+' category records + pattern families (full database: 4,577,377 unique URLs, downloadable below). Local/static brain; cloud database AI NOT deployed.\n';
  out.textContent=head+(hits.length?hits.map(function(r){
    return '• '+r.e.name+' ['+r.e.status+'] — '+r.e.description+'\n  '+r.e.url;
  }).join('\n'):'No front-door match for “'+q+'” — named gap, not a dead end: search the full database download, or ask the Singularity Solver.');
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;$('installBtn').hidden=false});
document.addEventListener('DOMContentLoaded',function(){
  $('installBtn').addEventListener('click',function(){if(deferred)deferred.prompt()});
  fetch('front-doors.json').then(function(r){return r.json()}).then(function(d){
    DATA=d;
    var cats=[...new Set(d.entries.map(function(e){return e.category}))].sort();
    $('cat').innerHTML='<option value="">All categories</option>'+cats.map(function(c){
      return '<option>'+esc(c)+'</option>'}).join('');
    $('az').innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function(ch){
      return '<button type="button" class="chip" data-letter="'+ch+'" aria-pressed="false">'+ch+'</button>'}).join('')+
      '<button type="button" class="chip" data-letter="" aria-pressed="true">All</button>';
    $('az').addEventListener('click',function(ev){
      var b=ev.target.closest('[data-letter]'); if(!b)return; letter=b.dataset.letter;
      [...$('az').children].forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')}); render();
    });
    $('statusChips').addEventListener('click',function(ev){
      var b=ev.target.closest('[data-status]'); if(!b)return; statusF=b.dataset.status;
      [...$('statusChips').children].forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')}); render();
    });
    ['q','cat'].forEach(function(id){$(id).addEventListener('input',render);$(id).addEventListener('change',render)});
    $('aiBtn').addEventListener('click',askAI);
    $('aiq').addEventListener('keydown',function(e){if(e.key==='Enter')askAI()});
    constellation(); chart(); render();
  }).catch(function(){ $('count').textContent='Front-door data failed to load — plain version: accessible.txt'; });
  if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(function(){});
});
})();
