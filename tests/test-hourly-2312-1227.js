/* Hourly 2026-12-27 23:12 builder regression: percent-of answers always
   show the work step (240 x 0.17 = 40.8), show-work arithmetic handled
   locally with steps, api.json updated date synced. */
const Brain = require('../brain.js');
const Reg = require('../capabilities/registry.js');
const fs = require('fs');
let p = 0, f = 0;
const ok = (n, c, extra) => c ? p++ : (f++, console.log('FAIL', n, extra || ''));
(async () => {
  const off = { fetchFn: () => Promise.reject(new Error('off')) };
  let r = await Brain.createBrain().replyAsync('what is 17% of 240, show your work', off);
  ok('17% of 240 shows work', /17% of 240 = 240 × 0\.17 = 40\.8/.test(r.text) && /17% = 17\/100 = 0\.17/.test(r.text), r.text);
  r = await Brain.createBrain().replyAsync('what is 25 percent of 80, show your work', off);
  ok('25 percent of 80 shows work', /25% of 80 = 80 × 0\.25 = 20/.test(r.text), r.text);
  r = Brain.createBrain().reply('15% of 240');
  ok('plain percent still shows work', /15% of 240 = 240 × 0\.15 = 36/.test(r.text), r.text);
  r = await Brain.createBrain().replyAsync('what is 12*9, show your work', off);
  ok('12*9 show work local steps', /12\*9 = 108/.test(r.text) && /work: 12×9 = 108/.test(r.text), r.text);
  r = await Brain.createBrain().replyAsync('what is 240/6 show work', off);
  ok('240/6 show work local steps', /240\/6 = 40/.test(r.text) && /work: 240÷6 = 40/.test(r.text), r.text);
  const inv = Reg.invoke('solver-calculator', '17% of 240', { capabilities: [] });
  ok('calculator lane percent shows work', inv.ok && /240 × 0\.17 = 40\.8/.test(inv.text), inv.text);
  const api = JSON.parse(fs.readFileSync(__dirname + '/../api.json', 'utf8'));
  ok('api.json updated synced', api.updated === '2026-12-27', api.updated);
  console.log(`hourly-2312-1227: ${p} pass, ${f} fail`);
  process.exit(f ? 1 : 0);
})();
