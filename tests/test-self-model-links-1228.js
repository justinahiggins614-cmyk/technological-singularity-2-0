/* AI Self-Model + links republish + automatic patch gate (Justin 2026-12-28 03:34 EST). Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
function read(p){return fs.readFileSync(path.join(R,p),'utf8');}
function json(p){return JSON.parse(read(p));}
for(const p of ['self-model/index.html','self-model/original.html','self-model/accessible.html','self-model/accessible.txt','self-model/manifest.webmanifest','self-model/manifest-original.webmanifest','self-model/app/manifest.webmanifest','self-model/databases/self-model-public.json','self-model/databases/self-model-signature.json','self-model/generator/generate.py','self-model/generator/db_ai.py','self-model/generator/calculator.py','databases/data/self-model.json','databases/data/self-model-signature.json','databases/manifest-self-model.webmanifest','capabilities/wiring/wiring-manifest.json','capabilities/wiring/APPLIED-CHECKLIST.txt','brain/archive-preserved-2026-12-28/original.html','brain/archive-preserved-2026-12-28/HASHES.txt'])ok(fs.existsSync(path.join(R,p)),'exists '+p);
const pub=json('self-model/databases/self-model-public.json');
ok(pub.systems.length===45&&pub.science_standard.length===10&&pub.components.length===15,'self-model 45/10/15');
ok(pub.infinite_possibilities.combinatorial_total===19200,'possibilities 19200');
ok(/No claim of consciousness/.test(read('self-model/index.html')),'honest label');
ok(json('databases/data/self-model.json').records.length===45&&json('databases/data/self-model-signature.json').records.length===45,'db pair 45 each');
const reg=json('capabilities/capabilities.json');ok(reg.capabilities.length===904,'registry 904');
for(const id of ['ai-self-model','database-self-model','self-model-possibilities-generator','self-model-calibration-calculator'])ok(reg.capabilities.some(c=>c.id===id),'registry '+id);
const Registry=require(path.join(R,'capabilities/registry.js'));const cs=Registry.checksum(reg);
ok(cs.total===30&&cs.all_done,'checksum 30/30 '+cs.remaining.join(';'));
ok(Registry.expand(Registry.collapse(reg),reg).hash_matches===true,'collapse/expand round-trip');
ok(reg.meta.links_total===4577377&&reg.meta.links_curated===174568,'meta links counts');
ok(json('links/stats.json').unique_urls===4577377&&json('links/stats.json').curated_library===174568,'links stats republished');
ok(json('links/front-doors.json').total_unique_urls===4577377,'front doors count');
for(const f of ['LINKS-LIBRARY.txt.gz','links-library.json.gz','links-database-public.jsonl.gz','links-database-signature.jsonl.gz'])ok(fs.statSync(path.join(R,'links/downloads',f)).size>1000000,'download '+f);
const ab=read('abilities.js');ok(/return 'selfmodel'/.test(ab)&&/self-model/.test(ab)&&/4,577,377/.test(ab),'solver route selfmodel+links');
ok(/AI Self-Model Body/.test(read('brain/index.html'))&&/904/.test(read('brain/index.html')),'brain node+counts');
ok(json('brain/brain-data.json').counts.capabilities===904&&json('brain/brain-data.json').counts.total_databases===1949&&json('brain/brain-data.json').counts.links===4577377,'brain-data sync');
ok(/data-countup="904"/.test(read('index.html'))&&/data-countup="1949"/.test(read('index.html'))&&/453<\/b>Maker entries covering 264/.test(read('index.html')),'homepage sync 904/1949/453-264');
ok(json('api.json').ai_self_model.systems===45&&json('api.json').databases_hub.total===1949&&json('api.json').links_library.unique_urls===4577377,'api self-model/links/1949');
ok(json('capabilities/wiring/wiring-manifest.json').counts.capabilities===384,'wiring 384 backfilled');
ok(/NOT done until patch \+ links \+ preserve/.test(read('capabilities/wiring/APPLIED-CHECKLIST.txt')),'patch gate checklist');
ok(read('sw.js').includes('2.0.30')&&read('sw.js').includes('self-model'),'SW 2.0.25');
ok(/AI Self-Model Body/.test(read('llms.txt')),'llms entry');
console.log(`self-model-links: ${pass}/${pass+fail} pass`);if(fail)process.exitCode=1;
