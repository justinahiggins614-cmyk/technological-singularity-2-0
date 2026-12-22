'use strict';
const fs=require('fs'),path=require('path');
const cand=['../master-ai.js','../v2/ai/master-ai.js'].map(p=>path.join(__dirname,p)).filter(p=>fs.existsSync(p));
if(!cand.length){console.log('FAIL master-ai.js not found');process.exit(1);}
const M=require(cand[0]);
const masterBytes=fs.readFileSync(cand[0]);
const backups=['../master-ai-signature-backup.js','../v2/ai/master-ai-signature-backup.js','../signature-backup/master-ai.js','../signature-backup/v2/ai/master-ai.js','../tools/master-ai-signature-backup.js','../tools/signature-backup/master-ai.js'].map(p=>path.join(__dirname,p)).filter(p=>fs.existsSync(p));
chk_backup: { const okB=backups.length>0&&backups.every(p=>fs.readFileSync(p).equals(masterBytes)); console.log((okB?'PASS':'FAIL')+' signature backup byte-identical ('+backups.length+')'); if(!okB)process.exitCode=1; global.__backupOk=okB; }
let pass=0,fail=0;function chk(name,cond){if(cond){pass++;console.log('PASS',name);}else{fail++;console.log('FAIL',name);}}
for(const cfg of [{name:'Singularity Master AI',subject:'ecosystem'},{name:'Signature Master AI',subject:'Signature Math',seed:'signature-seed-v1'}]){
 const ai=M.createMasterAI(cfg);
 chk(cfg.subject+' calc',/96/.test(ai.reply('what is 12*8').text));
 chk(cfg.subject+' convert',/3\.1069 miles/.test(ai.reply('convert 5 km to miles').text));
 chk(cfg.subject+' percent',/= 12/.test(ai.reply('15% of 80').text));
 const b=ai.reply('build me a garden planner website');
 chk(cfg.subject+' build artifact',b.kind==='artifact'&&b.artifact.report.pass&&b.artifact.zip.length>200);
 chk(cfg.subject+' zip magic',b.artifact.zip[0]===0x50&&b.artifact.zip[1]===0x4b);
 chk(cfg.subject+' registered after test',b.registered.reusable===true);
 chk(cfg.subject+' followup modify',ai.reply('make it more modern').kind==='artifact');
 chk(cfg.subject+' test everything',/checks pass/.test(ai.reply('test everything').text));
 chk(cfg.subject+' memory',/Remembered/.test(ai.reply('my favorite color is teal').text)&&/teal/.test(ai.reply('what is my favorite color').text));
 const r=ai.reply('research semiconductors substitute, email me at a'+'@b.com');
 chk(cfg.subject+' research scrubbed',r.kind==='research'&&!/a@b/.test(r.keywords));
 chk(cfg.subject+' route legal',M.route('file a legal complaint')[0].id==='elf-2-0');
 chk(cfg.subject+' honest cloud',/NOT deployed/.test(ai.reply('are you a cloud ai model').text));
 chk(cfg.subject+' unknown honest',ai.reply('zqxjkvb nonsense').kind==='unknown');
}
chk('30 tools',M.TOOLS.length===30);
chk('adapters labeled',M.adapters().cloud.status.includes('not deployed')&&M.adapters().local.status==='operational');
const broken=[{name:'index.html',content:'<html><head></head><body>hi</body></html>'},{name:'README.txt',content:'x'},{name:'accessible.txt',content:'x'}];
chk('detect failures',!M.testArtifact(broken).pass);
chk('repair fixes',M.testArtifact(M.repairArtifact(broken)).pass);
console.log(pass+'/'+(pass+fail));process.exit((fail||!global.__backupOk)?1:0);
