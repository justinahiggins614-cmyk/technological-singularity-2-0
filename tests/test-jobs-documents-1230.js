/* Hourly 2026-12-30 05:12: documents & records retention tracker, all occupations. */
const fs = require('fs'), path = require('path');
const D = require('../jobs/jobs-data.js');
const C = require('../jobs/jobs-core.js');
let pass = 0, fail = 0;
function ok(c, n) { if (c) pass++; else { fail++; console.log('FAIL', n); } }
ok(typeof C.planDocuments === 'function', 'export');
const plumber = C.expand(D, C.byId(D, 'plumber') || D.jobs[0]);
// happy path
const a = C.planDocuments(plumber, { project:'Corner plumbing', asOf:'2026-12-30', reviewWithin:'',
  items:'Business license | license | office file cabinet | Owner | 2026-01-15 | 2027-06-01 |  | both | yes | current | yes | LIC-26\n' +
        'Client contracts 2026 | contract | cloud folder + cabinet | Owner | 2026-02-01 | 2027-03-01 | 2033-02-01 | both | yes | archived | yes | CON-26\n' +
        'Old price list | pricing | desk drawer | Owner | 2025-01-01 |  |  | paper | no | superseded | no | PL-25' });
ok(a.ready===true && a.score===100, 'full ready '+a.score+' '+a.flags);
ok(a.live===2 && a.withBackup===2 && a.backupPct===100, 'backup '+a.backupPct);
ok(a.byCategory.license===1 && a.byFormat.both===2 && a.byStatus.archived===1, 'counts');
ok(a.missing===0 && a.reviewOverdue===0 && a.keepPassed===0 && a.noBackup===0, 'clean');
ok(a.text.includes('RECORDS-CURRENT: yes'), 'ready wording');
ok(a.text.includes('not legal retention'), 'honesty');
ok(a.text.includes('destroy a record on this page'), 'no destroy');
ok(a.text.includes('NEXT REVIEW: 2027-03-01'), 'next review');
ok(a.csv.startsWith('document,category,where_kept,owner'), 'csv header');
ok(a.csv.includes('Business license,license,office file cabinet,Owner,2026-01-15,2027-06-01,,both,yes,current,yes,LIC-26,current'), 'csv row '+a.csv);
// problems ordering
const b = C.planDocuments(plumber, { project:'Shop', asOf:'2026-12-30', reviewWithin:'30',
  items:'Tax returns | tax | cabinet | Owner | 2024-04-01 | 2027-04-01 | 2031-04-01 | both | yes | missing | yes | TAX-24\n' +
        'Safety manual | safety | shelf | Lead | 2025-06-01 | 2026-06-01 |  | paper | no | current | yes | SAF-25\n' +
        'Old invoices | tax | storage box | Owner | 2018-01-01 | 2027-01-15 | 2025-01-01 | paper | no | archived | no | INV-18\n' +
        'Lease | contract | cabinet | Owner | 2026-01-01 | 2027-06-01 | 2029-01-01 | paper | no | current | yes | LEA-26\n' +
        'Insurance cert | insurance | cabinet | Owner | 2026-07-01 | 2027-01-10 | 2027-07-01 | digital | yes | current | yes | INS-26\n' +
        ' |  |  |  | 2026-13-40 | soon | later | stone | maybe | lost-ish | perhaps | ' });
ok(b.ready===false, 'gate closed');
ok(b.unknown===1 && b.missing===1 && b.criticalMissing===1 && b.reviewOverdue===1 &&
   b.keepPassed===1 && b.noBackup===1 && b.reviewSoon===1, 'counts '+b.flags);
for (const s of ['MISSING AND CRITICAL','REVIEW OVERDUE','KEEP-UNTIL PASSED',
                 'CRITICAL WITH NO BACKUP COPY','review soon','UNKNOWN',
                 'issued/created date is not a real YYYY-MM-DD',
                 'format not written as paper/digital/both',
                 'backup copy not written as yes/no',
                 'status not written as current/superseded/archived/destroyed/missing',
                 'critical not written as yes/no'])
  ok(b.text.includes(s), 'flag: '+s);
const order = ['[UNKNOWN]','[MISSING]','[REVIEW-OVERDUE]','[KEEP-UNTIL-PASSED]','[CRITICAL-NO-BACKUP]','[REVIEW-SOON]']
  .map(s => b.text.indexOf(s));
ok(order.every((v,i) => v >= 0 && (i===0 || v > order[i-1])), 'problems-first order '+order);
// duplicates, long ref, date order, destroyed critical, bad window, no review date
const c = C.planDocuments(plumber, { project:'Shop', asOf:'2026-12-30', reviewWithin:'soon',
  items:'Deed copy | property | cabinet | Owner | 2026-01-01 |  |  | paper | yes | current | yes | 1234567890123\n' +
        'Deed copy | property | cabinet | Owner | 2026-01-01 | 2027-01-01 |  | paper | yes | current | yes | 1234567890123\n' +
        'Gone file | client | cabinet | Owner | 2025-01-01 | 2026-01-01 |  | paper | no | destroyed | yes | GONE-1\n' +
        'Backwards | tax | box | Owner | 2026-06-01 | 2028-01-01 | 2026-01-01 | digital | yes | archived | no | BK-1' });
for (const s of ['same document and ref listed twice','ref looks long',
                 'keep-until is before the issued/created date',
                 'review date is after keep-until',
                 'critical record marked destroyed',
                 'no review date set',
                 'review-soon window is not a whole number'])
  ok(c.text.includes(s), 'flag2: '+s);
// empty
const d = C.planDocuments(plumber, { project:'', asOf:'soon', items:'' });
ok(d.ready===false && d.text.includes('no documents listed') &&
   d.text.includes('not named') && d.text.includes('no usable as-of date'), 'empty state');
// every occupation shell spot-check
const sample = [D.jobs[0], D.jobs[Math.floor(D.jobs.length/2)], D.jobs[D.jobs.length-1]];
for (const j of sample) {
  const r = C.planDocuments(C.expand(D, j), { project:'X', asOf:'2026-12-30',
    items:'License | license | cabinet | Owner | 2026-01-15 | 2027-06-01 |  | both | yes | current | yes | L-1' });
  ok(r.ready===true && r.text.includes(j.title), 'job shell: '+j.id);
}
ok(D.jobs.length===1858, 'directory 1858, got '+D.jobs.length);
const jobHtml = fs.readFileSync(path.join(__dirname,'..','jobs','job.html'),'utf8');
for (const s of ['Documents and records retention tracker','docBtn','docDownload','docCsv','docCopy','planDocuments'])
  ok(jobHtml.includes(s), 'job.html '+s);
const idx = fs.readFileSync(path.join(__dirname,'..','jobs','index.html'),'utf8');
ok(idx.includes('documents &amp; records retention tracker'), 'index mentions');
for (const p of ['accessible.txt','accessible.html']) {
  const t = fs.readFileSync(path.join(__dirname,'..','jobs',p),'utf8');
  ok(t.includes('Documents and records retention tracker'), p+' parity');
  ok(t.includes('never destroy a record'), p+' honesty');
}
console.log(`documents: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
