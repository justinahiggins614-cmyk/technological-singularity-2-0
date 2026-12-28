(function(){var reg=null,record=null;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();}
fetch('capabilities.json').then(function(r){return r.json();}).then(function(d){reg=d;collapse();});
function collapse(){if(!reg)return;record=window.SingularityRegistry.collapse(reg);
 document.getElementById('out').textContent=window.SingularityRegistry.collapseText(reg);
 document.getElementById('dlTxt').disabled=false;document.getElementById('dlJson').disabled=false;}
function expand(){if(!reg)return;var ex=window.SingularityRegistry.expand(record,reg);
 var html='<h2>Expanded: '+ex.total+' capabilities</h2><p class="muted">Round-trip hash matches collapse record: <b>'+ex.hash_matches+'</b> · re-collapse hash: '+esc(ex.recollapse_hash)+'</p>';
 Object.keys(ex.groups).sort().forEach(function(cat){
  html+='<section class="card"><h2>'+esc(cat)+' ('+ex.groups[cat].length+')</h2><ul>'+
   ex.groups[cat].map(function(c){return '<li>'+(c.invocation.url?'<a href="'+c.invocation.url+'">'+esc(c.name)+'</a>':esc(c.name))+
    ' <span class="small muted">['+esc(c.status)+' · '+esc(c.runtime)+']</span></li>';}).join('')+'</ul></section>';});
 document.getElementById('expanded').innerHTML=html;}
document.getElementById('collapseBtn').onclick=collapse;
document.getElementById('expandBtn').onclick=expand;
document.getElementById('dlTxt').onclick=function(){dl('black-hole-collapse-record.txt',window.SingularityRegistry.collapseText(reg));};
document.getElementById('dlJson').onclick=function(){dl('black-hole-collapse-record.json',JSON.stringify(record,null,1),'application/json');};
})();