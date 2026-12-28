const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
for(const s of ['labs','programs-code','tools','patents-specks','all-things']){for(const f of ['index.html','original.html','accessible.html','accessible.txt','manifest.webmanifest',s+'.json',s+'-signature.json'])ok(fs.existsSync(s+'/'+f),s+'/'+f);const d=JSON.parse(fs.readFileSync(s+'/'+s+'.json','utf8'));ok(d.total>=24,s+' records');ok(fs.readFileSync(s+'/index.html','utf8').includes('linked, not same'),s+' linked');}
const cap=JSON.parse(fs.readFileSync('capabilities/capabilities.json','utf8'));ok(cap.capabilities.length===949,'registry 949');
const reg=require('../capabilities/registry.js');const chk=reg.checksum(cap);ok(chk.passed===chk.total,'checksum');
for(const id of ['labs','programs-code','tools','patents-specks','all-things'])ok(reg.invoke(id,'',cap).text.includes(id+'/'),'invoke '+id);
const db=JSON.parse(fs.readFileSync('databases/databases.json','utf8'));ok(db.databases.length===1563,'section dbs 1563');
ok(fs.readFileSync('index.html','utf8').includes('All Things Map'),'home map');
console.log('all-things-separation '+n+'/'+n+' pass registry 949 checksum '+chk.passed+'/'+chk.total);
