/* Hourly 2026-12-29 21:12: contracts & agreements tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planContracts === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const a = C.planContracts(plumber, { project:'Corner shop', asOf:'2026-12-29',
  items:'Landlord | lease | L-1 | 2026-01-15 | 2026-02-01 | 2027-06-30 | 60 | yes | 24000 | active | yes\n' +
        'Cleaner | service agreement | S-9 | 2026-03-01 | 2026-03-01 | 2027-02-28 | 30 | no | 3600 | active | no\n' +
        'Old supplier | supply deal | D-2 | 2025-01-01 | 2025-01-01 | 2025-12-31 | 30 | no | 1000 | ended | no' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.active===2 && a.ended===1 && a.noticeOverdue===0 && a.unknown===0, 'counts');
ok(a.activeValue===27600 && a.dueValue===0, 'values '+a.activeValue);
ok(a.text.includes('CONTRACTS CURRENT: yes'), 'ready wording');
ok(a.text.includes('is not legal advice'), 'honesty');
ok(a.text.includes('DUE-WITHIN WINDOW: 30'), 'default window');
ok(a.text.includes('notice due 2027-05-01'), 'notice date computed '+a.text);
ok(a.csv.startsWith('party,title,ref,signed,starts,ends,notice_days,notice_due'), 'csv header');
ok(a.csv.includes('Cleaner,service agreement,S-9,2026-03-01,2026-03-01,2027-02-28,30,2027-01-29,no,3600,active,no,active'), 'csv row '+a.csv);
// notice overdue + auto-renew risk first, expired, draft flagged
const b = C.planContracts(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Insurer | policy | P-1 | 2026-01-01 | 2026-01-01 | 2026-12-31 | 30 | yes | 5000 | active | yes\n' +
        'Vendor | maintenance | M-3 | 2025-06-01 | 2025-06-01 | 2026-11-30 | 30 | no | 2000 | active | no\n' +
        'Partner | draft deal | X-1 |  | 2027-01-01 | 2027-12-31 | 90 | no | 9000 | draft | no\n' +
        'Sub | job agreement | J-7 | 2026-12-01 | 2026-12-01 | 2027-01-20 | 14 | no | 800 | active | no' });
ok(b.ready===false && b.noticeOverdue===1 && b.autoRisk===1 && b.expired===1 && b.draft===1, 'gate '+b.flags);
ok(b.dueSoon===1, 'due soon count');
ok(b.dueValue===5800 && b.expiredValue===2000, 'due/expired value '+b.dueValue);
ok(b.flags.some(f=>f.includes('AUTO-RENEW RISK')), 'auto-renew flag');
ok(b.flags.some(f=>f.includes('EXPIRED but still marked active')), 'expired flag');
ok(b.flags.some(f=>f.includes('DRAFT not signed yet')), 'draft flag');
ok(b.flags.some(f=>f.includes('NOTICE/END SOON')), 'soon flag');
ok(b.text.indexOf('Insurer') < b.text.indexOf('Vendor'), 'notice overdue first');
// unknown blocks
const c = C.planContracts(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Mystery |  |  |  |  |  |  | maybe |  | pending | perhaps' });
ok(c.unknown===1 && c.ready===false, 'unknown gate');
for (const s of ['no title/type written','no ref written',
                 'auto-renew not written','critical not written',
                 'status not written','UNKNOWN'])
  ok(c.flags.some(x=>x.includes(s)), 'flag: '+s);
// empty
const g = C.planContracts(plumber, {});
ok(g.ready===false && g.score===0, 'empty '+g.score);
for (const s of ['business, shop or place not named','as-of date is not valid','no contracts listed'])
  ok(g.flags.some(x=>x.includes(s)), 'flag: '+s);
// bad values
const h = C.planContracts(plumber, { project:'Shop', asOf:'2026-12-29',
  items:' | lease | L-1 | 2026-02-30 | 2027-01-01 | 2026-01-01 | -5 | yes | -10 | active | yes\n' +
        'Dup | lease | L-2 | 2027-06-01 | 2026-01-01 | 2026-12-31 | abc | no | xyz | active | no\n' +
        'Dup | lease | L-3 | 2026-01-01 | 2026-01-01 | 2027-12-31 | 30 | no | 10 | active | no' });
for (const s of ['party is missing','signed date is not valid',
                 'ends date is before the starts date',
                 'signed date is after the ends date',
                 'notice days cannot be negative','notice days is not a number',
                 'value cannot be negative','value is not a number',
                 'duplicate party + title'])
  ok(h.flags.some(x=>x.includes(s)), 'flag: '+s);
ok(h.ready===false, 'invalid blocks');
// csv escaping
const j = C.planContracts(plumber, { project:'Shop', asOf:'2026-12-29',
  items:'Smith "Big", Jr | lease | L-1 | 2026-01-01 | 2026-01-01 | 2027-12-31 | 30 | no | 10 | active | no' });
ok(j.csv.includes('"Smith ""Big"", Jr",lease,L-1'), 'csv escaping '+j.csv);
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['conBtn','planContracts','Contracts &amp; agreements'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('contracts &amp; agreements tracker'), 'index parity');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Contracts and agreements tracker'), p+' parity');
  ok(t.includes('signed paper wins'), p+' honesty');
}
ok(D.jobs.length===1858, '1858 jobs '+D.jobs.length);
for (const id of ['plumber','frontend-engineer']) {
  const r = C.planContracts(C.expand(D, C.byId(D,id)), { project:'X', asOf:'2026-12-29',
    items:'A | deal | R-1 | 2026-01-01 | 2026-01-01 | 2027-12-31 | 30 | no | 1 | active | no' });
  ok(r.ready===true, id+' ready');
}
console.log('contracts: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
