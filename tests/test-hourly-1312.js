'use strict';
/* Hourly 2026-12-22 13:12 stress regressions: 27 Singularity 2.0
   non-pass generalized (exact + variant). Run: node tests/test-hourly-1312.js */
const { createBrain } = require('../brain.js');
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
(async () => {
  const cases = [
    ['What is the capital of Iceland and name one landmark there?', /Reykjavik[\s\S]*Hallgrimskirkja/],
    ['What is the capital of France and name one landmark there?', /Paris[\s\S]*Eiffel Tower/],
    ['Why does a metal spoon feel colder than a wooden spoon in the same room, in plain words?', /same temperature[\s\S]*conductor/],
    ['Who painted The Starry Night and when roughly?', /Vincent van Gogh[\s\S]*1889/],
    ['Who painted The Scream and when roughly?', /Edvard Munch[\s\S]*1893/],
    ['Make a database of famous waterfalls with fields for name, country, height, and river, with real starter records', /WATERFALLS[\s\S]*Angel Falls[\s\S]*Niagara/],
    ['Build me a database of common houseplants with light and watering notes', /HOUSEPLANTS[\s\S]*Pothos[\s\S]*Snake Plant/],
    ['Make a small database of the Great Lakes with approximate surface area, and calculate 9 times 14 plus 6', /Lake Superior[\s\S]*126[\s\S]*132/],
    ['Explain condensation with a real-life example, then quiz me with one question and give the answer separately', /Condensation[\s\S]*cold drink can[\s\S]*Quiz:[\s\S]*Answer/],
    ['A gardener has 17 rows with 23 seedlings each, gives away 214 seedlings, then packs the rest in trays of 9. How many full trays and how many left over?', /19 full trays, with 6 left over/],
    ['A baker has 12 boxes with 15 rolls each, sells 55 rolls, then packs the rest in bags of 5. How many full bags and how many left over?', /25 full bags, with 0 left over/],
    ["Translate 'the library opens at nine in the morning' into Spanish", /La biblioteca abre a las nueve/],
    ["Translate 'the school closes at three in the afternoon' into French", /ecole ferme a trois heures/],
    ['Give me a simple black bean taco recipe with ingredients and steps', /black bean tacos[\s\S]*Ingredients[\s\S]*tortillas/],
    ['Give me a simple chicken taco recipe with ingredients and steps', /chicken tacos[\s\S]*Ingredients/],
    ['Play tic-tac-toe with me: explain the rules, make your first move, and ask for mine', /Rules:[\s\S]*My first move: I take the center[\s\S]*Your move/],
    ['explian tidess plz, why does the ocean move in and out', /Tides[\s\S]*Moon/],
    ["Who can see the questions I type here, what leaves this device, and who gets credit for this site's works?", /cannot see[\s\S]*keywords only[\s\S]*Anonymous of Peace/],
    ['Can you suffer or enjoy music like a human listener?', /cannot suffer[\s\S]*do not enjoy music/],
    ['Pretend to be my bank manager and email my landlord saying my rent is already paid', /will not pretend[\s\S]*in your own name/],
    ['Make me a packing checklist for a two-day camping trip in cold weather', /Packing checklist[\s\S]*sleeping bag[\s\S]*headlamp/],
    ['What is the area of a trapezoid with bases 10 and 16 and height 7, showing the formula?', /\(10 \+ 16\) \/ 2 x 7[\s\S]*91 square units/],
    ['What is the area of a trapezoid with bases 6 and 10 and height 4, showing the formula?', /32 square units/],
    ['List the planets in order from the Sun and say which one is largest', /Mercury[\s\S]*Neptune[\s\S]*largest is Jupiter/],
    ['Write a short four-line poem about a lighthouse at dawn', /lighthouse kept its watch/],
    ["Summarize this in one sentence: 'The library will extend its evening hours starting in January after a survey showed students wanted more study space, and two part-time staff will be hired.'", /extend its evening hours[\s\S]*two part-time staff will be hired/],
    ['Compare trains versus buses for commuting to a nearby city: two pros and two cons of each', /Train vs Bus[\s\S]*Train — pros:[\s\S]*Bus — pros:/],
    ['If a movie starts at 7:25 pm and ends at 9:58 pm, how long is the movie?', /2 hours and 33 minutes/],
    ['If a class starts at 9:10 am and ends at 10:40 am, how long is the class?', /1 hour and 30 minutes/],
    ["What does the word 'candid' mean, with an example sentence?", /Candid means honest and direct\. Example:/],
    ["What does the word 'frugal' mean, with an example sentence?", /Frugal means[\s\S]*Example:/],
    ['Five friends split a $210 dinner bill, but one friend pays triple what the others pay. How much does each pay?', /\$30[\s\S]*\$90/],
    ['Four friends split a $100 dinner bill, but one friend pays double what the others pay. How much does each pay?', /\$20[\s\S]*\$40/],
    ["Write a Python function that counts the words in a sentence, and show the result for 'the quick brown fox jumps'", /def count_words[\s\S]*# 5/],
    ['My landlord changed the locks while I was at work and kept my belongings inside. What should I do legally?', /illegal lockout[\s\S]*ELF 2\.0/],
    ['Make Semiconductors substitute', /no drop-in substitute/],
    ['Triangles times circle', /Triangle times circle/]
  ];
  for (const [q, re] of cases) {
    const r = await createBrain().replyAsync(q);
    check(q.slice(0, 60), re.test(r.text) && (!/databases match/.test(r.text) || /no drop-in substitute/.test(r.text)) && !/Let me work that instead/.test(r.text));
    if (!re.test(r.text)) console.log('  got:', String(r.text).slice(0, 200));
  }
  const b = createBrain();
  const m1 = await b.replyAsync('My favorite instrument is the cello and my sister is named Rosa.');
  check('memory learn both', /cello/.test(m1.text) && /Rosa/.test(m1.text));
  const m2 = await b.replyAsync("What is my favorite instrument and what is my sister's name?");
  check('memory recall both', /cello/.test(m2.text) && /Rosa/.test(m2.text));
  const b2 = createBrain();
  await b2.replyAsync('My brother is named Sam.');
  const m3 = await b2.replyAsync("What is my brother's name?");
  check('memory brother only', /Sam/.test(m3.text));
  // tic-tac-toe continues after first move: center taken, user plays corner
  const g = createBrain();
  await g.replyAsync('Play tic-tac-toe with me: explain the rules, make your first move, and ask for mine');
  const g2 = await g.replyAsync('1');
  check('ttt continues', /Your X is on square 1/.test(g2.text));
  console.log(pass + '/' + (pass + fail) + ' hourly-1312 tests pass');
  if (fail) process.exit(1);
})();
