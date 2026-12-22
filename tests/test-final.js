const fs=require('fs'),crypto=require('crypto');let p=0,f=0;
const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const rd=x=>fs.readFileSync(x,'utf8');
const cont=rd('container/app.js');
t('F1 route non-live no link',cont.includes('aria-disabled')&&cont.includes('no link until it serves'));
t('F1 openHref held',cont.includes('e.status!=="live"')&&!cont.includes('e.planned_url'));
const sw=rd('sw.js');
t('F2 network-first',sw.includes('fresh?Promise.resolve(null)')&&sw.includes('2.0.4'));
t('F2 own caches only',sw.includes("k.indexOf(PREFIX) === 0"));
const idx=rd('index.html');
t('F4 no privacy absolutes',!idx.includes('questions never leave')&&!idx.includes('Never sent to a server'));
t('F7 distinct qa',idx.includes('701 distinct'));
t('F9 freeToUse',rd('site-config.json').includes('"freeToUse": true')&&!rd('site-config.json').includes('freeForever'));
t('completion index',fs.existsSync('completion/index.html'));
t('F5 canonical note',rd('ecosystem/index.html').includes('Canonical count: 43'));
t('F6 llama note',rd('ecosystem/index.html').includes('older snapshot'));
t('F3 unique api',JSON.parse(rd('api.json')).counts?.registry_unique_slugs===143||rd('api.json').includes('"registry_unique_slugs": 143'));
const spec=rd('completion/SIGNATURE-SEED.txt');
for(const seed of ['signature-seed-v1','cat','garden planner','ELF','Singularity 2.0']){
 const h=crypto.createHash('sha256').update('Anonymous of Peace|'+seed).digest('hex');
 t('seed vector '+seed,spec.includes(h));}
t('seed honest',spec.includes('prove consciousness'));
console.log(`\n${p} pass, ${f} fail`);process.exit(f?1:0);
