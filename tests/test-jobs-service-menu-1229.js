/* Hourly 2026-12-29 22:12: service menu & price list builder, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planServiceMenu === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const a = C.planServiceMenu(plumber, { project:'Corner plumbing', effective:'2026-12-29',
  items:'Leak repair callout | service | repairs | 95 | visit | 60 | diagnosis and minor fix, parts extra | active | yes\n' +
        'Water heater install | package | installs | 1450 | job | 240 | heater, fittings, haul-away | active | no\n' +
        'Full repipe | service | installs | quote | job |  | site survey then written quote | active | no\n' +
        'Seasonal tune-up | service | maintenance | 79 | visit | 45 | inspection checklist | paused | no' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.active===3 && a.paused===1 && a.featured===1 && a.quoteOnly===1, 'counts');
ok(a.oneEach===1545 && a.avg===772.5 && a.lo===95 && a.hi===1450, 'prices '+a.oneEach);
ok(a.totalMins===300 && a.categories===3, 'duration/categories '+a.totalMins+'/'+a.categories);
ok(a.text.includes('PUBLISH-READY: yes'), 'ready wording');
ok(a.text.includes('invents no market price'), 'honesty');
ok(a.text.includes('QUOTE-ONLY'), 'quote flag');
ok(a.text.indexOf('Leak repair') < a.text.indexOf('Water heater'), 'featured first');
ok(a.csv.startsWith('name,kind,category,price,unit,duration_minutes'), 'csv header');
ok(a.csv.includes('Full repipe,service,installs,quote,job,,site survey then written quote,active,no,active'), 'csv quote row '+a.csv);
// incomplete active + unknown block, featured-not-active flagged
const b = C.planServiceMenu(plumber, { project:'Shop', effective:'2026-12-29',
  items:'Mystery job | service |  |  |  |  |  | active | no\n' +
        'Odd line | thing | misc | 10 | each | 5 | stuff | pending | perhaps\n' +
        'Old offer | service | misc | 10 | each | 5 | stuff | draft | yes' });
ok(b.ready===false && b.incomplete===1 && b.unknown===1 && b.draft===1, 'gate '+b.flags);
for (const s of ['INCOMPLETE active line','UNKNOWN','FEATURED but not active',
                 'kind not written','status not written','featured not written',
                 'DRAFT not published'])
  ok(b.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(b.text.indexOf('Odd line') < b.text.indexOf('Mystery job'), 'unknown first');
// empty
const g = C.planServiceMenu(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','no effective','no menu lines listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values + duplicate + zero price
const h = C.planServiceMenu(plumber, { project:'Shop', effective:'2026-12-29',
  items:' | service | repairs | -5 | visit | -10 | x | active | no\n' +
        'Dup | service | repairs | abc | visit | xyz | x | active | no\n' +
        'Dup | service | repairs | 0 | visit | 10 | x | active | no' });
for (const s of ['name is missing','price cannot be negative',
                 'duration minutes cannot be negative',
                 'price is not a number','duration minutes is not a number',
                 'duplicate name + category','price is zero'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// csv escaping
const j = C.planServiceMenu(plumber, { project:'Shop', effective:'2026-12-29',
  items:'Fix "big", fast | service | repairs | 10 | visit | 30 | x | active | no' });
ok(j.csv.includes('"Fix ""big"", fast",service,repairs,10,visit,30,x,active,no,active'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['menuBtn','planServiceMenu','Service menu &amp; price list'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('service menu &amp; price list builder'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Service menu and price list builder'), p+' parity');
  ok(t.includes('invents no market price'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planServiceMenu(C.expand(D, C.byId(D,id)), { project:'X', effective:'2026-12-29',
    items:'A | service | cat | 10 | each | 30 | included | active | no' });
  ok(r.ready===true, id+' ready');
}
console.log('service-menu: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
