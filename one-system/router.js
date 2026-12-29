/* One-system router: keyword scoring over one-system/registry.json. Browser + Node. Answers-only, never rewrites Singularity. */
(function(g){'use strict';
function score(e,q){var words=q.toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2});var hay=(e.name+' '+e.keywords+' '+e.source+' '+e.package).toLowerCase();var s=0;words.forEach(function(w){if(hay.indexOf(w)>=0)s+= (e.name.toLowerCase().indexOf(w)>=0?3:1)});return s}
function search(entries,q,limit){return entries.map(function(e){return{entry:e,score:score(e,q)}}).filter(function(r){return r.score>0}).sort(function(a,b){return b.score-a.score}).slice(0,limit||5)}
g.OneSystemRouter={search:search,score:score};
if(typeof module!=='undefined'&&module.exports)module.exports=g.OneSystemRouter;
})(typeof window!=='undefined'?window:globalThis);
