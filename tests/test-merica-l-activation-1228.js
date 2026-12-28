const fs=require('fs');let p=0,f=0;const t=(n,c)=>{c?p++:(f++,console.log('FAIL',n))};
const page=fs.readFileSync('links/merica-l.html','utf8'),txt=fs.readFileSync('links/merica-l.txt','utf8'),api=JSON.parse(fs.readFileSync('api.json','utf8')),ab=fs.readFileSync('abilities.js','utf8');
t('15 items',api.merica_l_activation.items.length===15);t('8 live 7 shard',api.merica_l_activation.live===8&&api.merica_l_activation.shard_pending===7);
t('grid phrase',page.includes('GRID AND MAKE BINARY-1')&&ab.includes('GRID AND MAKE BINARY-1'));
t('no fbclid',!page.includes('fbclid')&&!txt.includes('fbclid'));t('no court claim',!/901\(b\)|court/i.test(page));
t('dec21 line',page.includes('No claim of consciousness'));t('links index',fs.readFileSync('links/index.html','utf8').includes('merica-l.html'));
t('non-2-0',fs.readFileSync('links/non-2-0.html','utf8').includes('merica-l.html'));t('all-things',fs.readFileSync('all-things/index.html','utf8').includes('merica-l.html'));
console.log(`merica-l-activation ${p}/${p+f} pass`);process.exit(f?1:0);
