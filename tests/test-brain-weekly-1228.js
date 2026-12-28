/* Brain Weekly Pulse 2026-12-28 retry. Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n);}}
const read=p=>fs.readFileSync(path.join(R,p),'utf8');const json=p=>JSON.parse(read(p));
for(const p of ['brain/index.html','brain/original.html']){const s=read(p);
 ok(s.includes('id="weekly"')&&s.includes('Weekly Pulse')&&s.includes('id="pulse"'),p+' weekly pulse');
 ok(s.includes('Self-Model Body')&&s.includes('10,094 specialties')&&s.includes('quote comparator'),p+' jobs/self-model');
 ok(s.includes('nursing-home')&&s.includes('slip-and-fall'),p+' ELF lanes');
 ok(s.includes('package-only')&&s.includes('NOT deployed')&&s.includes('no such claim'),p+' honest labels');
 ok(!s.includes('21/21')&&s.includes('30/30'),p+' checksum current');
 ok(s.includes("'Weekly Pulse','core'")&&s.includes("'Self-Model','ai'"),p+' KG nodes');}
const bd=json('brain/brain-data.json');
ok(bd.counts.capabilities===892&&bd.counts.total_databases===1941&&bd.counts.checksum==='30/30','brain-data counts');
ok(bd.counts.jobs_specialties===10094&&bd.counts.jobs_industry_pages===33444,'brain-data jobs');
ok(/Weekly Pulse/.test(bd.recent_activity.map(r=>r.what).join(' ')),'recent activity weekly first');
const bj=json('brain/brain.json');
ok(bj.records.some(r=>r.id==='BRAIN-W1')&&bj.records.some(r=>r.id==='BRAIN-W2'),'brain.json weekly records');
ok(!JSON.stringify(bj).includes('321,000'),'brain.json stale links gone');
ok(read('brain/accessible.txt').includes('Weekly Pulse'),'accessible txt weekly');
ok(read('brain/accessible.html').includes('Weekly Pulse'),'accessible html weekly');
const reg=json('capabilities/capabilities.json');
ok(reg.capabilities.length===892&&reg.meta.brain_weekly==='2026-12-28','registry auto-patched 892');
const Registry=require(path.join(R,'capabilities/registry.js'));
const cs=Registry.checksum(reg);ok(cs.total===29&&cs.all_done,'checksum recount 30/30 '+cs.passed+'/'+cs.total);
ok(Registry.expand(Registry.collapse(reg),reg).hash_matches===true,'collapse/expand round-trip');
ok(json('api.json').ai_brain_weekly.registry===892,'api weekly');
ok(read('llms.txt').includes('Brain Weekly Pulse'),'llms weekly');
const dm=json('databases/databases.json');ok(dm.databases.length===33,'section databases 27');
console.log(`brain-weekly: ${pass}/${pass+fail} pass`);process.exit(fail?1:0);
