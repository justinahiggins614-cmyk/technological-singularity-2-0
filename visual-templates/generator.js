/* Visual Templates Generator — independent linked thing, uses template-picker. */
(function(g){'use strict';var VT=(typeof require!=='undefined')?require('./templates.js'):(g.VISUAL_TEMPLATES||{pickTemplate:function(s){return{template:{name:'Aurora Glass Set A'},receipt:'fallback'};}});
function generate(group,seed){var pick=VT.pickTemplate(group);return {id:'GEN-VT-'+String(seed||'1'),title:group+' — generated with '+pick.template.name,category:group,template:pick.template.name,summary:'GENERATED with visual template '+pick.template.name+'. '+pick.receipt,url:'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/visual-templates/generator.html',source:'independent generator + template-picker'};}
var api={generate:generate};g.SECTION_GENERATOR=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
