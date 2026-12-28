/* Links library + registry imports + sectors/technologies/software atlases
   + visual wave. Justin 2026-12-27 23:33-23:36 EST. */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const R=path.join(__dirname,'..');let pass=0,fail=0;
function ok(c,m){if(c)pass++;else{fail++;console.log('FAIL',m)}}
const read=f=>fs.readFileSync(path.join(R,f),'utf8');
const jread=f=>JSON.parse(read(f));
const fd=jread('links/front-doors.json');
ok(fd.total_unique_urls===4577377&&fd.curated_library_entries===174568&&fd.research_pair_entries===8295,'links counts');
ok(fd.entries.length===173&&fd.entries.every(e=>e.name&&e.description&&e.url&&e.status),'every front door name+description+url+status');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');const sorted=[...fd.entries].sort((a,b)=>(norm(a.category)+norm(a.name))<(norm(b.category)+norm(b.name))?-1:1);
ok(JSON.stringify(sorted.map(e=>e.url))===JSON.stringify(fd.entries.map(e=>e.url)),'organized categorized alphabetized');
for(const gz of fs.readdirSync(path.join(R,'links/downloads'))){
  const buf=fs.readFileSync(path.join(R,'links/downloads',gz));
  let okGz=true;try{zlib.gunzipSync(buf)}catch(e){okGz=false}
  ok(okGz&&buf.length>1000,'gz valid '+gz+' '+buf.length);
}
for(const f of ['links/index.html','links/original.html','links/accessible.html','links/accessible.txt','links/links.js',
 'sectors/index.html','sectors/original.html','sectors/accessible.txt','sectors/sectors.json',
 'technologies/index.html','technologies/original.html','technologies/accessible.txt','technologies/technologies.json',
 'software/index.html','software/original.html','software/accessible.txt','software/software.json','visual-wave.js'])
  ok(fs.existsSync(path.join(R,f)),f+' exists');
ok(read('links/index.html').includes('linkSky')&&read('links/index.html').includes('catChart')&&read('links/index.html').includes('Links Database AI'),'links visual constellation+chart+AI');
ok(read('links/links.js').includes('prefers-reduced-motion'),'reduced-motion guard');
const sec=jread('sectors/sectors.json');
ok(sec.counts.sectors===20&&sec.entries.length===204&&sec.entries.some(e=>e.era==='future')&&sec.entries.some(e=>e.era==='past'),'sectors atlas past/present/future');
ok(read('sectors/index.html').includes('timeline')&&read('sectors/index.html').includes('Universal sector maker'),'sectors timeline+maker');
const tech=jread('technologies/technologies.json'),sw=jread('software/software.json');
ok(tech.counts.technologies===16&&tech.counts.ways_ai===12&&tech.counts.ways_web===8,'technologies+ways counts');
ok(sw.entries.length===16,'software atlas count');
ok(read('technologies/atlas.js').includes('logUse')&&read('technologies/index.html').includes('dogfood'),'dogfood demos + usage log');
const reg=jread('capabilities/capabilities.json');
ok(reg.capabilities.length===898,'registry total '+reg.capabilities.length);
ok(reg.capabilities.filter(c=>c.id.startsWith('website-type:')).length===453,'Maker 453 entries / 264 types imported');
ok(reg.capabilities.filter(c=>c.id.startsWith('elf-profession-')).length===72,'ELF 72 imported');
ok(reg.capabilities.filter(c=>c.id.startsWith('signature-network:')).length===9,'Signature 9 imported');
ok(new Set(reg.capabilities.map(c=>c.id)).size===reg.capabilities.length,'ids unique');
ok(reg.capabilities.every(c=>c.runtime&&c.upgrade&&c.description),'every capability labeled+described');
const Rg=require(path.join(R,'capabilities/registry.js'));
const cs=Rg.checksum(reg);
ok(cs.total===29&&cs.all_done,'checksum 23/21 '+cs.passed+'/'+cs.total+' '+cs.remaining.join(';'));
const col=Rg.collapse(reg),ex=Rg.expand(col,reg);
ok(ex.hash_matches&&ex.total===reg.capabilities.length,'collapse-expand round-trip new hash');
const bad=JSON.parse(JSON.stringify(reg));bad.meta.links_library=false;
ok(!Rg.checksum(bad).all_done,'checksum fails honestly without links');
const A=require(path.join(R,'abilities.js'));
ok(A.intent('links')==='links'&&A.intent('sectors')==='sectors'&&A.intent('technologies')==='technologies','solver atlas routing');
ok(read('index.html').includes('heroNet')&&read('index.html').includes('links/'),'homepage visual network + links nav');
ok(read('capabilities/index.html').includes('capMap'),'capabilities visual map');
ok(read('sw.js').includes('2.0.29')&&read('sw.js').includes('./links/index.html'),'SW 2.0.22 links assets');
const man=jread('databases/databases.json');
ok(man.databases.length===37&&man.databases.some(d=>d.id==='links'),'22 section databases incl links');
for(const id of ['links','sectors','technologies','software']){
  const d=jread('databases/data/'+id+'.json');
  ok(d.records.length>0&&d.ai.name&&d.phone_app.name,id+' own database+AI+app');
}
ok(!/cloud (vision|database AI) is deployed/.test(read('links/index.html')+read('technologies/index.html')),'no fake cloud claim');
console.log('links-visual-1227: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
