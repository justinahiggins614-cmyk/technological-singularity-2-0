/* One-system router v2 2026-12-30: intent guards + synonym expansion + TF-IDF-style scoring over one-system/registry.json.
   Browser + Node. Answers-only, never rewrites Singularity. Honest: TF-IDF/keyword, not neural embeddings.
   Guards: facial recognition -> NOT BUILT first; legal -> ELF first; jobs/invoice -> Jobs first.
   Own-repo gauntlets win over interim duplicates; empty-URL entries never top. */
(function(g){'use strict';
var SYN={job:'jobs occupation service',invoice:'jobs estimate billing',plumber:'jobs plumbing',legal:'elf law',eviction:'elf landlord tenant',landlord:'elf tenant lease',maker:'anything maker website builder skills',website:'maker builder',calc:'calculator percent',percent:'calculator jobs invoice',face:'facial recognition not built',translate:'translation language',voice:'speech dictation',photo:'vision image ocr',image:'vision ocr'};
function words(q){var w=q.toLowerCase().split(/[^a-z0-9]+/).filter(function(x){return x.length>2});var out=w.slice();w.forEach(function(x){if(SYN[x])out=out.concat(SYN[x].split(' '))});return out}
function score(e,q){var ws=words(q);var name=(e.name||'').toLowerCase(),hay=(name+' '+(e.keywords||'')+' '+(e.source||'')+' '+(e.package||'')).toLowerCase();var s=0;
 ws.forEach(function(w){if(name.indexOf(w)>=0)s+=3;else if(hay.indexOf(w)>=0)s+=1});
 if(!e.url)s-=50;
 if((e.source||'').indexOf('signature-solar-star-satellites')===0)s-=4;
 if(s>0&&e.source==='ai-assistant-upgrades-2026-12-30')s+=0.5;
 if(s>0&&/^signature-(solar-star|void-bots|universal-mixed-system)$/.test(e.source||''))s+=2;
 return s}
function guard(entries,q){var s=q.toLowerCase();
 function find(id){for(var i=0;i<entries.length;i++)if(entries[i].id.indexOf(id)>=0)return entries[i];return null}
 if(/facial|face (id|recognition|identification)|identify (a |the )?face|private tracking/.test(s))return find('facial-not-built');
 if(/\b(legal|lawyer|attorney|eviction|landlord|tenant|lease dispute|court|elf)\b/.test(s))return find('elf-legal');
 if(/\b(job|jobs|invoice|estimate|plumber|occupation|hire|percent of)\b/.test(s))return find('jobs-universe');
 return null}
function search(entries,q,limit){var scored=entries.map(function(e){return{entry:e,score:score(e,q),why:words(q).filter(function(w){return ((e.name+' '+e.keywords).toLowerCase().indexOf(w)>=0)})}})
 .filter(function(r){return r.score>0}).sort(function(a,b){return b.score-a.score});
 var gd=guard(entries,q);
 if(gd){scored=scored.filter(function(r){return r.entry!==gd});scored.unshift({entry:gd,score:999,why:['intent guard'],guard:true})}
 return scored.slice(0,limit||5)}
g.OneSystemRouter={search:search,score:score,guard:guard,version:'2026-12-30'};
if(typeof module!=='undefined'&&module.exports)module.exports=g.OneSystemRouter;
})(typeof window!=='undefined'?window:globalThis);
