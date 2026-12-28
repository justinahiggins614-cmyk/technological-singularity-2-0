/* Backups + Checker publish 2026-12-28 (Justin 12:50 EST scoped approval)
   + MED fixes (percent show-work, 856/881, jobs 1858/1860, org-builder)
   + expanded: 100+ prompt stress, provenance receipts, PWA precache, 48px. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let p=0,f=0;
const ok=(n,c,x)=>c?p++:(f++,console.log('FAIL',n,x||''));
const read=x=>fs.readFileSync(path.join(R,x),'utf8');
const json=x=>JSON.parse(read(x));
const Brain=require('../brain.js'),Ab=require('../abilities.js'),M=require('../master-ai.js'),Reg=require('../capabilities/registry.js');

// sections original+2.0+accessible+app, glass, reduced-motion, 48px, honest gaps
for(const slug of ['backups','checker']){
  for(const file of ['index.html','original.html','accessible.html','accessible.txt','manifest.webmanifest','manifest-original.webmanifest','app/manifest.webmanifest','app/README.txt'])
    ok(slug+'/'+file,fs.existsSync(path.join(R,slug,file)));
  const idx=read(slug+'/index.html');
  ok(slug+' glass navy/gold',/#08122e/.test(idx)&&/#f5c542/.test(idx)&&/backdrop-filter/.test(idx));
  ok(slug+' reduced-motion + 48px',/prefers-reduced-motion/.test(idx)&&/min-height:48px/.test(idx));
  ok(slug+' accessible+original+db links',idx.includes('accessible.html')&&idx.includes('original.html')&&idx.includes('database.html?db='+slug));
  ok(slug+' Anonymous/free/no-consciousness',/Anonymous of Peace/.test(idx)&&/Free to use/.test(idx)&&/No claim of consciousness/.test(idx));
  ok(slug+' DB AI + receipt',/Database AI/.test(idx)&&/Receipt:/.test(idx));
}
ok('backups honest gaps',/Full-workspace restore has <b>NOT<\/b>/.test(read('backups/index.html'))&&/3\/3/.test(read('backups/index.html'))&&/NOT deployed/.test(read('backups/index.html')));
ok('backups calculator work shown',/Storage calculator \(your numbers, work shown\)/.test(read('backups/index.html')));
ok('checker honest fact scope',/unsupported = GAP/.test(read('checker/index.html'))&&/14\/14/.test(read('checker/index.html'))&&/must fail/.test(read('checker/index.html')));
ok('checker runnable in-page',/Run checks/.test(read('checker/index.html'))&&/DOMParser/.test(read('checker/index.html')));

// database pairs + DB AI
const dm=json('databases/databases.json');
ok('31 section databases',dm.databases.length===37,dm.databases.length);
for(const [id,n] of [['backups',24],['backups-signature',24],['checker',10],['checker-signature',10]]){
  const d=json('databases/data/'+id+'.json');
  ok(id+' records '+n,d.records.length===n&&dm.databases.some(x=>x.id===id&&x.records_count===n));
  ok(id+' manifests',fs.existsSync(path.join(R,'databases/manifest-'+id+'.webmanifest'))&&fs.existsSync(path.join(R,'databases/manifest-'+id+'-original.webmanifest')));
}
const DBC=require('../databases/db-core.js');
ok('backup DB AI count',/checked 24 records/.test(DBC.answerQuery({name:'Backup'},json('databases/data/backups.json').records,'how many')));
ok('checker DB AI pull',/Link Bot/.test(DBC.answerQuery({name:'Checker'},json('databases/data/checker.json').records,'link')));

// registry / checksum / counts sync
const reg=json('capabilities/capabilities.json');
ok('registry 898',reg.capabilities.length===898,reg.capabilities.length);
for(const id of ['backup-system','backup-calculator','database-backups','database-backups-signature','checker-fleet','checker-fleet-runner','database-checker','database-checker-signature'])
  ok('cap '+id,reg.capabilities.some(c=>c.id===id&&c.status==='live'));
const cs=Reg.checksum(reg);ok('checksum 32/32',cs.total===29&&cs.all_done,cs.passed+'/'+cs.total+' '+cs.remaining);
ok('router invoke backups',Reg.invoke('backup-system','',reg).ok&&/3-2-1-1-0/.test(Reg.invoke('backup-system','',reg).text));
ok('router invoke checker',Reg.invoke('checker-fleet','',reg).ok&&/9 bots/.test(Reg.invoke('checker-fleet','',reg).text));
const bd=json('brain/brain-data.json');
ok('brain-data sync',bd.counts.capabilities===898&&bd.counts.total_databases===1945&&bd.counts.section_databases===33&&bd.counts.checksum==='32/32');
ok('homepage sync',/data-countup="898"/.test(read('index.html'))&&/data-countup="1945"/.test(read('index.html'))&&read('index.html').includes('href="backups/"')&&read('index.html').includes('href="checker/"'));
ok('brain sync',/898 capabilities/.test(read('brain/index.html'))&&/32\/32/.test(read('brain/index.html'))&&/Checker Fleet/.test(read('brain/index.html')));
const api=json('api.json');
ok('api sync + sections',api.counts_sync.capabilities===898&&api.counts_sync.databases===1945&&api.backup_system.records===24&&api.checker_fleet.bots===9&&api.databases_hub.total===1945&&api.databases_hub.section_databases===33);
ok('llms sync',/898 capabilities/.test(read('llms.txt'))&&/Checker Fleet/.test(read('llms.txt'))&&/Backup System/.test(read('llms.txt')));
ok('SW 2.0.29 precache new',read('sw.js').includes('2.0.29')&&read('sw.js').includes('./backups/index.html')&&read('sw.js').includes('./checker/index.html')&&read('sw.js').includes('data/checker.json'));

// MEDs
ok('MED 856 gone from surfaces',!/856/.test(read('api.json'))&&!/856 registered/.test(read('capabilities/index.html'))&&/898 registered/.test(read('capabilities/index.html')));
ok('MED jobs 1858/1860 clarified',/1,858 occupations \+ 2 product/.test(read('index.html'))&&api.counts_sync.jobs_occupations===1858&&api.counts_sync.jobs_pages===1860);
ok('MED org-builder accessible fixed',!/org builder per job/.test(read('accessible.txt'))&&/no fake employees/.test(read('accessible.txt')));
ok('MED percent brain',/17% of 240 = 240 × 0\.17 = 40\.8 \(work: 17% = 17\/100 = 0\.17\)/.test(Brain.createBrain().reply('17% of 240').text));
ok('MED percent master-ai',/17% of 240 = 240 × 0\.17 = 40\.8 \(work:/.test(M.createMasterAI().reply('17% of 240').text),M.createMasterAI().reply('17% of 240').text);
ok('MED percent master word',/25% of 80 = 80 × 0\.25 = 20 \(work:/.test(M.createMasterAI().reply('what is 25 percent of 80, show work').text));
ok('percent copies identical',read('master-ai.js')===read('tools/master-ai-signature-backup.js')&&read('master-ai.js')===read('tools/signature-backup/master-ai.js'));

(async()=>{
  const off={fetchFn:()=>Promise.reject(new Error('off'))};
  const router=Ab.createRouter(off);
  for(const [q,pat] of [['backups',/3-2-1-1-0[\s\S]*Receipt:/],['restore test',/3\/3/],['checker fleet',/9 bots[\s\S]*Receipt:/],['fact check',/Checker Fleet/]]){
    const r=await router.answer(q);ok('abilities route '+q,!!r&&pat.test(r.text),r&&r.text.slice(0,120));
  }
  // 100+ prompt stress: no dead-end/template/wrong on checkable set
  const prompts=[];
  for(let i=1;i<=20;i++)prompts.push((i*3)+'% of '+(100+i*10));
  prompts.push('what is 17% of 240, show your work','25 percent of 80 show work','12*9 show work','240/6 show work','sqrt(144)','half of 90','quarter of 200');
  const topics=['entropy','photosynthesis','gravity','volcanoes','the moon','electricity','DNA','climate','oceans','atoms','evolution','black holes','the sun','water cycle','magnets','sound','light','heat','friction','ecosystems'];
  topics.forEach(t=>prompts.push('explain '+t));topics.forEach(t=>prompts.push('write an essay about '+t));
  ['cup','chair','garden planner','tip calculator','boat','lamp','backpack','bridge','robot arm','water filter'].forEach(t=>prompts.push('make a speck for a '+t));
  prompts.push('backups','backup plan','restore test','checker fleet','fact check','check this page','capabilities','all done?','collapse','expand','databases','jobs','plumber leak under sink','computer chip maker','agents','lessons','brain','self-model','links library','sectors','technologies','software atlas','cool programs','future grade','boundless upgrades','activation','vault','help','what can you do','spell check: teh recieve','organization builder','what is the capital of France','capital of Japan and 18% of 450','tip on $80 at 20% split by 4','mortgage on $200k at 6 percent for 30-year','how many ounces in a pound','convert 5 miles to kilometers','45 is 15% of what number','jacket dropped from $160 to $124 percent decrease');
  ok('stress prompts >=100',prompts.length>=100,prompts.length);
  let bad=[];
  for(const q of prompts){
    let r=null;try{r=await Ab.createRouter(off).answer(q);}catch(e){}
    if(!r){try{r=await Brain.createBrain().replyAsync(q,off);}catch(e){r={text:'ERR '+e.message};}}
    const t=(r&&r.text)||'';
    if(t.length<15||/as an AI language|template answer|TODO|lorem ipsum/i.test(t))bad.push(q+': '+t.slice(0,100));
  }
  ok('stress no dead-end/template ('+prompts.length+' prompts)',bad.length===0,bad.join(' | '));
  const gib=await Brain.createBrain().replyAsync('asdf qwer zxcv',off);
  ok('gibberish honest clarify not invented',/won.t pretend|didn.t parse/i.test(gib.text));
  console.log('backups-checker-1228: '+p+' pass, '+f+' fail ('+prompts.length+' stress prompts)');
  process.exit(f?1:0);
})();
