/* AI Brain + Boundless Upgrades (Justin 2026-12-28). Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c){pass++;}else{fail++;console.log('FAIL',n);}}
function read(p){return fs.readFileSync(path.join(R,p),'utf8');}
function json(p){return JSON.parse(read(p));}
for(const p of ['brain/index.html','brain/original.html','brain/brain.json','brain/manifest.webmanifest','brain/manifest-original.webmanifest','brain/accessible.html','brain/accessible.txt','upgrades/index.html','upgrades/original.html','upgrades/upgrades.json','upgrades/manifest.webmanifest','upgrades/manifest-original.webmanifest','upgrades/accessible.html','upgrades/accessible.txt','databases/data/brain.json','databases/data/boundless-upgrades.json','databases/manifest-brain.webmanifest','databases/manifest-boundless-upgrades.webmanifest'])ok(fs.existsSync(path.join(R,p)),'exists '+p);
const up=json('upgrades/upgrades.json');
ok(up.records.length>=200,'upgrades >=200: '+up.records.length);
ok(up.fields.length>=20,'fields >=20');
ok(up.signature_records.length===up.records.length,'signature pair equal');
ok(new Set(up.records.map(r=>r.id)).size===up.records.length,'unique ids');
ok(up.records.every(r=>r.field&&r.type&&r.data_fields.length>=8&&r.current_state&&r.boundless_upgrade&&r.binary_limit&&r.demo&&['live','research','speculative'].includes(r.status)),'record schema complete');
ok(up.records.every(r=>!/infinite|perpetual/i.test(r.boundless_upgrade)),'no infinite claims');
const brain=json('brain/brain.json');ok(brain.regions.length===6,'6 regions');
const bp=read('brain/index.html');
ok(/Memory graph/.test(bp)&&/Ask the brain/.test(bp)&&/Learning log/.test(bp)&&/NOT deployed/.test(bp),'brain page honest + working parts');
ok(/canvas/.test(bp)&&/prefers-reduced-motion/.test(bp),'brain visual + reduced motion');
const upp=read('upgrades/index.html');
ok(/Universal upgrade maker/.test(upp)&&/Binary lab/.test(upp)&&/entropy/i.test(upp),'upgrades demo+maker');
const dm=json('databases/databases.json');
ok(dm.databases.some(d=>d.id==='brain')&&dm.databases.some(d=>d.id==='boundless-upgrades'),'databases registered');
ok(json('databases/data/boundless-upgrades.json').records.length===up.records.length*2,'db pair count');
const reg=json('capabilities/capabilities.json');
for(const id of ['ai-brain','boundless-upgrades','database-brain','database-boundless-upgrades'])ok(reg.capabilities.some(c=>c.id===id),'registry '+id);
ok(reg.meta.brain===true&&reg.meta.upgrades_total>=200,'meta brain/upgrades');
const Registry=require(path.join(R,'capabilities/registry.js'));
const cs=Registry.checksum(reg);ok(cs.total===29,'checksum 23 criteria: '+cs.total);
ok(cs.all_done,'checksum all done: '+cs.remaining.join(';'));
const c1=Registry.collapse(reg),ex=Registry.expand(c1,reg);
ok(ex.hash_matches===true,'collapse/expand round-trip');
const ab=read('abilities.js');
ok(/return 'brain'/.test(ab)&&/return 'upgrades'/.test(ab),'solver routes brain/upgrades/binary');
ok(read('sw.js').includes('2.0.26')&&read('sw.js').includes('./brain/')&&read('sw.js').includes('./upgrades/'),'sw bump + assets');
ok(read('index.html').includes('brain/')&&read('index.html').includes('upgrades/'),'homepage links');
ok(/Brain contains ALL/.test(bp)&&/Tracks/.test(bp)&&/Monitors/.test(bp)&&/Thinks/.test(bp)&&/Learns/.test(bp),'brain contains all + tracks/monitors/thinks/learns');
ok(/Brain made of data/.test(bp)&&/datagraph/.test(bp)&&/Download graph data/.test(bp),'data graph');
ok(/health check/i.test(bp)&&/snapshot/i.test(bp)&&/Forget learning log/.test(bp),'monitor/snapshot/forget');
ok(!/conscious|self-aware/i.test(bp.replace('No consciousness or self-awareness claim is made','').replace('No claim of consciousness or self-awareness is made','')),'no consciousness claim');
ok(/Knowledge graph that thinks/.test(bp)&&/kginsights/.test(bp)&&/Grow graph/.test(bp),'knowledge graph thinks');
ok(/Second brain/.test(bp)&&/Query the wiki/.test(bp)&&/Export backup ZIP/.test(bp)&&/Backlinks/.test(bp),'second brain wiki layer');
console.log(`brain-upgrades: ${pass}/${pass+fail} pass`);
process.exit(fail?1:0);
