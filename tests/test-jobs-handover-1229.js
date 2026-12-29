/* Hourly 2026-12-29 03:12: handover/punch-list/sign-off, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planHandover === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
const full = { clientName:'Client', completedBy:'Sam', finishDate:'2026-12-29',
  completedWork:'Replaced trap\nTested for leaks',
  punchList:'Touch up paint | done | Sam | 2026-12-29',
  documents:'Warranty paper', keysReturned:'None held', demoShown:'yes',
  warranty:'1 year parts per paper', paymentStatus:'Paid in full' };
const a = C.planHandover(plumber, full);
ok(a.ready===true && a.score===100 && a.flags.length===0, 'full ready '+a.score+' '+a.flags);
ok(a.completed.length===2 && a.openCount===0, 'completed/open');
ok(a.text.includes('READY FOR SIGN-OFF: yes'), 'ready wording');
ok(a.text.includes('NOT a legal release'), 'honesty release');
ok(a.csv.startsWith('item,status,owner,due\nTouch up paint,done,Sam,2026-12-29'), 'csv');
// open punch blocks sign-off, owner/due flags
const b = C.planHandover(plumber, Object.assign({}, full, { punchList:'Fix drip | open' }));
ok(b.ready===false && b.openCount===1, 'open blocks');
ok(b.flags.some(f=>f.includes('no owner')), 'owner flag');
ok(b.flags.some(f=>f.includes('no due date')), 'due flag');
// deferred with owner+due does not block
const c = C.planHandover(plumber, Object.assign({}, full, { punchList:'Paint | deferred | Sam | 2027-01-05' }));
ok(c.ready===true && c.deferredCount===1, 'deferred ok');
// empty
const e = C.planHandover(plumber, {});
ok(e.ready===false && e.score===10, 'empty');
for (const s of ['client/project name is blank','nobody named as completing','no finish date',
  'nothing listed as completed','no documents/manuals','keys/access return not noted',
  'not shown/demoed','warranty terms not noted','payment status not noted'])
  ok(e.flags.some(f=>f.includes(s)), 'flag: '+s);
ok(e.text.includes('Nothing is sent or signed'), 'nothing signed wording');
// invalid status/demo fall back
const f = C.planHandover(plumber, { clientName:'X', completedWork:'Did it',
  punchList:'Thing | maybe | Sam | 2027-01-01', demoShown:'perhaps' });
ok(f.punch[0].status==='open' && f.demoShown==='not-yet', 'enum fallback');
ok(f.ready===false, 'fallback blocks');
// csv escaping
const g = C.planHandover(plumber, { punchList:'Fix "main", line | open | Sam | 2027-01-01' });
ok(g.csv.includes('"Fix ""main"", line",open,Sam'), 'csv escaping');
// not-applicable demo can be ready
const h = C.planHandover(plumber, Object.assign({}, full, { demoShown:'not-applicable' }));
ok(h.ready===true, 'demo n/a ready');
// wiring parity
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['hoBtn','planHandover','Handover, punch list']) ok(jobHtml.includes(s),'job.html '+s);
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Handover, punch list and sign-off packet'), p+' parity');
  ok(t.includes('not a legal release'), p+' honesty');
}
const hub = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(hub.includes('handover, punch-list'), 'hub mention');
// universal/product same shell: core is job-agnostic
const other = C.expand(D, D.jobs[D.jobs.length-1]);
ok(C.planHandover(other, full).ready===true, 'any occupation');
console.log('handover: '+pass+' pass, '+fail+' fail');
process.exit(fail?1:0);
