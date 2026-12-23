'use strict';
/* ChatGPT review 2026-12-22 (score 7.5): engine label per answer,
   verification PASS/PARTIAL/FAIL/UNTESTED, Ask/Build/Calculate first use. */
const fs = require('fs');
const { createBrain } = require('../brain.js');
let pass = 0, fail = 0;
function check(name, cond) { if (cond) pass++; else { fail++; console.log('FAIL', name); } }
(async () => {
  const calc = await createBrain().replyAsync('15% of 80');
  check('calc engine+PASS', /Calculator engine/.test(calc.engineLabel) && calc.verification === 'PASS');
  const ans = await createBrain().replyAsync('what is entropy');
  check('answer engine+PARTIAL', /Engine: /.test(ans.engineLabel) && ans.verification === 'PARTIAL');
  const clar = await createBrain().replyAsync('make it bigger and better');
  check('clarify UNTESTED', clar.verification === 'UNTESTED');
  const build = await createBrain().replyAsync('make me a garden planner');
  check('build labeled', /Engine: /.test(build.engineLabel) && /PASS|PARTIAL/.test(build.verification));
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8') + fs.readFileSync(__dirname + '/../options.html', 'utf8'); /* two pages: solver + all options */
  check('Ask/Build/Calculate first use', />Ask</.test(html) && />Build</.test(html) && />Calculate</.test(html));
  check('verification legend', /PASS \/ PARTIAL \/ FAIL \/ UNTESTED/.test(html));
  const app = fs.readFileSync(__dirname + '/../app.js', 'utf8');
  check('app renders engine label', /engine-label/.test(app) && /engineLabel/.test(app));
  console.log(pass + '/' + (pass + fail) + ' chatgpt-review tests pass');
  if (fail) process.exit(1);
})();
