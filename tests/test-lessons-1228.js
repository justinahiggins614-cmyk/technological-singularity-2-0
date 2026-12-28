/* Lesson Archives + PC + textbook (Justin 2026-12-28 01:42-01:43). Node. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let pass=0,fail=0;function ok(c,n){if(c)pass++;else{fail++;console.log('FAIL',n)}}
function read(p){return fs.readFileSync(path.join(R,p),'utf8')}function json(p){return JSON.parse(read(p))}
for(const p of ['lessons/index.html','lessons/original.html','lessons/lessons.js','lessons/lessons.json','lessons/accessible.txt','lessons/manifest.webmanifest','lessons/manifest-original.webmanifest','databases/data/lessons.json','databases/manifest-lessons.webmanifest','databases/manifest-lessons-original.webmanifest'])ok(fs.existsSync(path.join(R,p)),'exists '+p);
const d=json('lessons/lessons.json');
ok(d.records.length===248,'248 records');ok(d.counts.subjects===14,'14 subjects');
ok(d.records.filter(r=>r.type==='pc-lesson').length===36,'36 PC lessons');
ok(d.records.filter(r=>r.type==='textbook-chapter').length===75,'75 textbook chapters');
ok(d.records.every(r=>r.rundown.what&&r.rundown.does&&r.rundown.how&&r.rundown.limits&&r.signature_version.seed_stamp&&r.sections.length===4&&r.quiz.length===2&&r.flashcards.length===2&&r.steps.length===6),'full rundown+Signature+sections+quiz+cards each');
ok(new Set(d.records.map(r=>r.id)).size===248,'unique ids');
ok(d.coverage_audit.missing_named.length>=4,'missing named honestly');
for(const s of ['PC','Math','Science','Code','Language','History','Art','Music','Business','Health','Life Skills','Trades','AI','Signature System'])ok(d.paths[s]&&d.paths[s].length>=12,'path '+s);
for(const p of ['lessons/index.html','lessons/original.html']){const s=read(p);
 ok(/Lesson Archives/.test(s)&&/Textbook Maker/.test(s)&&/not accredited/.test(s)&&/lessons\.js/.test(s),p+' sections honest');}
const js=read('lessons/lessons.js');
ok(/lessons-sm2/.test(js)&&/ef/.test(js)&&/interval/.test(js),'SM-2 flashcards');
ok(/lessons-progress/.test(js)&&/Mark complete/.test(js),'progress on-device');
ok(/CHAPTER/.test(js)&&/ANSWERS/.test(js)&&/textbook-/.test(js),'textbook maker chapters+answers');
ok(/binary/.test(js)&&/percent|% of B/.test(js),'calculator/simulator');
const dm=json('databases/databases.json');ok(dm.databases.length===41,'27 section databases');
const db=dm.databases.find(x=>x.id==='lessons');ok(!!db&&db.ai&&db.phone_app&&db.explorer_original,'db registered lessons');
ok(json('databases/data/lessons.json').records.length===248,'db records 248');
const reg=json('capabilities/capabilities.json');ok(reg.capabilities.length===919,'registry 919');
for(const id of ['lesson-archives','pc-lessons','textbook-lessons','database-lessons'])ok(reg.capabilities.some(c=>c.id===id),'registry '+id);
const Registry=require(path.join(R,'capabilities/registry.js'));
const cs=Registry.checksum(reg);ok(cs.total===30&&cs.all_done,'checksum 30/30 '+cs.passed+'/'+cs.total+' '+cs.remaining.join(';'));
ok(Registry.expand(Registry.collapse(reg),reg).hash_matches===true,'collapse/expand round-trip');
const ab=read('abilities.js');ok(/return 'lessons'/.test(ab)&&/pc lessons/.test(ab)&&/textbook/.test(ab),'solver routes lessons/learn/course/pc/textbook');
ok(read('sw.js').includes('2.0.30')&&read('sw.js').includes('lessons/lessons.json'),'SW 2.0.25 + lessons assets');
ok(json('api.json').lesson_archives.records===248&&json('api.json').databases_hub.total===1959,'api lessons + 1931');
ok(/Lesson Archives/.test(read('llms.txt')),'llms lessons');
ok(/Lessons/.test(read('brain/index.html'))&&/904/.test(read('brain/index.html')),'brain node+counts');
console.log(`lessons: ${pass}/${pass+fail} pass`);process.exit(fail?1:0);
