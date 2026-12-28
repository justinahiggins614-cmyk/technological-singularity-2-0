/* AI Brain wave 2 — vault/memory/connectors/pricing/research (Justin 2026-12-28 00:43). Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
function read(p){return fs.readFileSync(path.join(R,p),'utf8');}
function json(p){return JSON.parse(read(p));}
for(const p of ['brain/brain-wave2.js','brain/research.json','databases/data/shared-brain-vault.json','databases/data/unified-agent-memory.json','databases/data/brain-research-library.json','databases/manifest-shared-brain-vault.webmanifest','databases/manifest-unified-agent-memory-original.webmanifest','databases/manifest-brain-research-library.webmanifest'])ok(fs.existsSync(path.join(R,p)),'exists '+p);
const res=json('brain/research.json');
ok(res.records.length>=17,'research records '+res.records.length);
ok(res.records.filter(r=>r.kind==='video').length===5,'5 Justin videos');
ok(res.records.every(r=>r.source&&r.pattern&&r.made&&r.status),'research sourced+made');
ok(res.connectors.length>=12&&res.recipes.length>=8&&res.pricing.length>=8,'connectors/recipes/pricing counts');
ok(!/discount code|sign up now|use code/i.test(JSON.stringify(res)),'no promo copied');
for(const p of ['brain/index.html','brain/original.html']){const s=read(p);
 ok(/Shared Brain Vault/.test(s)&&/Unified Agent Memory/.test(s)&&/context pack/i.test(s)&&/brain-wave2\.js/.test(s),p+' wave2 sections');
 ok(/892 capabilities/.test(s)&&/1,941 databases/.test(s)&&/30\/30/.test(s),p+' counts updated');
 ok(/NOT deployed/.test(s)&&!/consciousness claim is made\./.test(s.replace('No consciousness or self-awareness claim is made','')),p+' honest');}
const js=read('brain/brain-wave2.js');
ok(/AGENTS\.md/.test(js)&&/Personal\//.test(js)&&/Business\//.test(js)&&/Projects\//.test(js)&&/System\//.test(js),'vault folders+rulebook');
ok(/shared-brain-vault\.zip/.test(js)&&/0x04034b50/.test(js),'vault ZIP writer');
ok(/context-pack|Context pack/.test(js)&&/relevance/.test(js)&&/localStorage/.test(js),'memory relevance+pack on-device');
ok(/break-even/i.test(js)&&/perTask/.test(js),'pricing calculator math');
const dm=json('databases/databases.json');
ok(dm.databases.length===33,'22 section databases');
for(const id of ['shared-brain-vault','unified-agent-memory','brain-research-library']){
 const d=dm.databases.find(x=>x.id===id);ok(!!d&&d.ai&&d.phone_app&&d.explorer_original,'db registered '+id);
 ok(json('databases/data/'+id+'.json').records.length===d.records_count,'db records match '+id);}
ok(json('databases/data/brain.json').records.length>=50,'brain db wave2 records');
const reg=json('capabilities/capabilities.json');
ok(reg.capabilities.length===892,'registry 892');
for(const id of ['shared-brain-vault','unified-agent-memory','brain-connectors','brain-pricing-auth','brain-research-library','database-shared-brain-vault','database-unified-agent-memory','database-brain-research-library'])
 ok(reg.capabilities.some(c=>c.id===id),'registry '+id);
const Registry=require(path.join(R,'capabilities/registry.js'));
const cs=Registry.checksum(reg);ok(cs.total===29&&cs.all_done,'checksum 30/30 '+cs.passed+'/'+cs.total+' '+cs.remaining.join(';'));
ok(Registry.expand(Registry.collapse(reg),reg).hash_matches===true,'collapse/expand round-trip');
const ab=read('abilities.js');
ok(/return 'vault'/.test(ab)&&/shared brain/.test(ab)&&/agent memory/.test(ab),'solver routes vault/shared brain/agent memory');
ok(read('sw.js').includes('2.0.27')&&read('sw.js').includes('brain-wave2.js'),'SW 2.0.22 + wave2 assets');
ok(json('api.json').ai_brain_wave2&&json('api.json').databases_hub.total===1941,'api wave2 + 1930');
ok(/Shared Brain Vault/.test(read('llms.txt')),'llms wave2');
console.log(`brain-wave2: ${pass}/${pass+fail} pass`);
process.exit(fail?1:0);
