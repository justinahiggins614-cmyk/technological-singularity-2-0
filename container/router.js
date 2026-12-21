/* Container task router: type a task, get ranked compartments. On-device only. */
(function (root) {
  "use strict";
  var SYN = {
    legal: ["law", "court", "complaint", "rights", "evidence", "violation", "attorney"],
    complaint: ["legal", "evidence", "violation"],
    police: ["legal", "complaint", "evidence"],
    lawyer: ["legal", "law"],
    math: ["equation", "algebra", "geometry", "calculus", "solve"],
    equation: ["math", "solve", "algebra"],
    calculate: ["calculator", "math", "conversion"],
    convert: ["conversion", "units", "calculator"],
    define: ["dictionary", "word", "meaning"],
    word: ["dictionary", "meaning", "spelling"],
    song: ["music", "beat"],
    music: ["song", "studio"],
    image: ["pixel", "picture", "video"],
    video: ["image", "pixel"],
    recipe: ["cookbook", "cook", "food"],
    cook: ["recipe", "cookbook"],
    website: ["site", "builder", "creator", "maker"],
    build: ["make", "create", "generator", "builder"],
    make: ["build", "create", "generator"],
    patent: ["spec", "catalog", "dossier"],
    game: ["play", "store"],
    learn: ["course", "university", "study", "lessons"],
    fly: ["flight", "lessons"],
    fix: ["repair", "diagnose"],
    spell: ["spelling", "dictionary"],
    law: ["legal", "statute", "library"]
  };
  var STOP = { the:1,a:1,an:1,and:1,or:1,of:1,to:1,for:1,in:1,on:1,with:1,me:1,my:1,i:1,help:1,please:1,want:1,need:1,how:1,do:1,can:1 };
  function norm(s){return (s||"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();}
  function words(s){return norm(s).split(" ").filter(function(w){return w.length>1&&!STOP[w];});}
  function expand(ws){var out={},i,j;for(i=0;i<ws.length;i++){out[ws[i]]=1;var s=SYN[ws[i]]||[];for(j=0;j<s.length;j++)out[s[j]]=1;}return Object.keys(out);}
  function scoreEntry(q, qWords, expanded, e){
    var score=0, reasons=[], name=norm(e.name), slug=e.slug.replace(/-/g," ");
    if(q && name===q){score+=100;reasons.push("exact name");}
    else if(q && name.indexOf(q)>-1){score+=60;reasons.push("name match");}
    if(q && slug.indexOf(q)>-1){score+=40;reasons.push("slug match");}
    (e.tasks||[]).forEach(function(t){
      var tw=words(t), hit=tw.filter(function(w){return qWords.indexOf(w)>-1;}).length;
      if(tw.length&&hit===tw.length){score+=55;reasons.push("task: "+t);}
      else if(hit>0){score+=12*hit;reasons.push("task hint: "+t);}
    });
    var kw={};(e.keywords||[]).forEach(function(k){kw[k]=1;});
    expanded.forEach(function(w){
      if(kw[w]){score+=qWords.indexOf(w)>-1?10:4;}
      if(norm(e.tool).split(" ").indexOf(w)>-1)score+=8;
      if(norm(e.category).split(" ").indexOf(w)>-1)score+=6;
    });
    if(e.featured&&score>0)score+=3; /* featured placement breaks ties only */
    if(e.status==="live"&&score>0)score+=1;
    return {entry:e,score:score,reasons:reasons};
  }
  function routeTask(query, entries, limit){
    var q=norm(query), qw=words(query), ex=expand(qw);
    if(!qw.length)return [];
    return entries.map(function(e){return scoreEntry(q,qw,ex,e);})
      .filter(function(r){return r.score>0;})
      .sort(function(a,b){return b.score-a.score||a.entry.name.localeCompare(b.entry.name);})
      .slice(0,limit||8);
  }
  function searchByName(query, entries, limit){
    var q=norm(query); if(!q)return entries.slice();
    return routeTask(query,entries,limit||50).map(function(r){return r.entry;});
  }
  var api={routeTask:routeTask,searchByName:searchByName,norm:norm};
  if(typeof module!=="undefined")module.exports=api; else root.ContainerRouter=api;
})(typeof window!=="undefined"?window:this);
