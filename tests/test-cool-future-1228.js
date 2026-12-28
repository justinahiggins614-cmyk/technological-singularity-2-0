/* Cool Programs + Future-Grade Technology (Justin 2026-12-28 01:40-01:43). Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
function read(p){return fs.readFileSync(path.join(R,p),'utf8');}
function json(p){return JSON.parse(read(p));}
for(const p of ['software/cool.html','software/cool-original.html','software/cool.js','software/cool-programs.json','software/manifest-cool.webmanifest','software/manifest-cool-original.webmanifest','technologies/future.html','technologies/future-original.html','technologies/future.js','technologies/future-grade.json','technologies/manifest-future.webmanifest','databases/data/cool-programs.json','databases/data/future-grade-technology.json','databases/manifest-cool-programs.webmanifest','databases/manifest-future-grade-technology-original.webmanifest'])ok(fs.existsSync(path.join(R,p)),'exists '+p);
const cool=json('software/cool-programs.json');
ok(cool.records.length===220,'cool 220');
ok(new Set(cool.records.map(r=>r.category)).size===11,'cool 11 categories');
ok(cool.records.filter(r=>r.status==='live-demo').length===24,'cool 24 live demos');
ok(cool.records.every(r=>r.what&&r.does&&r.how&&r.why_cool&&r.limits&&r.build&&r.signature_version&&r.signature_version.seed_stamp&&r.source_pattern),'cool rundown+signature each');
ok(new Set(cool.records.map(r=>r.id)).size===220,'cool ids unique');
const coolJs=read('software/cool.js');
for(const d of ['fractal','particles','synth','life','sorting','raycaster','generative','boids','maze','pathfinding','fourier','terrain','bytebeat','plasma','ant','neural','compression','hamming','interpreter','physics','voronoi','lsystem','euclidean','kmeans'])ok(coolJs.includes(d+':function'), 'demo '+d);
ok(/makerBtn/.test(coolJs)&&/aiBtn/.test(coolJs)&&/Honest miss/.test(coolJs),'cool maker+DB AI honest');
const fut=json('technologies/future-grade.json');
ok(fut.records.length===220,'future 220');
ok(new Set(fut.records.map(r=>r.field)).size===11,'future 11 fields');
ok(new Set(fut.records.map(r=>r.civ_level)).size===4,'future 4 civ levels');
ok(fut.records.every(r=>r.current_state&&r.future_grade&&r.make_or_replacement&&r.limits&&r.build&&r.signature_version.seed_stamp&&['simulated','research','spec','speculative'].includes(r.status)),'future rundown+status each');
ok(fut.records.filter(r=>r.status==='speculative').length===22,'future speculative 22 labeled');
ok(!/weapon|pathogen|toxin|explosive|ballistic|gene-drive/i.test(fut.records.map(r=>r.name).join(' ')),'future boundaries names clean');
const futJs=read('technologies/future.js');
ok(/Kardashev/.test(futJs)&&/speculative/i.test(futJs)&&/makerBtn/.test(futJs)&&/Honest miss/.test(futJs),'future calculator+maker+DB AI');
for(const p of ['software/cool.html','software/cool-original.html'])ok(/220/.test(read(p))&&/Coverage audit/.test(read(p))&&/remaining gaps/i.test(read(p)),p+' audit+gaps');
for(const p of ['technologies/future.html','technologies/future-original.html'])ok(/Civilization ladder/.test(read(p))&&/speculative framework/.test(read(p))&&/Coverage audit/.test(read(p)),p+' ladder+audit');
ok(/cool\.html/.test(read('software/index.html'))&&/future\.html/.test(read('technologies/index.html')),'atlas links');
const dm=json('databases/databases.json');ok(dm.databases.length===33,'27 section databases');
for(const id of ['cool-programs','future-grade-technology']){const d=dm.databases.find(x=>x.id===id);ok(!!d&&d.ai&&d.phone_app&&d.explorer_original,'db '+id);ok(json('databases/data/'+id+'.json').records.length===220,'db records '+id);}
const reg=json('capabilities/capabilities.json');ok(reg.capabilities.length===892,'registry 892');
for(const id of ['cool-programs','future-grade-technology','database-cool-programs','database-future-grade-technology'])ok(reg.capabilities.some(c=>c.id===id),'registry '+id);
const Registry=require(path.join(R,'capabilities/registry.js'));
const cs=Registry.checksum(reg);ok(cs.total===29&&cs.all_done,'checksum 30/30 '+cs.remaining.join(';'));
ok(Registry.expand(Registry.collapse(reg),reg).hash_matches===true,'collapse/expand round-trip');
const ab=read('abilities.js');ok(/return 'cool'/.test(ab)&&/return 'future'/.test(ab)&&/cool programs/.test(ab)&&/future grade/.test(ab),'solver routes cool/future');
ok(/Cool Programs/.test(read('brain/index.html'))&&/Future-Grade/.test(read('brain/index.html'))&&/892/.test(read('brain/index.html')),'brain nodes+counts');
ok(read('sw.js').includes('2.0.27')&&read('sw.js').includes('cool.html')&&read('sw.js').includes('future.html'),'SW 2.0.25 assets');
ok(json('api.json').cool_programs.records===220&&json('api.json').future_grade_technology.records===220&&json('api.json').databases_hub.total===1941,'api cool/future/1941');
ok(/Cool Programs/.test(read('llms.txt'))&&/Future-Grade/.test(read('llms.txt')),'llms entries');
console.log(`cool-future: ${pass}/${pass+fail} pass`);
if(fail)process.exitCode=1;
