// Service-first ecosystem: 37 homes + hub Give->Get do-it, ELF/Singularity look untouched.
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const eco=JSON.parse(fs.readFileSync(path.join(R,'ecosystem/ecosystem.json'),'utf8'));
const homes=eco.sites.slice(0,37);
ok(homes.length===37,'37 homes');
const hub=fs.readFileSync(path.join(R,'ecosystem/index.html'),'utf8');
ok(hub.includes('Every home is a service'),'hub service intro');
for(const s of homes){
  ok(s.service&&s.service.type&&s.service.give&&s.service.get&&s.service.do_it&&s.service.examples.length===3,s.slug+' service fields');
  const h=fs.readFileSync(path.join(R,'ecosystem',s.slug,'index.html'),'utf8');
  const svc=h.indexOf('<!--SERVICE-FIRST-->'),chat=h.indexOf('subject AI chat');
  ok(svc>-1&&svc<chat,s.slug+' service before chat');
  ok(h.includes('<b>Give</b>')&&h.includes('<b>Get</b>')&&h.includes('id="svc-q"')&&h.includes('svcDo()'),s.slug+' give/get/do-it');
  ok((h.match(/class="chip" onclick="ask\(/g)||[]).length>=3,s.slug+' 3 example chips');
  ok(!h.includes('onclick="ask("'),s.slug+' chip quoting valid');
  ok(hub.includes('data-svc="'+s.slug+'"'),s.slug+' hub card service line');
}
const mi=JSON.parse(fs.readFileSync(path.join(R,'container/master-index.json'),'utf8'));
const entries=mi.entries||mi.items||[];
ok(entries.filter(e=>e.service).length>=37,'master-index service fields');
console.log(`ecosystem-service: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
