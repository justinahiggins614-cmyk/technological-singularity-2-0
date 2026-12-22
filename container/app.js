(function(){
"use strict";
var entries=CONTAINER_ENTRIES.slice(), counts=CONTAINER_COUNTS, cat="All";
var local=/^(file:|https?:\/\/localhost|https?:\/\/127\.)/.test(location.href);
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function safeHref(u){u=String(u||"#");return /^(https:\/\/|\.\/|#|ecosystem\/|container\/)/.test(u)?u:"#";}
function openHref(e){if(e.status!=="live")return "#held";return safeHref((local&&e.package_path)?e.package_path:(e.open_url||e.package_path||"#"));}
function card(e){
 var badge=e.status==="live"?'<span class="badge live">Live</span>':'<span class="badge held">Built — deploying in rollout waves</span>';
 var classic=e.classic_url?'<a class="classic" href="'+esc(safeHref(e.classic_url))+'">Classic site (untouched)</a>':'<span class="classic">New 2.0 compartment</span>';
 return '<article class="card'+(e.featured?" featured":"")+'" style="--accent:'+esc(e.accent)+'">'
  +'<div class="icon" aria-hidden="true">'+esc(e.icon)+'</div><h3>'+esc(e.name)+'</h3>'
  +'<p class="thing">'+esc(e.thing)+'</p>'
  +'<p class="meta">'+esc(e.category)+' · '+esc(e.tool)+(e.legal_only?" · Legal-only compartment":"")+'</p>'
  +'<p>'+badge+'</p>'+(e.status==="live"?'<a class="open" href="'+esc(openHref(e))+'">Open 2.0</a>':'<span class="open held">Built — deploying, not live yet</span>')+classic+(e.status==="live"?'<p class="meta">'+esc(openHref(e))+'</p>':'<p class="meta">Planned address held until live — no dead link.</p>')+'</article>';
}
function render(list){
 document.getElementById("grid").innerHTML=list.map(card).join("");
 document.getElementById("showing").textContent="Showing "+list.length+" of "+entries.length+" compartments"+(cat==="All"?"":" in "+cat)+".";
}
function chips(){
 var cats=["All","Universal Generators","Apps","Tools","Labs","Websites","Databases","AI Databases","AI Models","Calculators","Patents / Specs"];
 document.getElementById("chips").innerHTML=cats.map(function(c){
  return '<button type="button" class="chip" data-cat="'+esc(c)+'" aria-pressed="'+(c===cat)+'">'+esc(c)+"</button>";}).join("");
 Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(b){
  b.onclick=function(){cat=b.dataset.cat;chips();apply();};});
}
function apply(){
 var q=document.getElementById("q").value.trim();
 var list=cat==="All"?entries:entries.filter(function(e){return (e.section||e.category)===cat;});
 if(q)list=ContainerRouter.searchByName(q,list,200);
 render(list); route(q);
}
function route(q){
 var box=document.getElementById("route");
 if(!q){box.innerHTML="";return;}
 var hits=ContainerRouter.routeTask(q,entries,5);
 box.innerHTML=hits.length?("<p><b>Best compartments for that task:</b></p>"+hits.map(function(h){
   var inner='<b>'+esc(h.entry.name)+'</b> — '+esc(h.entry.tool)
    +'<br><span class="why">'+esc(h.reasons.join(" · ")||"keyword match")+" · score "+h.score+(h.entry.status==="live"?"":" · built, deploying — not live yet, no link until it serves")+"</span>";
   return h.entry.status==="live"?'<a class="hit" href="'+esc(openHref(h.entry))+'">'+inner+"</a>":'<div class="hit held" aria-disabled="true">'+inner+"</div>";}).join(""))
  :"<p>No compartment matches yet — try a name, or words like legal, math, song, recipe.</p>";
}
function recent(){
 var r=[];try{r=JSON.parse(localStorage.getItem("cmp-container-recent")||"[]");}catch(e){}
 document.getElementById("recent").innerHTML=r.map(function(x){
  return '<button type="button" data-q="'+esc(x)+'">'+esc(x)+"</button>";}).join("");
 Array.prototype.forEach.call(document.querySelectorAll("#recent button"),function(b){
  b.onclick=function(){document.getElementById("q").value=b.dataset.q;apply();};});
}
function remember(q){
 if(!q)return;var r=[];try{r=JSON.parse(localStorage.getItem("cmp-container-recent")||"[]");}catch(e){}
 r=[q].concat(r.filter(function(x){return x!==q;})).slice(0,6);
 try{localStorage.setItem("cmp-container-recent",JSON.stringify(r));}catch(e){} recent();
}
var qEl=document.getElementById("q");
qEl.addEventListener("input",apply);
document.getElementById("go").onclick=function(){apply();remember(qEl.value.trim());};
qEl.addEventListener("keydown",function(e){if(e.key==="Enter")remember(qEl.value.trim());});
document.getElementById("clearRecent").onclick=function(){try{localStorage.removeItem("cmp-container-recent");}catch(e){}recent();};
function graph(){
 var c=document.getElementById("graph"),x=c.getContext("2d");
 var data=[["Websites referenced",counts.catalog_websites_referenced,"#f2c14e"],
  ["Databases cataloged",counts.catalog_databases_referenced,"#2ea6ff"],
  ["Records referenced",counts.catalog_records_referenced,"#7c6cff"],
  ["In this container now",counts.registry_entries,"#3ddc84"],
  ["Live 2.0 compartments",counts.live,"#12b5a5"]];
 var max=Math.log10(counts.catalog_records_referenced);
 x.clearRect(0,0,c.width,c.height);x.font="15px sans-serif";
 data.forEach(function(d,i){
  var y=18+i*56,w=Math.max(8,(Math.log10(d[1])/max)*(c.width-360));
  x.fillStyle="#dbe9ff";x.fillText(d[0],10,y+20);
  x.fillStyle=d[2];x.beginPath();x.roundRect(230,y,w,26,8);x.fill();
  x.fillStyle="#fff";x.fillText(d[1].toLocaleString(),240+w,y+19);});
 document.getElementById("counts").textContent=
  counts.registry_entries+" compartments registered ("+counts.ecosystem_members+" ecosystem members, "
  +counts.batch1+" per-site v2, "+counts.wave1+" catalog wave 1) · "+counts.live+" live · "
  +counts.package_held+" built, deploying in rollout waves · catalog: "
  +counts.catalog_databases_referenced.toLocaleString()+" databases / "
  +counts.catalog_websites_referenced.toLocaleString()+" websites referenced / "
  +counts.catalog_records_referenced.toLocaleString()+" records. Per-database pages are shard-pending, labeled honestly on every card. Bars use a log scale so small and huge counts share one graph.";
}
chips();apply();recent();graph();
/* Lazy-load registry shards when served over http(s); embedded core works offline. */
if(/^https?:$/.test(location.protocol)){
 fetch("registry/index.json").then(function(r){return r.json();}).then(function(idx){
  var chain=Promise.resolve();
  (idx.shard_plan.shards_present||[]).forEach(function(s){
   chain=chain.then(function(){return fetch("registry/"+s.file).then(function(r){return r.json();})
    .then(function(sh){var byId={};entries.forEach(function(e){byId[e.id]=e;});
     sh.entries.forEach(function(e){byId[e.id]=e;});entries=Object.values(byId);chips();apply();});});});
  return chain;
 }).catch(function(){/* embedded registry already rendered */});
}
})();
