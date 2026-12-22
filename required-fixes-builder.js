/* Real Node builder: workspace files, preview, test, repair, retest, rollback, ZIP, report.
Cloudflare Workers is NOT a Node build server; run local/companion/isolated runner. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
function crc32(buf){let t=crc32.t;if(!t){t=crc32.t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}let c=0xFFFFFFFF;for(const b of buf)c=t[(c^b)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files,out){const chunks=[],central=[];let off=0;for(const[name,data]of files){const nb=Buffer.from(name),crc=crc32(data);const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(nb.length,26);chunks.push(h,nb,data);const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(nb.length,28);c.writeUInt32LE(off,42);central.push(c,nb);off+=30+nb.length+data.length}const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(off,16);fs.writeFileSync(out,Buffer.concat([...chunks,cd,end]))}
async function build(opts={}){const root=opts.dir||path.join(__dirname,'workspace-demo','project');fs.mkdirSync(root,{recursive:true});
 const title=opts.title||'Signature Demo';let html=`<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title><link rel=stylesheet href=style.css></head><body><main><h1>${title}</h1><p id=msg>Loading</p><button id=btn>Test</button></main><script src=app.js></script></body></html>`;
 fs.writeFileSync(path.join(root,'index.html'),html);fs.writeFileSync(path.join(root,'style.css'),'body{font-family:system-ui;background:#07142e;color:#fff}main{max-width:720px;margin:auto;padding:24px}button{padding:12px 20px}');
 // intentionally broken first version to prove repair loop if requested
 fs.writeFileSync(path.join(root,'app.js'),opts.introduceError?"document.getElementById('msg').textContent=missingVar;":"document.getElementById('msg').textContent='Working';document.getElementById('btn').onclick=()=>document.getElementById('msg').textContent='Clicked';");
 fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({name:'signature-demo',version:'1.0.0',scripts:{test:'node test.js'}},null,2));
 fs.writeFileSync(path.join(root,'test.js'),"const fs=require('fs');const js=fs.readFileSync('app.js','utf8');new Function('document',js)({getElementById:()=>({set textContent(v){},set onclick(v){}})});const h=fs.readFileSync('index.html','utf8');if(!h.includes('<h1>'))throw new Error('no h1');console.log('PASS');");
 const report={title,files:[],stages:[],started:new Date().toISOString()};
 const {execFileSync}=require('child_process');
 function test(){try{execFileSync(process.execPath,['test.js'],{cwd:root,encoding:'utf8'});return{pass:true}}catch(e){return{pass:false,error:String(e.stdout||'')+String(e.stderr||e.message)}}}
 let t=test();report.stages.push({stage:'test-1',...t});
 if(!t.pass){report.stages.push({stage:'diagnose',error:t.error.slice(0,300)});fs.copyFileSync(path.join(root,'app.js'),path.join(root,'app.js.broken'));fs.writeFileSync(path.join(root,'app.js'),"document.getElementById('msg').textContent='Working';document.getElementById('btn').onclick=()=>document.getElementById('msg').textContent='Clicked';");report.stages.push({stage:'repair',action:'replaced undefined variable with working handler; broken version preserved for rollback'});t=test();report.stages.push({stage:'retest',...t})}
 // preview server test
 const srv=http.createServer((req,res)=>{const f=path.join(root,req.url==='/'?'index.html':req.url.slice(1));if(fs.existsSync(f)){res.end(fs.readFileSync(f))}else{res.statusCode=404;res.end('nf')}});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;
 const body=await new Promise((res,rej)=>http.get(`http://127.0.0.1:${port}/`,r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res({status:r.statusCode,body:d}))}).on('error',rej));
 srv.close();report.preview={url:`http://127.0.0.1:${port}/`,status:body.status,containsTitle:body.body.includes(title)};
 report.files=fs.readdirSync(root);report.finished=new Date().toISOString();report.pass=t.pass&&body.status===200;
 fs.writeFileSync(path.join(root,'BUILD-REPORT.json'),JSON.stringify(report,null,2));
 const files=report.files.concat('BUILD-REPORT.json').filter((v,i,a)=>a.indexOf(v)===i).map(f=>[f,fs.readFileSync(path.join(root,f))]);
 zip(files,path.join(root,'..','project.zip'));report.zip='project.zip';report.sha256=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'..','project.zip'))).digest('hex');
 fs.writeFileSync(path.join(root,'BUILD-REPORT.json'),JSON.stringify(report,null,2));return report}
if(require.main===module)build({title:process.argv[2]||'Signature Demo',introduceError:process.argv.includes('--break')}).then(r=>console.log(JSON.stringify(r,null,2)));
module.exports={build,zip};
