/* Hourly 2026-12-28 07:12: on-device saved cases for every occupation. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }

ok(typeof C.caseRecord === 'function' && typeof C.validateCase === 'function' &&
   typeof C.caseText === 'function' && Array.isArray(C.CASE_STATUSES), 'exports');
ok(C.CASE_STATUSES.length === 6 && C.CASE_STATUSES.includes('waiting-licensed-pro'), 'statuses');

const plumber = C.expand(D, C.byId(D, 'plumber'));
const plan = C.guidedFix(D, plumber, { problem: 'Leak under sink', media: [] });
const rec = C.caseRecord(plumber, { goal: 'Stop the leak', problem: 'Leak under sink',
  symptoms: ['Water pooling'], media: [{ name: 'leak.jpg', type: 'image/jpeg', size: 204800, width: 1200, height: 900, content: 'SHOULD-NOT-STORE' }],
  plan, notes: 'Valve located', status: 'in-progress', savedAt: '2026-12-28T12:12:00.000Z' });
ok(rec.kind === 'jah-job-case' && rec.jobId === 'plumber' && rec.caseId && rec.checksum, 'record shape');
ok(C.validateCase(rec).ok, 'validates');
ok(!JSON.stringify(rec).includes('SHOULD-NOT-STORE'), 'media file content never stored');
ok(rec.media[0].name === 'leak.jpg' && rec.media[0].width === 1200, 'media metadata kept');
ok(rec.storage.includes('on-device only') && rec.storage.includes('not uploaded'), 'honest storage label');
const tampered = Object.assign({}, rec, { status: 'done' });
ok(!C.validateCase(tampered).ok, 'tamper detected by checksum');
ok(C.caseRecord(plumber, { status: 'bogus' }).status === 'open', 'unknown status defaults open');
ok(C.caseRecord(plumber, { problem: 'x'.repeat(5000) }).problem.length === 2000, 'input clipped');

const txt = C.caseText(rec);
for (const s of ['SAVED CASE', 'No fake employees', 'not uploaded', 'no cloud sync',
                 'metadata only', 'RESUME:', 'BACKUP:', 'clearing browser data deletes',
                 'licensed pro', 'Anonymous of Peace'])
  ok(txt.includes(s), 'case text: ' + s);

// every occupation can save a case in the same shell
let bad = 0;
for (const j of D.jobs) {
  const e = C.expand(D, j);
  const r = C.caseRecord(e, { problem: 'test', savedAt: '2026-12-28T12:12:00.000Z' });
  if (!C.validateCase(r).ok || r.jobId !== j.id) bad++;
}
ok(bad === 0, 'all ' + D.jobs.length + ' occupations case-capable, bad=' + bad);
// product + universal new-need same shell
const prod = C.productById(C.PRODUCTS[0].id) || C.PRODUCTS[0];
ok(C.validateCase(C.caseRecord(C.expand(D, prod), { problem: 'x' })).ok, 'product case');
const need = C.makeNeed(D, 'underwater basket weaver', '', '').job;
ok(C.validateCase(C.caseRecord(need, { problem: 'x' })).ok, 'universal new-need case');

const jobHtml = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'job.html'), 'utf8');
for (const s of ['Saved cases — pause and resume on this device', 'jah-jobs-cases-v1',
                 'caseSave', 'caseResume', 'caseTxt', 'caseJson', 'caseDel', 'caseClear',
                 'nothing uploaded', 'clearing browser data deletes'])
  ok(jobHtml.includes(s), 'job page: ' + s);
const hub = fs.readFileSync(path.join(__dirname, '..', 'jobs', 'index.html'), 'utf8');
ok(hub.includes('Saved cases work now on-device only'), 'hub honest label');
for (const f of ['jobs/accessible.txt', 'jobs/accessible.html'])
  ok(fs.readFileSync(path.join(__dirname, '..', f), 'utf8').includes('Saved cases:'), 'accessible parity ' + f);
ok(C.coverageAudit(D).text.includes('Saved cases work on-device only'), 'audit gap updated honestly');
ok(!/cloud sync(ed)? (is )?(live|deployed|works)/i.test(jobHtml + hub), 'no fake cloud-sync claim');

console.log('jobs-saved-cases: ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
