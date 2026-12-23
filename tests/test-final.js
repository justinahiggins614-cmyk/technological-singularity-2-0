const fs=require('fs'),crypto=require('crypto');let p=0,f=0;
const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const rd=x=>fs.readFileSync(x,'utf8');
const cont=rd('container/app.js');
t('F1 route non-live no link',cont.includes('aria-disabled')&&cont.includes('no link until it serves'));
t('F1 openHref held',cont.includes('e.status!=="live"')&&!cont.includes('e.planned_url'));
const sw=rd('sw.js');
t('F2 network-first',sw.includes('fresh?Promise.resolve(null)')&&/singularity-v2-2\.0\.\d+/.test(sw));
t('F2 own caches only',sw.includes("k.indexOf(PREFIX) === 0"));
const idx=rd('index.html')+rd('options.html'); /* two pages */
t('F4 no privacy absolutes',!idx.includes('questions never leave')&&!idx.includes('Never sent to a server'));
t('F7 distinct qa',idx.includes('701 distinct'));
t('F9 freeToUse',rd('site-config.json').includes('"freeToUse": true')&&!rd('site-config.json').includes('freeForever'));
t('completion index',fs.existsSync('completion/index.html'));
t('F5 canonical note',rd('ecosystem/index.html').includes('Canonical ecosystem count: 43'));
t('F6 llama note current snapshot',rd('ecosystem/index.html').includes('Llama flagship page now carries the current snapshot counts (88,336')&&!rd('ecosystem/index.html').includes('older snapshot'));
t('F3 unique api',JSON.parse(rd('api.json')).counts?.registry_unique_slugs===145||rd('api.json').includes('"registry_unique_slugs": 145'));
const spec=rd('completion/SIGNATURE-SEED.txt');
for(const seed of ['signature-seed-v1','cat','garden planner','ELF','Singularity 2.0']){
 const h=crypto.createHash('sha256').update('Anonymous of Peace|'+seed).digest('hex');
 t('seed vector '+seed,spec.includes(h));}
t('seed honest',spec.includes('prove consciousness'));

/* checker2212 gaps 2-4 */
t('checker2212 completion trio exists',['completion/llms.txt','completion/api.json','completion/accessible.txt','completion/accessible.html'].every(x=>fs.existsSync(x)));
t('checker2212 completion llms links final+seed',rd('completion/llms.txt').includes('completion/FINAL-REPORT.txt')&&rd('completion/llms.txt').includes('completion/SIGNATURE-SEED.txt')&&rd('completion/llms.txt').includes('Anonymous of Peace'));
t('checker2212 completion api links final+seed',(()=>{const a=JSON.parse(rd('completion/api.json'));return a.final_report.endsWith('completion/FINAL-REPORT.txt')&&a.signature_seed.endsWith('completion/SIGNATURE-SEED.txt')&&a.snapshot.databases===88336;})());
t('checker2212 qa accessible.txt index',rd('qa/accessible.txt').includes('44 AI databases')&&rd('qa/accessible.txt').includes('/qa/elf.txt')&&rd('qa/accessible.txt').includes('general legal information only'));
t('checker0012 FINAL-REPORT F8 note + test count date',rd('completion/FINAL-REPORT.txt').includes('F8 Numbering note')&&rd('completion/FINAL-REPORT.txt').includes('1035/1035 tests pass (2026-12-22'));
t('checker2212 root llms final+seed links',rd('llms.txt').includes('completion/FINAL-REPORT.txt')&&rd('llms.txt').includes('completion/SIGNATURE-SEED.txt'));
t('checker2212 root api final+seed links',(()=>{const a=JSON.parse(rd('api.json'));return a.completion.final_report.endsWith('FINAL-REPORT.txt')&&a.completion.signature_seed.endsWith('SIGNATURE-SEED.txt')&&a.qa.plain_text.endsWith('qa/accessible.txt');})());
console.log(`\n${p} pass, ${f} fail`);process.exit(f?1:0);
