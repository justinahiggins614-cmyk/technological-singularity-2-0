/* Master brain/index: knows every compartment in the registry, searches/pulls
   across databases, generators, apps, tools, labs, websites, AI databases,
   AI models, calculators, patents/specs, routes to the right compartment and
   answers with pulled registry data + plain link. On-device, no key. */
(function(){
"use strict";
var entries=(typeof CONTAINER_ENTRIES!=="undefined"?CONTAINER_ENTRIES:[]).slice();
function esc(s){return String(s||"").replace(/[&<>\"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function answer(q){
  var hits=ContainerRouter.routeTask(q,entries,5);
  if(!hits.length)hits=ContainerRouter.searchByName(q,entries,5).map(function(e){return{entry:e,score:0,reasons:["name match"]};});
  if(!hits.length)return "<p>I searched all "+entries.length+" compartments in the master index and found no match yet. Try words like legal, patent, equation, song, database, generator, calculator.</p>";
  var top=hits[0].entry;
  function link(e){var u=e.open_url;return u&&/^https:\/\//.test(u)?'<a href="'+esc(u)+'">Open it: '+esc(u)+'</a>':'<span>Built — deploying in rollout waves, not live yet (no dead link).</span>';}
  var html="<p><b>"+esc(top.name)+"</b> ("+esc(top.section||top.category)+") — "+esc(top.thing)+"</p>"
    +"<p>Tool: "+esc(top.tool)+" · Status: "+esc(top.status_label||top.status)+" · Free to use</p>"
    +'<p>'+link(top)
    +(top.classic_url?'<br>Classic (untouched): <a href="'+esc(top.classic_url)+'">'+esc(top.classic_url)+"</a>":"")+"</p>";
  if(hits.length>1)html+="<p>Also pulled from the index:</p><ul>"+hits.slice(1).map(function(h){
    return '<li><a href="'+esc(h.entry.open_url)+'">'+esc(h.entry.name)+"</a> — "+esc(h.entry.section||h.entry.category)
      +" · "+esc(h.entry.status_label||h.entry.status)+"<br>"+esc(h.entry.open_url)+"</li>";}).join("")+"</ul>";
  return html;
}
function wire(){
  var box=document.getElementById("brainQ"),btn=document.getElementById("brainGo"),out=document.getElementById("brainOut");
  if(!box||!btn||!out)return;
  function go(){var q=box.value.trim();if(q)out.innerHTML=answer(q);}
  btn.onclick=go;box.addEventListener("keydown",function(e){if(e.key==="Enter")go();});
  out.innerHTML="<p>Master index loaded: "+entries.length+" compartments known — databases, generators, apps, tools, labs, websites, AI databases, AI models, calculators, patents/specs. Ask by name or task.</p>";
  if(/^https?:$/.test(location.protocol)){
    fetch("master-index.json").then(function(r){return r.json();}).then(function(idx){
      if(idx&&idx.entries&&idx.entries.length){entries=idx.entries;
        out.innerHTML="<p>Master index current: "+entries.length+" compartments known ("+idx.counts.live+" live, "+idx.counts.package+" deploying). Ask by name or task — I pull the data and route you.</p>";}
    }).catch(function(){});
  }
}
if(typeof document!=="undefined")wire();
if(typeof module!=="undefined")module.exports={answer:answer};
})();
