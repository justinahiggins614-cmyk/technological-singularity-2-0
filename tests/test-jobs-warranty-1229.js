/* Hourly 2026-12-29 17:12: warranty & guarantee tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planWarranties === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const a = C.planWarranties(plumber, { project:'Corner shop', asOf:'2026-12-29',
  items:'Water heater | Acme | WH-1 | 2025-06-01 | 2031-06-01 | tank+labor | 1800 | none | yes\n' +
        'Drill | ToolCo | D-9 | 2026-01-01 | 2027-01-10 | parts | 200 | none | no' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.active===1 && a.expiringSoon===1 && a.expired===0 && a.unknown===0, 'counts');
ok(a.activeValue===2000 && a.expiringValue===200, 'values '+a.activeValue);
ok(a.text.includes('COVER CURRENT: yes'), 'ready wording');
ok(a.text.includes('not a determination that anything is'), 'honesty');
ok(a.text.includes('EXPIRING-WITHIN WINDOW: 30'), 'default window');
ok(a.csv.startsWith('item,provider,ref,start,expires,coverage,covered_value'), 'csv header');
ok(a.csv.includes('Drill,ToolCo,D-9,2026-01-01,2027-01-10,parts,200,none,no,expiring-soon'), 'csv row '+a.csv);
// critical expired blocks; non-critical expired flagged only; claim open first
const b = C.planWarranties(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Old pump | Acme | P-1 | 2020-01-01 | 2026-12-01 | parts | 900 | none | yes\n' +
        'Kettle | ShopCo | K-1 | 2024-01-01 | 2026-01-01 | replacement | 50 | none | no\n' +
        'Boiler | HeatCo | B-1 | 2024-06-01 | 2029-06-01 | labor | 3000 | open | yes' });
ok(b.ready===false && b.criticalExpired===1 && b.expired===2 && b.claimOpen===1, 'gate '+b.flags);
ok(b.expiredValue===950 && b.claimValue===3000, 'expired/claim value');
ok(b.flags.some(f=>f.includes('CRITICAL EXPIRED')), 'critical flag');
ok(b.text.indexOf('Boiler') < b.text.indexOf('Old pump'), 'claim first');
// unknown blocks; denied flagged
const c = C.planWarranties(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Mystery |  |  | 2026-01-01 |  |  |  | denied | maybe' });
ok(c.unknown===1 && c.ready===false, 'unknown gate');
for (const s of ['no provider written','no ref/serial written','no coverage written',
                 'critical not written','CLAIM DENIED','UNKNOWN'])
  ok(c.flags.some(x=>x.includes(s)), 'flag: '+s);
// empty
const g = C.planWarranties(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','as-of date is not valid','no warranties listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planWarranties(plumber, { project:'Shop', asOf:'2026-12-29',
  items:' | Acme | X-1 | 2026-02-30 | 2026-01-01 | parts | -5 | waiting | yes\n' +
        'Dup | Acme | X-2 | 2027-06-01 | 2027-05-01 | parts | abc | none | no\n' +
        'Dup | Acme | X-2 | 2026-01-01 | 2028-01-01 | parts | 10 | none | no' });
for (const s of ['item is missing','start date is not valid',
                 'covered value cannot be negative','claim status not written',
                 'expiry date is before the start date','start date is in the future',
                 'covered value is not a number','duplicate item + ref'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// csv escaping
const j = C.planWarranties(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Heater "Big", pro | Acme | H-1 | 2026-01-01 | 2028-01-01 | parts | 10 | none | no' });
ok(j.csv.includes('"Heater ""Big"", pro",Acme,H-1'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['warBtn','planWarranties','Warranties &amp; guarantees'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('warranty &amp; guarantee tracker'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Warranty and guarantee tracker'), p+' parity');
  ok(t.includes('warranty paper itself wins'), p+' honesty');
}
// all occupations expand + universal/product shell has core available
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planWarranties(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-29',
    items:'Thing | P | R-1 | 2026-01-01 | 2028-01-01 | parts | 1 | none | no' });
  ok(r.ready===true, id+' ready');
}
console.log('warranty: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
