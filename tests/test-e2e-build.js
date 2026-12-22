/* Independent E2E: request -> build -> run -> purpose test -> inject failure -> repair -> retest -> ZIP */
const M=require('../master-ai.js');let pass=0,fail=0;
function chk(n,ok){console.log((ok?'PASS':'FAIL')+' '+n);ok?pass++:fail++;}
const ai=M.createMasterAI({name:'Singularity 2.0',subject:'builder'});
const r=ai.reply('build me a tip calculator that splits a bill');
chk('artifact delivered',r.kind==='artifact'&&!!r.artifact);
const art=r.artifact,js=art.files.find(f=>f.name==='app.js').content;
const compute=new Function(js+';return compute;')();
chk('runs: 100 20 4 -> $30/person',compute('100 20 4').includes('Per person $30.00'));
chk('purpose tests pass',art.report.pass&&art.report.total>=12);
chk('zip magic',Buffer.from(art.zip.slice(0,2)).toString()==='PK');
chk('not deployed labeled',art.status.deployed===false&&/NOT deployed/.test(r.text));
// inject failures
let broken=art.files.map(f=>f.name==='index.html'?{...f,content:f.content.replace('<!DOCTYPE html>','').replace(/<title>.*?<\/title>/,'')}:f.name==='app.js'?{...f,content:'function compute(q){return "Working: "+q;}'}:f);
chk('failure detected',!M.testArtifact(broken).pass);
let fixed=M.repairArtifact(broken);
chk('repair+retest passes',M.testArtifact(fixed).pass);
chk('repaired logic real',new Function(fixed.find(f=>f.name==='app.js').content+';return compute;')()('50 10 2').includes('Total $55.00'));
// other kinds real, not echo
[['build me a bmi calculator','70 1.75','BMI 22.9'],['build me a packing checklist','tent, water','2 items'],['build me a word counter','one two three','3 words'],['build me a calculator','12*8+4','= 100']].forEach(([req,inp,exp])=>{
 const a=M.createMasterAI({}).reply(req).artifact;
 const c=new Function(a.files.find(f=>f.name==='app.js').content+';return compute;')();
 chk(req+' real logic',c(inp).includes(exp)&&a.report.pass);});
console.log(pass+'/'+(pass+fail));process.exit(fail?1:0);
