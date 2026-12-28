/* Hourly 2026-12-28 08:12: case import/restore + handoff packet + offline directory. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.importCase === 'function' && typeof C.importCases === 'function' &&
   typeof C.handoffPacket === 'function', 'exports');

const plumber = C.expand(D, C.byId(D, 'plumber'));
const plan = C.guidedFix(D, plumber, { problem: 'Leak under sink', media: [] });
const rec = C.caseRecord(plumber, { goal: 'Stop the leak', problem: 'Leak under sink',
  symptoms: ['Water pooling'], media: [{ name: 'leak.jpg', type: 'image/jpeg', size: 204800, width: 1200, height: 900 }],
  plan, notes: 'Valve located', status: 'waiting-licensed-pro', savedAt: '2026-12-28T13:12:00.000Z' });

// round-trip: exported .json imports back identical + valid
const back = C.importCase(JSON.stringify(rec));
ok(back.ok && back.record.caseId === rec.caseId && C.validateCase(back.record).ok, 'round-trip import');
ok(back.record.problem === rec.problem && back.record.status === 'waiting-licensed-pro', 'fields preserved');
// media file content / foreign fields stripped on import
const dirty = Object.assign({}, rec, { evil: 'x' });
dirty.media = [Object.assign({}, rec.media[0], { content: 'SHOULD-NOT-STORE' })];
const cleaned = C.importCase(dirty);
ok(cleaned.ok && !JSON.stringify(cleaned.record).includes('SHOULD-NOT-STORE') &&
   !('evil' in cleaned.record), 'import whitelists fields, strips media content');
// tampered / foreign / garbage rejected honestly
ok(!C.importCase(Object.assign({}, rec, { status: 'done' })).ok, 'tampered rejected');
ok(!C.importCase('{"kind":"other"}').ok, 'foreign record rejected');
ok(!C.importCase('not json').ok && C.importCase('not json').reason.includes('not valid JSON'), 'garbage rejected with reason');
// batch import: good + bad named, cap respected
const nurse = C.expand(D, C.byId(D, 'registered-nurse'));
const rec2 = C.caseRecord(nurse, { problem: 'Chart review', savedAt: '2026-12-28T13:12:00.000Z' });
const batch = C.importCases(JSON.stringify([rec, { kind: 'nope' }, rec2]));
ok(batch.ok && batch.records.length === 2 && batch.rejected.length === 1 &&
   batch.reason === '2 imported, 1 rejected', 'batch import counts + rejects');
ok(!C.importCases('[]').ok, 'empty batch not ok');

// handoff packet: bring-to-pro, honest no-send/no-book
const pkt = C.handoffPacket(rec);
for (const s of ['HANDOFF PACKET', 'No fake employees', 'nothing was sent or booked',
                 'QUESTIONS TO ASK BEFORE WORK STARTS', 'licensed/insured', 'permit',
                 'Written estimate', 'emergency services', 'Leak under sink',
                 'files stay on my device', 'Anonymous of Peace'])
  ok(pkt.includes(s), 'packet: ' + s);
ok(!/we (booked|sent|scheduled)/i.test(pkt), 'no fake booking/sending claim');

// every occupation: case -> export -> import -> packet, same shell
let bad = 0;
for (const j of D.jobs) {
  const r = C.caseRecord(C.expand(D, j), { problem: 'test', savedAt: '2026-12-28T13:12:00.000Z' });
  const i = C.importCase(JSON.stringify(r));
  if (!i.ok || !C.handoffPacket(r).includes(j.title)) bad++;
}
ok(bad === 0, 'all ' + D.jobs.length + ' occupations import+handoff capable, bad=' + bad);
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.importCase(JSON.stringify(C.caseRecord(C.expand(D, prod), { problem: 'x' }))).ok, 'product import');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.importCase(JSON.stringify(C.caseRecord(need, { problem: 'x' }))).ok, 'universal new-need import');

// page wiring + honest labels + offline precache
const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['caseImport', 'caseHandoff', 'importCases', 'handoffPacket',
                 'checksum-validated', 'nothing sent or booked'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('export/import-restore') && hub.includes('handoff packet'), 'hub label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  ok(t.includes('imports back') && t.includes('handoff packet'), 'accessible parity ' + f);
}
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
ok(sw.includes("'./jobs/jobs-data.js'"), 'jobs directory precached for offline');
ok(fs.existsSync(path.join(__dirname, '..', 'jobs', 'jobs-data.js')), 'precached file exists');
ok(C.coverageAudit(D).text.includes('import/restore'), 'audit gap wording updated');
ok(!C.guidedFix(D, plumber, { problem: 'x', media: [] }).includes('saved cases, live handoff'),
   'stale saved-cases wording fixed');

console.log('jobs-case-import-handoff: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
