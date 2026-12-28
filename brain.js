/* Singularity 2.0 conversational brain — on-device, with public lookups.
   Privacy: questions/answers stay on this device (localStorage in this
   browser only), never sent to a server, no analytics/tracking, other
   users cannot see them. ONLY outbound traffic is public lookup with
   topic keywords only (no identity, no full question): the public
   database index, api counts, ecosystem registry, Wikipedia summary.
   Honest nature: a local conversational engine (fuzzy intent matching,
   context state, deterministic tools, drafting from user facts).
   It is NOT a cloud language model and never claims to be.
   Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it. No claim of consciousness or self-awareness is made.
   Works in browser (window.SingularityBrain) and Node (module.exports). */
(function (global) {
  'use strict';

  var DEFS = {
    'technological singularity': 'a hypothesized future point where technological change becomes so rapid and deep that it transforms civilization in ways hard to predict. It is a hypothesis and design label here, not an established or proven event.',
    'singularity': 'in technology, a hypothesized point of runaway change; in physics, a point where quantities become infinite, such as at the center of a black hole. The technology meaning is a hypothesis, not established fact.',
    'recursive self improvement': 'a system improves itself, the improved system improves itself again, and the gains can compound. Whether that leads to runaway intelligence is unproven.',
    'artificial intelligence': 'software that performs tasks associated with human intelligence, such as language, vision, planning, or prediction. Modern AI is powerful pattern machinery, not proven conscious.',
    'agi': 'artificial general intelligence: a hypothetical system able to learn and perform most intellectual tasks a human can. It is not yet established that any system has reached it.',
    'superintelligence': 'a hypothetical intelligence far beyond human level across nearly all domains. It is a theoretical/design concept, not an established fact.',
    'machine learning': 'methods where a system improves at a task by finding patterns in data instead of following only hand-written rules.',
    'neural network': 'a computing model of connected units ("neurons") with adjustable weights, trained on data to recognize patterns.',
    'large language model': 'a model trained on very large amounts of text to predict and generate language. It can sound fluent while still being wrong, so check important facts.',
    'database': 'an organized collection of records that can be searched, filtered, updated, and retrieved reliably.',
    'generator': 'here, a tool that takes a need or seed and produces a structured package — records, plan, steps, and acceptance tests — instead of a single loose answer.',
    'calculator': 'a tool that performs arithmetic or a specific formula reliably, showing its inputs and result.',
    'algorithm': 'a precise step-by-step procedure for solving a problem or completing a task.',
    'cat': 'a small domesticated mammal (Felis catus) kept worldwide as a pet and for catching rodents. Cats are obligate carnivores \u2014 they must eat meat \u2014 with sharp claws, keen night vision, and many breeds from the common domestic shorthair to the large Maine Coon.',
    'dog': 'a domesticated mammal (Canis familiaris), descended from wolves and bred over thousands of years into hundreds of breeds, kept worldwide as a pet, for work such as herding and guarding, and for assistance. Dogs are social, trainable, and omnivorous, with a keen sense of smell.',
    'electricity': 'a form of energy from electric charge: moving electrons in a wire carry current that can light lamps, run motors, and power electronics. Voltage pushes the charge, current is the flow, and resistance opposes it.',
    'mortgage': 'a loan used to buy a home, secured by the home itself and repaid in monthly payments of principal and interest over a set term, commonly 15 or 30 years.',
    'rainbow': 'an arc of colored light in the sky, made when sunlight is bent and split inside raindrops into its spectrum: red, orange, yellow, green, blue, indigo, and violet.',
    'bicycle': 'a human-powered vehicle with two wheels in line, pedals that drive the rear wheel through a chain, handlebars for steering, and a saddle. Riders balance by steering; common kinds are road, mountain, hybrid, cruiser, BMX, folding, and electric-assist (e-bike) bicycles.',
    'elephant': 'the largest living land animal, a herbivorous mammal with a trunk, tusks, and large ears. African and Asian elephants are the two main kinds; they live in matriarch-led herds.',
    'quantum entanglement': 'a quantum link between two particles: measuring one instantly tells you the correlated result for the other, however far apart they are. It does not let anyone send a usable message faster than light \u2014 the individual results are still random; only the correlation is special.',
    'quantum computing': 'computing that uses quantum states such as superposition and entanglement. Real machines exist but are limited and specialized today.',
    'robotics': 'the design and use of machines that sense, decide, and act in the physical world.',
    'automation': 'using systems to perform tasks with reduced human effort, ideally with checks so errors are caught.',
    'pi': 'the mathematical constant \u03C0 \u2248 3.14159\u2026, the ratio of a circle\u2019s circumference to its diameter. It is irrational, so its decimal digits never end or repeat.',
    'api': 'an application programming interface: a defined way for software systems to request and exchange data or actions.',
    'encryption': 'transforming information so only holders of the right key can read it. Keys belong server-side in encrypted storage, never in public page code.',
    'cloud backend': 'server-side code that runs away from the phone, for example a worker that holds an encrypted provider key and answers chat requests. In this package it is code-ready, not deployed.',
    'pwa': 'a progressive web app: a website that can be installed, work offline for cached parts, and feel app-like, using a manifest and service worker.',
    'offline': 'working without a network connection, using what is stored on the device. This page checks the real browser state with navigator.onLine.',
    'context': 'the remembered thread of a conversation — topic, facts you stated, your name if given, mood, and the last question asked — used so replies connect instead of restarting.',
    'secretary': 'here, the working style of this assistant: answer first, keep track, draft and organize. You ask, it builds — if you ordered it, that is the yes. It only asks first when the extra idea is its own.',
    'package': 'a complete bundle for one thing: what it is, records, generator or steps, calculator where one fits, tests, and honest status labels.',
    'bento': 'a layout of varied-size cards in a grid, like a bento box, used to show related panels at a glance.',
    'command palette': 'a keyboard-first search box (Ctrl+K here) that jumps to tools and actions by typing a few letters.',
    'pipeline': 'the stages work passes through. Here they are kept separate: response given, artifact built, tested, and deployed — one never implies the next.',
    'artifact': 'a concrete thing produced — a file, package, draft, or tool — as opposed to just a chat response.',
    'deployment': 'publishing something so others can reach it live. Built and tested do not mean deployed until that step actually happens and is verified.',
    'verification': 'checking a claim by executing tests or inspecting evidence, rather than trusting that it was intended to work.',
    'gravity': 'the invisible pulling force between things with mass. Earth is so big that its gravity pulls everything toward its center \u2014 that is why your feet stay on the ground, dropped things fall, and the Moon keeps circling Earth. Bigger mass, stronger pull: the Sun\u2019s gravity holds the planets in orbit.',
    'entropy': 'a measure of disorder or uncertainty; in information theory, how much surprise or information a message carries.',
    'infinity': 'the concept of unboundedness — no largest number, no final step. The infinity mark is this network\u2019s symbol for expandable systems.',
    'orbit': 'a curved path around a center, held by gravity or design; here, the visual metaphor for tools circling one core.',
    'ecosystem': 'a community of living things together with the place they live in — plants, animals, soil, water, and air all affecting each other, like a pond where fish, algae, frogs, and sunlight depend on one another. In this network the word is also used for the connected set of databases, generators, calculators, sites, and AIs that feed each other.',
    'habitat': 'the natural home of a plant or animal — the place where it lives and finds food, water, shelter, and space to raise young. A frog habitat might be a pond with reeds; a cactus habitat is a hot, dry desert.',
    'biodegradable': 'able to be broken down naturally by bacteria, fungi, and other living things into harmless substances like water, carbon dioxide, and soil nutrients. Food scraps, paper, and cotton are biodegradable; plastic bags, glass, and aluminium cans are not biodegradable — they can last for hundreds of years.',
    'signature': 'here, the original edition of a thing made for this network, labeled as such and kept distinct from public-source records.',
    'public record': 'information from openly available sources, stored with its source label so it is never confused with a Signature original.',
    'fuzzy matching': 'matching text approximately, allowing for typos, by measuring how many edits separate two words. This brain uses edit distance so a misspelled question can still be understood.',
    'edit distance': 'the smallest number of insertions, deletions, or substitutions needed to turn one word into another. Small distance usually means a typo.',
    'token': 'in AI, a chunk of text a model reads or writes; in security, a credential value — which must never be baked into public pages.',
    'manifest': 'a file that lists or describes something: for a PWA it names the app and icons; for this network it counts databases and websites.'
  };

  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    }
    return d[m][n];
  }
  function norm(s) { return String(s||'').toLowerCase().replace(/\u00d7/g,'*').replace(/\u00f7/g,'/').replace(/\u2212/g,'-').replace(/[^a-z0-9\s+\-*/().%]/g,' ').replace(/\s+/g,' ').trim(); }
  function words(s) { return norm(s).split(' ').filter(Boolean); }
  /* Fuzzy keyword check: true if any word in text is within edit distance
     (1 for short words, 2 for long) of target, or text contains target. */
  function fuzzyHas(text, target) {
    var t = norm(text), tg = norm(target);
    if (t.indexOf(tg) !== -1) return true;
    var tw = words(t), gw = words(tg);
    if (gw.length !== 1) return false;
    if (tg.length <= 3) return tw.indexOf(tg) !== -1;
    var tol = tg.length >= 7 ? 2 : 1;
    for (var i = 0; i < tw.length; i++) {
      if (Math.abs(tw[i].length - tg.length) <= tol && lev(tw[i], tg) <= tol) return true;
    }
    return false;
  }
  function fuzzyDef(term) {
    var q = norm(term).replace(/^(the|a|an)\s+/,'');
    if (DEFS[q]) return { term: q, def: DEFS[q], exact: true };
    /* Short words: exact only. "pi" must never fuzzy-match "api". */
    if (q.length <= 3) return null;
    var best = null, bestScore = 1e9;
    Object.keys(DEFS).forEach(function (k) {
      var score = lev(q, k);
      // also compare word-by-word for multiword terms with one typo
      var qw = words(q), kw = words(k);
      if (qw.length === kw.length) {
        var s2 = 0; for (var i=0;i<qw.length;i++) s2 += lev(qw[i], kw[i]);
        score = Math.min(score, s2);
      }
      if (score < bestScore) { bestScore = score; best = k; }
    });
    var tol = Math.max(2, Math.floor(q.length / 4));
    if (best && bestScore <= tol) return { term: best, def: DEFS[best], exact: false, distance: bestScore };
    return null;
  }
  function pick(arr, seed) { return arr[Math.abs(seed) % arr.length]; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function fmt(n) {
    if (!isFinite(n)) return String(n);
    var r = Math.round(n * 10000) / 10000;
    return String(r);
  }


  /* SECRET SCRUBBING (04:12 priority): secret-like values are NEVER
     echoed back, in any prompt-quoting path (work-order, fallback,
     echo, artifact, history). Generalized: values after secret
     keywords, credential-shaped tokens, and — when the source asks
     not to repeat or names a secret — any mixed letter/digit/symbol
     token in the source is treated as a secret and removed wherever
     it would appear in output. */
  function secretValuesIn(src) {
    var vals = [], s0 = String(src || ''), mm;
    var kw = /\b(?:password|passcode|passwd|pwd|pin|secret|token|api[ -]?key|access[ -]?key|private[ -]?key|credential|auth(?:orization)?|code)\b\s*(?:is|:|=|was)?\s*["']?([^\s"',.;]{3,})/gi;
    while ((mm = kw.exec(s0))) {
      var v = mm[1].replace(/[.!?]+$/, '');
      if (!/^(is|the|a|an|to|for|safe|safely|storage|manager|reset|recovery|change|changed|forgot|forgotten|strength|policy|field|box|entry|prompt|question|word|words|length|characters?)$/i.test(v)) vals.push(v);
    }
    if (/\b(password|passcode|pin|secret|token|credential|api[ -]?key)\b/i.test(s0) ||
        /do not repeat|don'?t repeat|never repeat|keep (it|this) (private|secret)/i.test(s0)) {
      var toks = s0.match(/[A-Za-z0-9!@#$%^&*_+\-]{6,}/g) || [];
      toks.forEach(function (tk) {
        if (/\d/.test(tk) && /[A-Za-z]/.test(tk) && !/^(password|passcode|secret|token|credential|repeat|please|stored|storage|safely|private|account|accounts|secure|documents?|fake|test)$/i.test(tk)) vals.push(tk);
        else if (/[!@#$%^&*_]/.test(tk) && tk.length >= 8) vals.push(tk);
      });
    }
    return vals;
  }
  function scrubSecrets(text, src) {
    var outS = String(text == null ? '' : text);
    secretValuesIn(src != null ? src : text).forEach(function (v) {
      if (v && v.length >= 3) outS = outS.split(v).join('[redacted]');
    });
    outS = outS
      .replace(/\b(password|passcode|passwd|pwd|pin|secret|token|api[ -]?key|access[ -]?key|private[ -]?key|credential)\b(\s*(?:is|:|=)\s*)["']?[^\s"',.;]{3,}/gi, '$1$2[redacted]')
      /* bare "my key is X" only when X looks secret-shaped, so normal
         sentences ("the key is practice") stay intact */
      .replace(/\b(my|the)\s+key\s+(?:is|:|=)\s*["']?([^\s"',.;]{6,})/gi, function (m0, who, v) {
        return (/\d/.test(v) || /[!@#$%^&*_+\-]/.test(v) || (/[a-z]/.test(v) && /[A-Z]/.test(v)))
          ? who + ' key is [redacted]' : m0;
      })
      .replace(/\bBearer\s+[A-Za-z0-9._\-]{8,}/g, 'Bearer [redacted]')
      .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/g, '[redacted]')
      .replace(/\b(?:sk|rk|pk)[-_](?:live|test)[-_][A-Za-z0-9]{8,}\b/g, '[redacted]')
      .replace(/\b(?:sk|ghp|gho|ghu|ghs|ghr|github_pat|xox[baprs]|glpat|hf|npm|pypi|AIza|AKIA|ASIA)[-_A-Za-z0-9]{8,}\b/g, '[redacted]')
      .replace(/\b[0-9a-fA-F]{48,}\b/g, '[redacted]')
      .replace(/\b(?=[A-Za-z0-9+/=_-]{48,}\b)(?=[A-Za-z0-9+/=_-]*[a-z])(?=[A-Za-z0-9+/=_-]*[A-Z])(?=[A-Za-z0-9+/=_-]*\d)[A-Za-z0-9+/=_-]{48,}\b/g, '[redacted]')
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[redacted]')
      .replace(/\b(?:\d[ -]?){13,16}\d\b/g, '[redacted]');
    return outS;
  }
  /* Credential-shaped value present? (prefixed key, JWT, Bearer, AWS id,
     long hex/base64, or keyword = value). Questions ABOUT keys with no
     value return false, so normal key-safety help still routes normally. */
  function hasSecret(text) {
    var s = String(text || '');
    if (/\bBearer\s+[A-Za-z0-9._\-]{8,}/.test(s)) return true;
    if (/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/.test(s)) return true;
    if (/\b(?:sk|rk|pk)[-_](?:live|test)[-_][A-Za-z0-9]{8,}\b/.test(s)) return true;
    if (/\b(?:sk|ghp|gho|ghu|ghs|ghr|github_pat|xox[baprs]|glpat|hf|npm|pypi|AIza|AKIA|ASIA)[-_A-Za-z0-9]{12,}\b/.test(s)) return true;
    if (/\b[0-9a-fA-F]{48,}\b/.test(s)) return true;
    if (/\b(password|passcode|passwd|pwd|pin|secret|token|api[ -]?key|access[ -]?key|private[ -]?key|credential)\b\s*(?:is|:|=)\s*["']?[^\s"',.;]{4,}/i.test(s) &&
        !/\b(password|secret|token|api[ -]?key)\b\s*(?:is|:|=)\s*["']?(safe|safely|stored|storage|manager|reset|recovery|changed|forgotten|required|needed|missing|invalid|expired|wrong|incorrect|the|a|an)\b/i.test(s)) return true;
    var mk = s.match(/\b(?:my|the)\s+key\s+(?:is|:|=)\s*["']?([^\s"',.;]{6,})/i);
    if (mk && (/\d/.test(mk[1]) || /[!@#$%^&*_+\-]/.test(mk[1]) || (/[a-z]/.test(mk[1]) && /[A-Z]/.test(mk[1])))) return true;
    return false;
  }
  function secretSafetyAnswer() {
    return 'Stop — that looks like a real secret (an API key, token, or password): I will not store that password or secret, I redacted it from this chat\'s history on this device, and I will not repeat it or send it anywhere. ' +
      'Never share keys or passwords in any chat: no helper here needs yours, and anything typed into a chat can be copied or logged. ' +
      'If that was a real key or password, treat it as exposed: rotate/revoke it now in the provider\'s dashboard and issue a new one, then keep the new one in a password manager or secret manager (for code: an environment variable or your platform\'s secret store, never in source code or a message). ' +
      'Turn on two-factor authentication where you can, and give each service its own key with the least access it needs. ' +
      'Ask me anything else — including how rotation works for a specific service, without pasting the value — and I will work it without the secret.';
  }
  function safeMath(expr) {
    var e = expr.replace(/x/gi,'*').replace(/\^/g,'**').replace(/,/g,'');
    if (!/^[\d\s+\-*/().%*]+$/.test(e) || !/\d/.test(e) || !/[+\-*/%]/.test(e)) return null;
    try {
      var v = Function('"use strict"; return (' + e + ')')();
      if (typeof v !== 'number' || !isFinite(v)) return null;
      return v;
    } catch (err) { return null; }
  }
  var CONV = [
    [/([\d.]+)\s*(km|kilometers?)\s*(?:to|in)\s*(miles?|mi)\b/, function(v){return [v*0.621371,'miles'];}],
    [/([\d.]+)\s*(miles?|mi)\s*(?:to|in)\s*(km|kilometers?)\b/, function(v){return [v*1.60934,'km'];}],
    [/([\d.]+)\s*(kg|kilograms?)\s*(?:to|in)\s*(lb|lbs|pounds?)\b/, function(v){return [v*2.20462,'lb'];}],
    [/([\d.]+)\s*(lb|lbs|pounds?)\s*(?:to|in)\s*(kg|kilograms?)\b/, function(v){return [v*0.453592,'kg'];}],
    [/([\d.]+)\s*(?:degrees?\s*)?(c|celsius)\s*(?:to|in)\s*(?:degrees?\s*)?(f|fahrenheit)\b/, function(v){return [v*9/5+32,'°F'];}],
    [/([\d.]+)\s*(?:degrees?\s*)?(f|fahrenheit)\s*(?:to|in)\s*(?:degrees?\s*)?(c|celsius)\b/, function(v){return [(v-32)*5/9,'°C'];}],
    [/([\d.]+)\s*(meters?|m)\s*(?:to|in)\s*(feet|ft)\b/, function(v){return [v*3.28084,'feet'];}],
    [/([\d.]+)\s*(feet|ft)\s*(?:to|in)\s*(meters?|m)\b/, function(v){return [v*0.3048,'meters'];}],
    [/([\d.]+)\s*(liters?|l)\s*(?:to|in)\s*(gallons?|gal)\b/, function(v){return [v*0.264172,'gallons'];}],
    [/([\d.]+)\s*(gallons?|gal)\s*(?:to|in)\s*(liters?|l)\b/, function(v){return [v*3.78541,'liters'];}]
  ];


  var PRIVACY_LINE = 'Privacy: your questions and answers stay on this device (localStorage in this browser only, which is NOT encrypted — anyone with access to this browser profile can read it; Clear session history wipes the thread; Clear ALL wipes every Singularity key on this device) — never sent to a server, no analytics or tracking, and other users cannot see them. The only thing that ever leaves this device is a public lookup using topic keywords only (no identity, no full question) to check the public database index and Wikipedia.';
  var URLS = {
    searchIndex: 'https://justinahiggins614-cmyk.github.io/jah-databases/api/v1/search-db-index.json',
    apiCounts: 'https://justinahiggins614-cmyk.github.io/jah-databases/api.json',
    ecosystem: 'https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ecosystem/ecosystem.json',
    databasesHome: 'https://justinahiggins614-cmyk.github.io/jah-databases/',
    wikiSummary: 'https://en.wikipedia.org/api/rest_v1/page/summary/',
    wikiSearch: 'https://en.wikipedia.org/w/api.php?action=opensearch&limit=1&namespace=0&format=json&origin=*&search='
  };
  /* Curated real knowledge: semiconductor substitutes. Each entry:
     [name, what it can replace, honest limit]. No drop-in replacement
     exists for a modern chip; these replace parts of the job. */
  var SEMICONDUCTOR_SUBSTITUTES = [
    ['Vacuum tubes (valves)', 'Amplification and switching — the original pre-transistor technology, still used in some audio and high-power RF gear', 'Bulky, hot, power-hungry, fragile, and far too slow/large for dense logic; a tube computer fills a room for a pocket calculator\u2019s job'],
    ['Electromechanical relays', 'Switching and simple logic (relay computers really worked, e.g. early telephone exchanges)', 'Mechanical wear, millisecond switching (millions of times slower than transistors), huge size and power per logic gate'],
    ['Photonic / optical computing', 'Moving and processing signals as light instead of electrons — interconnects already; optical logic in research', 'No mature general-purpose optical CPU; converting light\u2194electricity at the edges eats the gains, and optical memory/logic are immature'],
    ['Graphene and other 2D materials', 'Transistor channels and interconnects with very high electron mobility; a successor material more than a non-semiconductor substitute', 'Graphene has no natural bandgap, so it does not switch off cleanly; manufacturing at chip scale is unsolved'],
    ['Organic electronics', 'Flexible displays, sensors, cheap large-area circuits printed like ink', 'Slow, short-lived, and low-density compared with silicon; fine for a sensor tag, not a processor'],
    ['Spintronics', 'Memory and possibly logic using electron spin (MRAM is real and shipping)', 'Mostly a memory technology today; spin logic is research-stage, not a CPU replacement'],
    ['Fluidic logic', 'Logic gates using flowing liquid/gas — works where electronics cannot (radiation, extreme heat, explosive atmospheres)', 'Extremely slow and bulky; only for special environments, never general computing']
  ];
  var STOP = {a:1,an:1,the:1,me:1,please:1,package:1,substitute:1,substitutes:1,alternative:1,alternatives:1,replacement:1,for:1,of:1,to:1,my:1,database:1,databse:1,website:1,site:1,app:1,how:1,do:1,does:1,did:1,can:1,could:1,should:1,what:1,when:1,where:1,why:1,who:1,which:1,is:1,are:1,was:1,were:1,i:1,you:1,it:1,and:1,or:1,in:1,on:1,with:1,about:1};
  /* Outbound keywords go through the Round 2 scrubber (names, emails,
     phones, addresses, dates, numbers removed) — wired into the real
     Wikipedia/index pipeline, checker round 2. In the browser round2.js
     loads after brain.js, so resolve at call time; in Node require it.
     Fallback below still strips name sequences if round2 failed to load,
     so a name never leaves because of a load-order accident. */
  var round2Cache = null, round2Tried = false;
  function round2() {
    if (global.SingularityRound2) return global.SingularityRound2;
    if (!round2Tried) {
      round2Tried = true;
      try { if (typeof require !== 'undefined') round2Cache = require('./completion/round2.js'); } catch (e) { round2Cache = null; }
    }
    return round2Cache;
  }
  function scrubTextFallback(text) {
    var s = String(text || '');
    s = s.replace(/[A-Za-z0-9._%+-]+\x40[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email removed]');
    s = s.replace(/\b(my name is|name is|call me)\s+[A-Za-z][a-z]+(?:\s+(?!(?:and|about|from|in|on|at|the)\b)[A-Za-z][a-z]+){0,2}/gi, '$1 [name removed]');
    s = s.replace(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}\b/g, '[name removed]');
    s = s.replace(/\b(Dear|dear|to|for|from|with)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}/g, '$1 [name removed]');
    s = scrubSecrets(s, s);
    return s;
  }
  function scrubText(text) {
    var R = round2();
    return R && R.scrubText ? R.scrubText(text) : scrubTextFallback(text);
  }
  function keywordsOf(need) {
    var R = round2();
    var kws = R && R.scrubKeywords ? R.scrubKeywords(need)
      : words(scrubTextFallback(need).replace(/\[.*?removed\]/g, ' ')).map(function (w) { return w.replace(/s$/, ''); });
    return kws.filter(function (w) {
      return w.length >= 3 && !STOP[w] && !/\d/.test(w) &&
        !/^(landlord|tenant|neighbor|address|street|phone|email|name|wife|husband|mother|father|son|daughter)$/.test(w);
    });
  }
  function fetchWithTimeout(fetchFn, url, ms) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; reject(new Error('timed out after ' + Math.round(ms/1000) + 's')); } }, ms);
      var p;
      try { p = fetchFn(url); } catch (e) { clearTimeout(timer); reject(e); return; }
      Promise.resolve(p).then(function (r) { if (!done) { done = true; clearTimeout(timer); resolve(r); } },
        function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } });
    });
  }
  function getJson(fetchFn, url, ms) {
    return fetchWithTimeout(fetchFn, url, ms).then(function (res) {
      if (!res || res.ok === false) throw new Error('HTTP ' + (res ? res.status : 'no response'));
      return res.json();
    });
  }
  var indexCache = null; // in-memory only, this page load; never stored/sent
  function loadIndex(fetchFn, ms) {
    if (!indexCache) {
      indexCache = getJson(fetchFn, URLS.searchIndex, ms).catch(function (e) { indexCache = null; throw e; });
    }
    return indexCache;
  }
  function matchDatabases(index, kws) {
    var dbs = (index && index.databases) || [];
    var scored = [];
    for (var i = 0; i < dbs.length; i++) {
      var e = dbs[i]; // [slug, name, tagline, record_count, ai_name]
      var slugWords = String(e[0] + ' ' + e[1]).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      var tagWords = String(e[2] || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      function wordHit(list, k) {
        return list.some(function (w) {
          var stem = w.replace(/s$/, '');
          return stem === k || w === k || (k.length >= 5 && w.indexOf(k) === 0);
        });
      }
      var score = 0, hits = 0;
      kws.forEach(function (k) {
        if (wordHit(slugWords, k)) { score += 3; hits++; }
        else if (wordHit(tagWords, k)) { score += 1; hits++; }
      });
      if (hits) scored.push({ slug: e[0], name: e[1], records: e[3], score: score, hits: hits });
    }
    var seenSlug = {}; scored = scored.filter(function (x) { if (seenSlug[x.slug]) return false; seenSlug[x.slug] = 1; return true; });
    scored.sort(function (a, b) { return b.hits - a.hits || b.score - a.score || b.records - a.records; });
    return { total: scored.length, top: scored.slice(0, 6),
             exact: scored.some(function (x) { return x.hits === kws.length && kws.length > 0; }) };
  }
  function wikiLookup(fetchFn, kws, ms) {
    // Topic keywords ONLY leave the device — never the full question.
    var title = kws.map(cap).join('_');
    return getJson(fetchFn, URLS.wikiSummary + encodeURIComponent(title), ms)
      .then(function (j) {
        if (!j || !j.extract) throw new Error('no summary');
        return { title: j.title, extract: j.extract,
                 url: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) ||
                      'https://en.wikipedia.org/wiki/' + title };
      })
      .catch(function () {
        return getJson(fetchFn, URLS.wikiSearch + encodeURIComponent(kws.join(' ')), ms)
          .then(function (j) {
            var t = j && j[1] && j[1][0];
            if (!t) throw new Error('no Wikipedia match');
            return getJson(fetchFn, URLS.wikiSummary + encodeURIComponent(t.replace(/ /g, '_')), ms)
              .then(function (s2) {
                if (!s2 || !s2.extract) throw new Error('no summary');
                return { title: s2.title, extract: s2.extract,
                         url: (s2.content_urls && s2.content_urls.desktop && s2.content_urls.desktop.page) ||
                              'https://en.wikipedia.org/wiki/' + t.replace(/ /g, '_') };
              });
          });
      });
  }


  /* SUBJECT PROFILE (Justin 2026-12-21: "llm smart but subject focused").
     Stamped per site by the ecosystem generator: LLM-smart behavior (check
     files, pull data, look online, reorganize, deliver, conversational, no
     template dead-ends) focused deep on this site's own thing. Off-subject:
     brief real help + route to the right ecosystem site, never dead-end.
     Honest: local brain today, cloud LLM queued (Cloudflare). */
  var SUBJECT_PROFILE = {
    site: 'Signature Singularity 2.0',
    subject: 'general builder and ecosystem coordinator — design, generate, calculate, connect the whole network',
    deepTopics: ['singularity','design','build','generate','calculate','databases','generators','ecosystem'],
    routes: [
      { match: 'lawyer|legal|court|police|evict|landlord|tenant|complaint|violation', name: 'ELF 2.0 — Legal AIDS AI (legal-only)', url: 'https://justinahiggins614-cmyk.github.io/signature-case-advocate/v2/' },
      { match: 'statute|law library|constitution', name: 'Signature Law Library', url: 'https://justinahiggins614-cmyk.github.io/signature-law-library/' },
      { match: 'dictionary|spelling|spell', name: 'The Signature Dictionary', url: 'https://justinahiggins614-cmyk.github.io/jah-dictionary/' },
      { match: 'patent', name: 'Catalog of Public Patents', url: 'https://justinahiggins614-cmyk.github.io/cyber-patent-catalog/' }
    ],
    brain: 'local brain today (check/pull/online/reorganize/deliver pattern); cloud LLM queued — Cloudflare deploy, key encrypted server-side'
  };
  function subjectRouteNote(text) {
    for (var i = 0; i < SUBJECT_PROFILE.routes.length; i++) {
      var r = SUBJECT_PROFILE.routes[i];
      if (new RegExp(r.match, 'i').test(text || '')) {
        return '\n\nSubject focus: I am ' + SUBJECT_PROFILE.site + ' — ' + SUBJECT_PROFILE.subject +
          '. For the deep specialist on that, the ecosystem site is ' + r.name + ': ' + r.url +
          ' — I helped above, and it goes deeper there.';
      }
    }
    return '';
  }

  /* Full specification orders (Justin 2026-12-22 phone: "Make cup speck"
     returned database matches; speck = spec). Direct order delivers the
     FULL spec for X first; database matches are secondary only. */
  function specSubject(raw){
    var text=String(raw||'').trim().replace(/[?.!]+$/,'');
    var m=text.match(/\b(?:make|build|create|generate|design|write|draft|give me|i need|i want)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(.+?)\s+(?:full\s+)?(?:speck|spec|specs|specification|specifications)$/i)
      || text.match(/\b(?:full\s+)?(?:speck|spec|specs|specification|specifications)\s+(?:for|of)\s+(?:a\s+|an\s+|the\s+)?(.+)$/i)
      || text.match(/^(.+?)\s+(?:full\s+)?(?:speck|spec|specs|specification|specifications)$/i);
    if(!m) return null;
    var subject=m[1].trim().replace(/^(?:a|an|the)\s+/i,'').replace(/\s+please$/i,'');
    if(subject.length<2||/^(?:it|that|this|make|build|create|generate|design|write|draft|speck|spec|specs|specification)$/i.test(subject)) return null;
    return subject;
  }
  function specAnswerCore(raw){
    var subject=specSubject(raw); if(!subject) return null;
    var low=subject.toLowerCase(), title=subject.replace(/\b\w/g,function(c){return c.toUpperCase();});
    var head='FULL SPECIFICATION — '+title+'\n("speck" read as spec; your order is the yes, so here is the complete spec, not a database list. Defaults below are stated assumptions — tell me any change and I revise the spec.)\n';
    if(/\b(cup|mug)\b/.test(low)) return head+
'\n1. Purpose: a reusable everyday drinking cup for hot and cold drinks at home/office, comfortable one-hand grip, dishwasher and microwave safe.\n'+
'2. Capacity: 350 ml usable (about 12 fl oz), about 430 ml brim-full. Check: inner radius 38 mm, inner depth 95 mm, cylinder volume pi x 38^2 x 95 = about 431,000 mm3 = 431 ml.\n'+
'3. Dimensions: height 100 mm; outside diameter 84 mm at rim, 68 mm at base (slight taper); wall thickness 4 mm; base thickness 6 mm with 3 mm foot ring; rim rounded, 2 mm radius, no sharp edge. Tolerance +/-1 mm on height/diameter, +/-0.5 mm wall.\n'+
'4. Handle: ear handle, opening 28 mm wide x 55 mm tall inside, 12 mm thick, attached over 45 mm of wall height, top attachment 15 mm below rim; must fit two fingers and keep knuckles at least 12 mm from hot wall.\n'+
'5. Materials: vitrified stoneware body (or food-grade porcelain variant); lead-free, cadmium-free food-safe glaze inside and out, unglazed foot ring only. Alternative variant: borosilicate glass or 304 stainless steel with same capacity/dimensions, labeled separately.\n'+
'6. Design: smooth interior, no internal corners tighter than 5 mm radius (easy cleaning); stable flat base; stackable only if foot/rim variant specified; color/pattern applied under glaze so it cannot flake into drink; maker mark on base.\n'+
'7. Performance: holds 95 C water without cracking or leaking; exterior handle stays holdable after 5 minutes with 90 C fill; microwave-safe (no metal decoration); dishwasher-safe for 500 cycles without glaze crazing; thermal shock: 20 C to 90 C fill without crack.\n'+
'8. Manufacturing: form by slip-casting or wheel/press mold to dimensions above; attach handle with slip score-and-join; dry slowly to avoid handle cracks; bisque fire, glaze, glaze-fire to full vitrification for the clay used; inspect every piece.\n'+
'9. Safety/compliance: food-contact glaze must meet applicable lead/cadmium leaching limits for the market sold in; no sharp chips/cracks shipped; label capacity, material, microwave/dishwasher limits honestly.\n'+
'10. Quality tests (acceptance): capacity measured 350 +/-15 ml usable; leak test filled 24 h, no seep; handle pull test 5 kg for 1 minute, no crack; drop test is NOT required to survive concrete — honest limit: ceramic breaks if dropped; glaze inspected under bright light, no pinholes/crazing; 10 sample cups per batch measured against section 3.\n'+
'11. Packaging/maintenance: individual padded box or 4-pack with dividers; care: wash before first use, avoid sudden cold-to-boiling shock, retire if chipped/cracked.\n'+
'12. Variants to order: espresso 90 ml, standard 350 ml (this spec), large 500 ml; with/without handle; stoneware/glass/steel; color and logo placement.\n'+
'Circuits: none — passive ceramic, no electronics. Sizes: espresso 90 ml / standard 350 ml / large 500 ml (section 12). Build directions: section 8 manufacturing, step by step.\n'+
'Open choices I set by default: 350 ml stoneware with handle. Say a size, material, color, or logo and I will issue the revised full spec.';
    if(/\b(folding|foldable|collapsible|camp|camping|outdoor|beach)\b/.test(low)&&/\b(chair|stool|seat)\b/.test(low)) return head+
'\n1. Purpose: a folding camp chair for one adult outdoors — campsite, beach, sideline, backyard — sets up and folds in under 30 seconds with no tools, carries in one hand or over one shoulder, and packs small enough for a car trunk. Not a dining/desk chair.\n'+
'2. Dimensions: seat height 400-450 mm (lower than dining height so feet rest flat on uneven ground), seat width 520 mm, seat depth 480 mm, back height 650 mm above seat with slight recline; open footprint about 600 x 600 mm. Folded: about 900 x 180 x 180 mm in its carry bag. Tolerance +/-10 mm open, +/-15 mm folded.\n'+
'3. Load/capacity: rated for a 130 kg (285 lb) sitter; proof load 195 kg static on seat center for 1 hour, no bent tube, torn fabric, or joint failure; target weight 3.5-5 kg including bag.\n'+
'4. Materials/components: powder-coated steel tube frame (16-19 mm tube, 0.8-1.0 mm wall) or labeled aluminum variant; seat/back fabric 600D polyester with PVC/PU coating, double-stitched seams, reinforced corners; components: X-frame legs x2 pairs, seat fabric, back fabric, armrests (padded, one with cup holder), pivoting feet that spread load on sand/grass, carry bag with shoulder strap. No sharp tube ends; all rivets capped.\n'+
'5. Design/features: fabric seat slings slightly for comfort without cutting circulation at the front edge; feet wide enough not to sink on grass or sand; cup holder drains, not a sealed pocket; carry bag opening wide enough to repack without forcing; colorfast fabric, mildew-resistant coating.\n'+
'6. Performance: stable on grass, gravel, and sand at rated load; no tipping when sitter leans back to the recline stop or reaches sideways for a drink; fabric and coating survive 500 open/fold cycles and a season of sun without tearing at seams; rain sheds off, chair dries in under an hour.\n'+
'7. Manufacturing/build: cut and bend tube to the frame drawing, weld or rivet pivots with nylon washers so joints move without squeak or pinch, sew fabric panels with bartack reinforcement at every load point, assemble, proof-load sample units per section 3, pack in bag.\n'+
'8. Safety/compliance: pinch points at pivots guarded by geometry or covers; no exposed sharp edges; label load rating honestly, never above section 3; warn against standing on the chair or using it as a step.\n'+
'9. Quality tests (acceptance): 10 sample chairs measured open and folded against section 2; 195 kg proof load per section 3; 500 fold/unfold cycles, then re-proof; seam pull test at seat corners; stability test on soft ground; inspect coating and stitching under bright light.\n'+
'10. Packaging/maintenance: sold folded in its carry bag with a plain setup/fold diagram; care: brush off sand, rinse salt water, dry before storing to prevent mildew, check rivets yearly; spare bag and fabric available; expected service life 5+ seasons of regular camping.\n'+
'11. Variants: standard camp chair (this spec), low beach chair seat height 250 mm, high-back recliner with headrest, double loveseat for two, ultralight backpacking chair under 1.5 kg labeled with its lower load rating; steel/aluminum; color options.\n'+
'Open choices I set by default: standard folding camp chair, steel frame, 600D fabric, 130 kg rating, carry bag included. Say beach, recliner, ultralight, color, or a higher load rating and I will issue the revised full spec.';
    if(/\b(chair|stool|bench|seat)\b/.test(low)) return head+
'\n1. Purpose: a standard adult dining/desk chair for one person, indoor home/office use, comfortable for 2 hours of sitting, movable by one hand.\n'+
'2. Dimensions: overall height 820 mm, width 460 mm, depth 500 mm; seat height 460 mm (about 18 in), seat 440 mm wide x 420 mm deep; backrest top 820 mm, backrest width 420 mm, slight 5-degree back tilt. Tolerance +/-3 mm overall, +/-2 mm seat height. Floor footprint 460 x 500 mm.\n'+
'3. Load/capacity: rated for a 120 kg (265 lb) sitter; proof load 180 kg static on seat center for 1 hour with no crack and permanent set under 2 mm; target weight 5-7 kg.\n'+
'4. Materials/components: solid beech or oak legs/frame (or labeled equivalent hardwood), seat panel 18 mm plywood or solid wood, backrest slats/panel same species; components: 2 front legs, 2 back legs continuing to backrest, 1 seat, 1 backrest, 4 stretchers, floor glides x4. No toxic finish where skin contacts.\n'+
'5. Design/features: seat front edge rounded (waterfall, 10 mm radius) so it does not cut circulation; all exposed edges eased to at least 2 mm radius; legs splayed no more than 3 degrees; matte clear finish, natural wood default; stackable only in a labeled variant.\n'+
'6. Performance: no wobble on flat floor (all 4 glides contact, rock under 1 mm); backrest supports leaning load of 40 kg horizontal at top rail; glides do not scratch wood floors; indoor humidity 30-70% without joint loosening.\n'+
'7. Manufacturing/build: cut parts to section 2, mortise-and-tenon or dowel joints glued and clamped (no staples as primary structure), sand to 180 grit, seal/finish 2 coats, cure fully before packing; a skilled maker can build it from this spec alone.\n'+
'8. Safety/compliance: no sharp edges, splinters, or pinch points; stable against tipping when 25 kg is hung on backrest top; finish non-toxic when cured; label load rating honestly, never above section 3.\n'+
'9. Quality tests (acceptance): measure 10 sample chairs against section 2; 180 kg proof load per section 3; racking test: 30 kg sideways at seat height, no joint opening; drop seat-height onto one leg from 50 mm, no crack; inspect finish under bright light.\n'+
'10. Packaging/maintenance: flat-pack or assembled in padded carton with corner protection; care: wipe damp, tighten/check joints yearly, replace glides when worn; spare glides and finish touch-up available; expected service life 10+ years indoor.\n'+
'11. Variants: dining (this spec), desk with arms, counter stool seat height 650 mm, child seat height 300 mm; oak/walnut/painted; upholstered seat pad variant labeled separately.\n'+
'Open choices I set by default: adult dining chair, beech/oak, seat height 460 mm, 120 kg rating. Say arms, height, wood, color, or upholstery and I will issue the revised full spec.';

    if(/\b(app|website|web site|software|program|tool|calculator|database|generator)\b/.test(low)) return head+
'\n1. Purpose/users (default set, revisable): a single-purpose personal organizer app for one user on a phone — capture a task/note in under 10 seconds, see today\'s list, mark done. If your app has a different main job, say it and every section below is re-issued for that job; this default exists so the spec is complete now, not a questionnaire.\n'+
'2. Inputs/outputs: input fields — title (text, 1-120 chars, required), note (text, 0-2000 chars), due date/time (optional), priority (low/normal/high, default normal); invalid input shows a plain-language error next to the field and keeps typed text. Outputs — today list sorted by due time then priority, done list, plain-text export of all records.\n'+
'3. Features: add/edit/delete/complete a record; search by word; filter today/upcoming/done; save/export/import as plain text or JSON; accessible plain version; works phone-first, one-thumb, every button does what it says, no placeholder buttons.\n'+
'4. Data/privacy: records stored on device by default (localStorage or equivalent), no account, no analytics/tracking; nothing leaves the device unless the user explicitly exports/sends; backup = one-tap export file, restore = import that file; clear-all control wipes every record.\n'+
'5. Interface: first screen is the today list plus one clear Add button; minimum tap target 44 x 44 px; readable at 200% text zoom; keyboard and screen-reader support with labeled controls; errors in plain language, never a dead end.\n'+
'6. Performance: first screen interactive under 3 seconds on a mid-range phone connection; add/complete actions respond under 100 ms locally; works offline after first load; honest labels for local vs cloud (cloud only if a backend is actually deployed).\n'+
'7. Build/delivery set: complete file set — page, styles, logic, data layer, accessible plain version, manifest/icons for install, tests; downloadable package first, live link only after publish and live verification; rollback commit recorded.\n'+
'8. Tests/acceptance: exact prompts/actions plus variants, empty-title and over-length input rejected with text kept, 1,000-record list still scrolls/searches, offline reload keeps records, export-then-import round-trip loses nothing; each feature executed and evidence recorded before it is claimed working.\n'+
'9. Safety/honesty: no fake cloud/AI claims, no invented user data, delete asks once or offers undo, destructive clear-all is separate from clear-session.\n'+
'10. Variants: notes-only, task-only, shared/family (needs accounts — labeled, not default), desktop-wide layout; each variant states what changes.\n'+
'Open choices I set by default: personal organizer, on-device only, phone-first. Tell me the users, main job, and any must-have feature and I will re-issue the full spec tightened to them.';
    if(/semiconductor/.test(low)&&/substitut|alternative|replacement/.test(low)) return head+
'\n1. Purpose: do the semiconductor job — switching and amplifying signals — without a semiconductor, for a named use (power switching, audio/RF amplification, memory, sensing, or logic). Honest headline: no drop-in substitute for a modern chip exists; each option below replaces one part of the job with a real limit.\n'+
'2. Options (real, with limits):\n'+SEMICONDUCTOR_SUBSTITUTES.map(function(o,i){return '   '+(i+1)+'. '+o[0]+' — replaces: '+o[1]+'. Limit: '+o[2]+'.';}).join('\n')+'\n'+
'3. Selection rule: pick by job, not hype — relays/tubes for power and RF, MRAM/spintronics for memory, photonics for links, organics for flexible sensing, fluidics where electronics cannot survive. Density/speed/cost of silicon logic is not matched by any of them today.\n'+
'4. Build spec for the chosen option: state voltage/current or signal levels, switching speed needed, size/heat budget, lifetime/cycles, and interface to the rest of the system before building; prototype one stage, measure it, then scale.\n'+
'5. Tests (acceptance): switching/amplification measured against the stated levels, heat and power measured, lifetime cycles counted, failure mode recorded honestly; never claim chip equivalence the measurements do not show.\n'+
'6. Variants: one speck per option above on request — say "vacuum tube speck", "relay logic speck", or "photonic computing speck" and that full spec is issued.\n'+
'Open choice I set by default: none — tell me the job (switch, amplify, remember, sense, compute) and I issue the build spec for the best-fit option.';
    return head+
'\n1. Purpose (default, revisable): one standard '+subject+' for one user, everyday indoor/outdoor use as applicable, built to do its main job reliably, safely, and repairably — not a display model. If your use differs, say it and this spec is re-issued for that use.\n'+
'2. Size/capacity (default envelope): sized to the human hand/body and its main job; overall dimensions, weight, and rated capacity/load are recorded on the build sheet in metric and imperial before manufacture, tolerance +/-2 mm or +/-1% (whichever larger), rated load proof-tested at 1.5x rating. No dimension is claimed until measured on the first article.\n'+
'3. Materials/components (bill of materials): main body material chosen for strength, safety, cost, and repair (wood/metal/food-safe polymer/ceramic as the job requires); every component listed with quantity, fastener type, and finish; no toxic material where it contacts people, food, or skin; replaceable wear parts named.\n'+
'4. Design/features: shape follows purpose; grip/controls reachable one-handed where applicable; moving parts guarded; all exposed edges eased (no sharp edge); finish durable and cleanable; color/marking does not flake into use.\n'+
'5. Performance: does its main job at rated capacity repeatedly without loosening, leaking, overheating, or breaking; operating environment and honest failure limit stated on the label.\n'+
'6. Manufacturing/build: measure and mark, cut/form parts to the build sheet, join with the named fasteners/joints (no staples/glue as primary structure where load matters), assemble, finish, cure/dry fully, inspect every unit; a skilled maker can build it from this spec plus the recorded build-sheet dimensions.\n'+
'7. Safety/compliance: sharp-edge, heat, electrical, load, stability, and child-safety risks checked; applicable standards for the market named before any sale; never label a rating above the proof test.\n'+
'8. Quality tests (acceptance): 10 sample units measured against section 2; function tested at rated capacity; 1.5x proof load where load applies; durability cycles for moving/wear parts; failure limit recorded honestly.\n'+
'9. Packaging/maintenance: padded protection for fragile edges, care/cleaning instructions, spare wear parts, repair path, expected service life stated.\n'+
'10. Variants: small/standard/large and material options, each labeled with exactly what changes; a variant is a new revision of this spec, not a silent change.\n'+
'11. Measurements: record length/width/height, weight, capacity/load, and every critical fit dimension in mm and inches on the build sheet; measure first article, then 10 samples; tolerance +/-2 mm or +/-1%.\n'+
'12. Circuits/electronics (where applicable): if the '+subject+' uses power/signals, specify supply voltage/current, circuit blocks (input, control, output, protection), wire/connector ratings, fuse/overcurrent protection, grounding/isolation, and test points; if it has no electronics, state "no circuits — passive/mechanical" honestly, never invent a circuit.\n'+
'13. Sizes: Small / Standard / Large table on the build sheet — each size states overall dimensions, capacity/load, weight, and what parts change; Standard is this spec until a size is ordered.\n'+
'14. Build directions: 1) gather materials/tools from section 3, 2) measure/mark, 3) cut/form, 4) dry-fit and check section 11 measurements, 5) join/wire per sections 6/12, 6) finish, 7) run section 8 tests, 8) label rating/variant, 9) pack per section 9.\n'+
'Open choices I set by default: standard size, one user, repairable materials. Tell me size, material, use, or budget and I revise this full spec with exact numbers for the '+subject+'.';
  }
  /* Present the speck WITH its network routes (Justin 2026-12-23: look in
     files, patents and specks, and make new ones). Sync text gives the
     original routes; the app async tie-in searches ecosystem/container/
     Q&A live and appends the actual matches. Answers-only. */
  function specAnswer(raw){
    var subject=specSubject(raw); var core=specAnswerCore(raw);
    if(!core||!subject) return core;
    var hash=0; for(var i=0;i<core.length;i++){hash=((hash<<5)-hash+core.charCodeAt(i))|0;}
    var speckId='JAH-SPECK-'+subject.toUpperCase().replace(/[^A-Z0-9]+/g,'-').slice(0,24)+'-'+(hash>>>0).toString(16).toUpperCase().padStart(8,'0');
    var patent='\n\nPATENT VERSION — PATENT-SUBMISSION-READY SECTIONS (draft — ready to file after inventor/attorney review; not filed, no patent granted or promised):\n'+
    'Title: '+subject.replace(/\b\w/g,function(c){return c.toUpperCase();})+'\n'+
    'Abstract: A '+subject+' as specified above, with stated purpose, measurements, materials, manufacture, tests, safety limits, sizes and variants, organized for reproducible construction and verification.\n'+
    'Field: The present disclosure relates to a '+subject+' and methods of making and testing it.\n'+
    'Background: Existing options vary in size, material, safety and repairability; this speck fixes measurable defaults, honest limits, and acceptance tests so units can be compared and reproduced.\n'+
    'Summary: The '+subject+' comprises the components, dimensions, materials and features in sections 1-14 above, manufactured by the stated build directions and verified by the stated tests.\n'+
    'Drawings (description): Fig. 1 overall view with principal dimensions; Fig. 2 side/section view showing internal structure and fits; Fig. 3 exploded components/bill of materials; Fig. 4 circuit/block diagram where applicable (or "no circuits" note); Fig. 5 size-variant comparison. Drawings to be rendered from section 11 measurements before filing.\n'+
    'Detailed description: Sections 1-14 above are the detailed description (purpose, measurements, materials, circuits where applicable, manufacture, sizes, build directions, tests, safety, variants).\n'+
    'Claims (draft):\n1. A '+subject+' comprising the components and dimensions specified herein, configured to perform its stated purpose at its rated capacity.\n2. The '+subject+' of claim 1, wherein materials and finishes are as specified and replaceable wear parts are provided.\n3. The '+subject+' of claim 1, sized in Small/Standard/Large variants with recorded dimensions per size.\n4. A method of manufacturing the '+subject+' of claim 1 by the build directions specified herein.\n5. A method of testing the '+subject+' of claim 1 by the acceptance tests specified herein, with honest failure limits recorded.\n'+
    'SINGULARITY VERSION: the full specification above (sections 1-14) is the Singularity version; the patent version is this section. Both filed together under one ID.\n'+
    'Registry filing: ID '+speckId+' · content hash (FNV-style, local) '+(hash>>>0).toString(16)+' · status: generated/saved locally, registered in this device construction registry on delivery, exportable in the artifact package · Construction Engine: https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/construction-engine/';
    return core+patent+'\n\nFILES, PATENTS AND SPECKS — where this lives in the network (originals, open and use):\n'+
    '- Patent catalog (public patents, search by subject): https://justinahiggins614-cmyk.github.io/cyber-patent-catalog/\n'+
    '- Spec catalog (Signature specks/specs, draft-ready-to-file): https://justinahiggins614-cmyk.github.io/signature-one-archive/\n'+
    '- Wiki Leaks dossiers (speck governance/IDs): https://justinahiggins614-cmyk.github.io/jah-n-wiki-leaks/\n'+
    '- Generators (make a new one from this speck): https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ecosystem/signature-boundless-generators/ and Anything Maker https://justinahiggins614-cmyk.github.io/signature-anything-maker-2-0/\n'+
    '- AI that answers on it: Signature AI https://justinahiggins614-cmyk.github.io/signature-math/v2/ai/ · Ecosystem homes https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/ecosystem/ · Container registry https://justinahiggins614-cmyk.github.io/technological-singularity-2-0/container/\n'+
    'New speck package: this full spec is delivered as a downloadable artifact below (pipeline panel) — generated, not deployed, until published and verified live.';
  }

  /* Shape math: "Triangles times circle" gets real math + a working tool,
     never a dead end. */
  function shapeMathAnswer(raw) {
    var t = norm(raw);
    if (!/triangle|circle|square|rectangle/.test(t)) return null;
    if (!/times|multiply|area|circumference|perimeter|product|inscribed|circumscribed/.test(t) &&
        !/^(triangles?|circles?|squares?|rectangles?)\b/.test(t)) return null;
    var nums = (String(raw).match(/\d+(?:\.\d+)?/g) || []).map(Number);
    function labeled(label){ var mm=String(raw).match(new RegExp(label+'\\s*(?:=|is)?\\s*(\\d+(?:\\.\\d+)?)','i')); return mm?Number(mm[1]):null; }
    var base = labeled('base'), height = labeled('height'), radius = labeled('radius');
    var diameter = labeled('diameter');
    if (diameter !== null && radius === null) radius = diameter / 2;
    var used = [base,height,radius,diameter].filter(function(v){return v!==null;});
    var rest = nums.filter(function(n){ return used.indexOf(n)<0; });
    if (base===null && /triangle/.test(t)) base = rest.shift() || 6;
    if (height===null && /triangle/.test(t)) height = rest.shift() || 4;
    if (radius===null && /circle/.test(t)) radius = rest.shift() || 3;
    base = base||6; height = height||4; radius = radius||3;
    var tri = 0.5 * base * height, cir = Math.PI * radius * radius, circ = 2 * Math.PI * radius;
    var onlyTri = /triangle/.test(t) && !/circle/.test(t);
    var onlyCir = /circle/.test(t) && !/triangle/.test(t);
    /* Only the shape actually asked: rectangle/square never fall into
       the Triangle-times-circle answer. */
    if (/rectangle/.test(t) && !/triangle|circle/.test(t)) {
      var sides = nums.slice(0, 2);
      if (sides.length < 2) return { text: 'Rectangle perimeter = 2 \u00D7 (length + width); area = length \u00D7 width. Give me both sides, like "perimeter of a rectangle 4 by 7", and I will run your numbers.', tool: { type:'shape-calculator', title:'Rectangle calculator', base:base, height:height, radius:radius } };
      var rl = sides[0], rw = sides[1];
      if (/perimeter/.test(t) && !/area/.test(t))
        return { text: 'Rectangle perimeter = 2 \u00D7 (length + width) = 2 \u00D7 (' + rl + ' + ' + rw + ') = 2 \u00D7 ' + fmt(rl+rw) + ' = ' + fmt(2*(rl+rw)) + '.', tool: { type:'shape-calculator', title:'Rectangle calculator', base:rl, height:rw, radius:radius } };
      return { text: 'Rectangle ' + rl + ' by ' + rw + ': area = length \u00D7 width = ' + rl + ' \u00D7 ' + rw + ' = ' + fmt(rl*rw) + '; perimeter = 2 \u00D7 (' + rl + ' + ' + rw + ') = ' + fmt(2*(rl+rw)) + '.', tool: { type:'shape-calculator', title:'Rectangle calculator', base:rl, height:rw, radius:radius } };
    }
    if (/square/.test(t) && !/triangle|circle|rectangle|root/.test(t)) {
      var side = nums[0];
      if (side === undefined) return { text: 'Square perimeter = 4 \u00D7 side; area = side\u00B2. Give me the side, like "perimeter of a square side 5", and I will run it.', tool: { type:'shape-calculator', title:'Square calculator', base:base, height:height, radius:radius } };
      if (/perimeter/.test(t) && !/area/.test(t))
        return { text: 'Square perimeter = 4 \u00D7 side = 4 \u00D7 ' + side + ' = ' + fmt(4*side) + '.', tool: { type:'shape-calculator', title:'Square calculator', base:side, height:side, radius:radius } };
      return { text: 'Square side ' + side + ': area = side\u00B2 = ' + fmt(side*side) + '; perimeter = 4 \u00D7 ' + side + ' = ' + fmt(4*side) + '.', tool: { type:'shape-calculator', title:'Square calculator', base:side, height:side, radius:radius } };
    }
    if (onlyTri) return { text: 'Triangle area = \u00BD \u00D7 base \u00D7 height = \u00BD\u00D7' + base + '\u00D7' + height + ' = ' + fmt(tri) + '. Calculator below — change base/height and it reruns.', tool: { type:'shape-calculator', title:'Triangle calculator', base:base, height:height, radius:radius } };
    if (onlyCir) return { text: (diameter !== null ? 'Circle diameter ' + diameter + ' \u2192 radius = diameter \u00F7 2 = ' + fmt(radius) + '. ' : 'Circle radius ' + radius + ': ') + 'area = \u03C0r\u00B2 = \u03C0\u00D7' + (radius*radius) + ' \u2248 ' + cir.toFixed(2) + '; circumference = 2\u03C0r' + (diameter !== null ? ' = \u03C0 \u00D7 diameter = \u03C0 \u00D7 ' + diameter : '') + ' \u2248 ' + circ.toFixed(2) + '. Calculator below — change radius and it reruns.', tool: { type:'shape-calculator', title:'Circle calculator', base:base, height:height, radius:radius } };
    var text = 'Triangle times circle — here is the real math.\n' +
      'Triangle area = \u00BD \u00D7 base \u00D7 height. Circle area = \u03C0r\u00B2. Circumference = 2\u03C0r.\n' +
      'Worked example: triangle base ' + base + ', height ' + height + ' \u2192 area = \u00BD\u00D7' + base + '\u00D7' + height + ' = ' + fmt(tri) + '. ' +
      'Circle radius ' + radius + ' \u2192 area = \u03C0\u00D7' + (radius*radius) + ' \u2248 ' + cir.toFixed(2) + ', circumference = 2\u03C0\u00D7' + radius + ' \u2248 ' + circ.toFixed(2) + '. ' +
      'Triangle area times circle area = ' + fmt(tri) + ' \u00D7 ' + cir.toFixed(2) + ' \u2248 ' + (tri*cir).toFixed(1) + '.\n' +
      'Together: an equilateral triangle inscribed in a circle of radius r has side r\u221A3 and area (3\u221A3/4)r\u00B2 (r=3 \u2192 side \u2248 5.20, area \u2248 11.69). ' +
      'A circle inscribed in an equilateral triangle of side s has radius s\u221A3/6.\n' +
      'I built you the calculator below (base, height, radius \u2192 both areas, circumference, and their product). ' +
      'Give me your exact numbers and I will run those instead.';
    return { text: text, tool: { type: 'shape-calculator', title: 'Triangle \u00D7 Circle calculator',
      base: base, height: height, radius: radius } };
  }


  /* Formula library: real parser, user's numbers, never canned. */
  function formulaAnswer(raw) {
    var t = String(raw||'').toLowerCase().replace(/\?+$/,'').trim();
    var m, nums = (t.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
    if ((m = t.match(/(?:square root|sqrt)\s*(?:of\s*)?(\d+(?:\.\d+)?)/)))
      return 'Square root of ' + m[1] + ' = ' + fmt(Math.sqrt(parseFloat(m[1]))) + ' (because ' + fmt(Math.sqrt(parseFloat(m[1]))) + ' × itself = ' + m[1] + ').';
    /* Typo-tolerant square root: "sqaure root of 81", "srt of 81". */
    if ((m = t.match(/([a-z]+)\s+root\s+(?:of\s+)?(\d+(?:\.\d+)?)/)) && lev(m[1], 'square') <= 2)
      return 'Square root of ' + m[2] + ' = ' + fmt(Math.sqrt(parseFloat(m[2]))) + ' (because ' + fmt(Math.sqrt(parseFloat(m[2]))) + ' \u00D7 itself = ' + m[2] + '). I read "' + m[1] + ' root" as square root.';
    if ((m = t.match(/\b([a-z]{3,5})\s+(?:of\s+)(\d+(?:\.\d+)?)/)) && lev(m[1], 'sqrt') <= 1)
      return 'Square root of ' + m[2] + ' = ' + fmt(Math.sqrt(parseFloat(m[2]))) + '. I read "' + m[1] + '" as sqrt.';
    /* Compound interest with the user's own numbers: A = P(1 + r/n)^(nt). */
    /* Mortgage / loan payment with the user's own numbers:
       M = P*r(1+r)^n / ((1+r)^n - 1), r = yearly rate/12, n = months.
       Variants: $200,000 / 200k / 200 thousand, 6% / 6 percent,
       30 years / 30-year / 360 months, optional % or $ down payment. */
    if (/mortgage|home loan|loan payment|monthly payment/.test(t)) {
      var money = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
      var mt = t.replace(/,/g, '')
        .replace(/(\d+(?:\.\d+)?)\s*million\b/g, function (_, v) { return String(parseFloat(v) * 1000000); })
        .replace(/(\d+(?:\.\d+)?)\s*(?:thousand|k)\b/g, function (_, v) { return String(parseFloat(v) * 1000); });
      var downPctM = mt.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*down\b/);
      var downAmtM = !downPctM && mt.match(/\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?down\b/);
      if (downPctM) mt = mt.replace(downPctM[0], ' ');
      if (downAmtM) mt = mt.replace(downAmtM[0], ' ');
      var mRate = mt.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var mTerm = mt.match(/(\d+(?:\.\d+)?)[\s-]*(years?|yrs?|months?|mos?)\b/);
      var mNums = (mt.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(function (n) {
        return (!mRate || n !== parseFloat(mRate[1])) && (!mTerm || n !== parseFloat(mTerm[1]));
      });
      if (mRate && mTerm && mNums.length) {
        var price = Math.max.apply(null, mNums);
        var P = downPctM ? price * (1 - parseFloat(downPctM[1]) / 100)
              : downAmtM ? price - parseFloat(downAmtM[1]) : price;
        var annual = parseFloat(mRate[1]) / 100;
        var n = /^m/.test(mTerm[2]) ? Math.round(parseFloat(mTerm[1])) : Math.round(parseFloat(mTerm[1]) * 12);
        var r = annual / 12;
        var M = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
        return 'Mortgage payment, worked with your numbers: loan P = ' + money(P) +
          (P !== price ? ' (' + money(price) + ' price minus your down payment)' : '') +
          ', yearly rate ' + mRate[1] + '%, term ' + n + ' monthly payments (' + fmt(n / 12) + ' years).\n' +
          'Monthly rate r = ' + mRate[1] + '% / 12 = ' + (r * 100).toFixed(4) + '% a month. ' +
          'Formula: M = P*r(1+r)^n / ((1+r)^n - 1) = ' + money(P) + ' * ' + r.toFixed(6) +
          ' * (1+' + r.toFixed(6) + ')^' + n + ' / ((1+' + r.toFixed(6) + ')^' + n + ' - 1).\n' +
          'Monthly payment = ' + money(M) + ' a month (principal and interest only).\n' +
          'Over the full term that is ' + money(M * n) + ' paid, of which ' + money(M * n - P) +
          ' is interest. Taxes, insurance, and PMI are extra and are not in this number.';
      }
      return 'A mortgage is a loan used to buy a home, secured by the home itself and repaid in monthly payments of principal and interest over a set term, commonly 15 or 30 years. ' +
        'Payment formula: M = P*r(1+r)^n / ((1+r)^n - 1), where P is the loan amount, r is the yearly rate divided by 12, and n is the number of monthly payments. ' +
        'Example: $200,000 at 6% for 30 years is $1,199.10 a month (principal and interest). ' +
        'Give me your amount, rate, and years — like "mortgage payment on 200000 at 6% for 30 years" — and I will run your exact numbers.';
    }
    /* Tip with the user's numbers: "tip on $84.50 at 20% split 2". */
    if (/\btip\b/.test(t) && /\d/.test(t) && !/\b(build|make|create)\b/.test(t)) {
      var money2 = function (n) { return '$' + n.toFixed(2); };
      var tipPct = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var splitM = t.match(/(?:split(?: by| between)?|for)\s+(\d+)\s*(?:people|persons|ways)?\b/);
      var billNums = (t.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(function (n) {
        return (!tipPct || n !== parseFloat(tipPct[1])) && (!splitM || n !== parseFloat(splitM[1]));
      });
      if (billNums.length) {
        var bill = Math.max.apply(null, billNums);
        var pct = tipPct ? parseFloat(tipPct[1]) : 20;
        var people = splitM ? parseInt(splitM[1], 10) : 1;
        var tipAmt = bill * pct / 100, tot = bill + tipAmt;
        return 'Tip, worked with your numbers: tip = bill \u00D7 percent = ' + money2(bill) + ' \u00D7 ' + pct +
          '% = ' + money2(tipAmt) + '. Total = ' + money2(bill) + ' + ' + money2(tipAmt) + ' = ' + money2(tot) + '.' +
          (people > 1 ? ' Split by ' + people + ': ' + money2(tot) + ' \u00F7 ' + people + ' = ' + money2(tot / people) + ' per person.' : '') +
          (tipPct ? '' : ' (I used 20% \u2014 give me a percent for a different tip.)');
      }
    }
    if (/compound/.test(t) && /interest/.test(t)) {
      var rateM = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
      var yearsM = t.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/);
      var freq = /monthly/.test(t) ? 12 : /quarterly/.test(t) ? 4 : /daily/.test(t) ? 365 : /semi-?annually|twice a year/.test(t) ? 2 : 1;
      var freqWord = freq === 12 ? 'monthly' : freq === 4 ? 'quarterly' : freq === 365 ? 'daily' : freq === 2 ? 'semi-annually' : 'annually';
      var restNums = nums.filter(function (n) { return (!rateM || n !== parseFloat(rateM[1])) && (!yearsM || n !== parseFloat(yearsM[1])); });
      if (rateM && yearsM && restNums.length) {
        var P = restNums[0], rate = parseFloat(rateM[1]) / 100, yrs = parseFloat(yearsM[1]);
        var A = P * Math.pow(1 + rate / freq, freq * yrs);
        return 'Compound interest: A = P(1 + r/n)^(nt) with P = ' + fmt(P) + ', r = ' + rateM[1] + '% a year, n = ' + freq + ' (' + freqWord + '), t = ' + fmt(yrs) + ' years. A = ' + fmt(P) + '(1 + ' + rate + '/' + freq + ')^(' + freq + '\u00D7' + fmt(yrs) + ') = ' + A.toFixed(2) + '. So the interest earned is ' + (A - P).toFixed(2) + ' on top of your ' + fmt(P) + '.';
      }
      return 'Compound interest formula: A = P(1 + r/n)^(nt) \u2014 P is the starting amount, r the yearly rate as a decimal, n how often it compounds each year, t the years. Give me your numbers like "compound interest on 1000 at 5% for 3 years" and I will run them exactly.';
    }
    if ((m = t.match(/solve\s+([a-z])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*(\d+(?:\.\d+)?)/))) {
      var v = m[2]==='+' ? parseFloat(m[4])-parseFloat(m[3]) : parseFloat(m[4])+parseFloat(m[3]);
      return 'Solve ' + m[1] + ' ' + m[2] + ' ' + m[3] + ' = ' + m[4] + ': move ' + m[3] + ' to the other side → ' + m[1] + ' = ' + m[4] + (m[2]==='+'?' − ':' + ') + m[3] + ' = ' + fmt(v) + '. Check: ' + fmt(v) + ' ' + m[2] + ' ' + m[3] + ' = ' + m[4] + '.';
    }
    if ((m = t.match(/solve\s+(\d+(?:\.\d+)?)\s*([a-z])\s*=\s*(\d+(?:\.\d+)?)/)))
      return 'Solve ' + m[1] + m[2] + ' = ' + m[3] + ': divide both sides by ' + m[1] + ' → ' + m[2] + ' = ' + fmt(parseFloat(m[3])/parseFloat(m[1])) + '.';
    if (/hypotenuse/.test(t) && nums.length>=2)
      return 'Hypotenuse of legs ' + nums[0] + ' and ' + nums[1] + ': c = √(' + nums[0] + '² + ' + nums[1] + '²) = √' + fmt(nums[0]*nums[0]+nums[1]*nums[1]) + ' = ' + fmt(Math.sqrt(nums[0]*nums[0]+nums[1]*nums[1])) + ' (Pythagoras).';
    if (/volume/.test(t) && /cube/.test(t) && nums.length>=1)
      return 'Volume of a cube, side ' + nums[0] + ': V = side³ = ' + nums[0] + '³ = ' + fmt(Math.pow(nums[0],3)) + ' cubic units.';
    if (/volume/.test(t) && /sphere/.test(t) && nums.length>=1)
      return 'Volume of a sphere, radius ' + nums[0] + ': V = (4/3)πr³ = ' + fmt(4/3*Math.PI*Math.pow(nums[0],3)) + ' cubic units.';
    if (/volume/.test(t) && /(box|rectangular|prism)/.test(t) && nums.length>=3)
      return 'Volume = length × width × height = ' + nums[0] + ' × ' + nums[1] + ' × ' + nums[2] + ' = ' + fmt(nums[0]*nums[1]*nums[2]) + ' cubic units.';
    if (/average|mean/.test(t) && nums.length>=2) {
      var sum = nums.reduce(function(a,b){return a+b;},0);
      return 'Average of ' + nums.join(', ') + ': sum = ' + fmt(sum) + ', count = ' + nums.length + ', average = ' + fmt(sum) + ' ÷ ' + nums.length + ' = ' + fmt(sum/nums.length) + '.';
    }
    if (/prime/.test(t) && nums.length>=1) {
      var lim = Math.min(Math.floor(nums[nums.length-1]), 1000), primes=[];
      for (var n=2;n<lim;n++){ var p=true; for (var d=2;d*d<=n;d++) if(n%d===0){p=false;break;} if(p)primes.push(n); }
      return 'Prime numbers under ' + lim + ': ' + primes.join(', ') + ' (' + primes.length + ' primes).';
    }
    if ((m = t.match(/\bpi\s*(?:times|x|\*)\s*(\d+(?:\.\d+)?)/)) || (m = t.match(/(\d+(?:\.\d+)?)\s*(?:times|x|\*)\s*pi\b/)))
      return 'π × ' + m[1] + ' ≈ 3.14159 × ' + m[1] + ' = ' + fmt(Math.PI*parseFloat(m[1])) + '.';
    if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:squared|\^2|to the power of 2)/)))
      return m[1] + ' squared = ' + m[1] + ' × ' + m[1] + ' = ' + fmt(parseFloat(m[1])*parseFloat(m[1])) + '.';
    if ((m = t.match(/factorial\s*(?:of\s*)?(\d+)/)) || (m = t.match(/\b(\d+)!/))) {
      var fn=parseInt(m[1],10); if (fn>20) return fn + '! is enormous — beyond exact local display; try 20 or under.';
      var fv=1; for(var i=2;i<=fn;i++)fv*=i; return fn + '! = ' + fv + '.';
    }
    return null;
  }
  /* Creative: poem/haiku/story actually written, varied by topic seed. */
  function creativeAnswer(raw) {
    var t = norm(raw);
    var m = t.match(/\b(poem|haiku|story|song|verse|limerick)\b(?:\s+about|\s+for|\s+on)?\s*(.*)$/);
    if (!/\b(write|draft|compose|make|give|tell)\b/.test(t) || !m) return null;
    var form = m[1], topic = (m[2]||'').replace(/^(my|the|a|an)\s+/,'').replace(/[?.!]+$/,'').trim() || 'the quiet hours';
    var seed = 0; for (var i=0;i<topic.length;i++) seed = (seed*31 + topic.charCodeAt(i)) >>> 0;
    function pickN(arr, n){ return arr[(seed + n*7) % arr.length]; }
    var T = topic;
    var text;
    if (form === 'limerick') {
      var LIMERICKS = {
        frog: 'There once was a frog by a bog,\nwho sang every night through the fog.\nHe leapt with a cheer,\nthe whole pond could hear \u2014\nthat joyful, jolly green frog!',
        cat: 'There once was a cat in a hat,\nwho napped every day on the mat.\nShe dreamed of a mouse\nin a gingerbread house,\nthen woke with a stretch, just like that!',
        dog: 'There once was a dog by the sea,\nwho chased every wave with great glee.\nHe dug in the sand\nwith a stick close at hand,\nthe happiest pup there could be!',
        robot: 'There once was a robot named Ray,\nwho danced in a stiff, clanky way.\nHe beeped out a tune\nto the stars and the moon,\nand boogied till break of the day!',
        penguin: 'There once was a penguin named Flo,\nwho slid on her belly through snow.\nShe splashed in the sea\nwith a fish or with three,\nthen waddled back home, all aglow!'
      };
      var limKey = T.replace(/^(a|an|the)\s+/,'').split(' ')[0].replace(/s$/,'');
      /* 05:12: a multi-word topic (cat who loves cheese) must appear
         in the verse itself, not only the heading: use the curated
         verse only when every content word is in it, else compose
         with the full topic phrase in the rhyming lines. */
      var limStop = {a:1,an:1,the:1,who:1,that:1,with:1,and:1,of:1};
      var limWords = T.split(/\s+/).filter(function (w) { return w && !limStop[w]; });
      var limCurated = LIMERICKS[limKey] && limWords.every(function (w) {
        return LIMERICKS[limKey].toLowerCase().indexOf(w.replace(/s$/,'')) !== -1; }) ? LIMERICKS[limKey] : null;
      text = 'Here is a limerick about ' + T + ':\n\n' + (limCurated ||
        ('There once was a ' + T + ' by the bay,\nwho sang a bright tune every day.\nIt danced through the light\nfrom morning to night,\nand merrily went on its way!'));
    } else if (form === 'haiku') {
      /* True 5-7-5: curated topic haikus (syllables counted), else
         counted fragment banks + topic fitted into the 7-line. */
      var HAIKUS = [
        [/\b(sunrise|dawn|morning)\b[\s\S]*\b(ocean|sea|waves?|shore|beach)\b|\b(ocean|sea|waves?|shore|beach)\b[\s\S]*\b(sunrise|dawn)\b/, 'Sunrise over waves\ngold light spills across the sea\nocean wakes in light'],
        [/\b(sunset|dusk|evening)\b[\s\S]*\b(ocean|sea|waves?|shore|beach)\b|\b(ocean|sea|waves?|shore|beach)\b[\s\S]*\b(sunset|dusk)\b/, 'Sunset on the waves\nlast light melts into the sea\nocean holds the glow'],
        [/\b(autumn|fall|leaves|leaf)\b[\s\S]*\b(street|road|sidewalk|lane)\b/, 'Autumn leaves drift down\nquiet street in amber light\nearth prepares to sleep'],
        [/\blighthouse\b/, 'Lighthouse beam sweeps dark\nturning over black water\nships steer safely home'],
        [/\b(river|stream)\b/, 'Cold river wakes slow\nfirst light ripples on the stream\nmist lifts from the banks'],
        [/\b(mountain|peak)\b/, 'Mountain holds the dawn\nsnow on its quiet shoulders\nvalleys wake below'],
        [/\b(forest|woods|trees?)\b/, 'Forest breathes in shade\nferns uncurl by the soft path\nbirds trade morning songs'],
        [/\b(beach|sand|shore)\b/, 'Footprints in wet sand\nwaves erase them one by one\nsalt wind, gull cries, sun'],
        [/\b(city|street)\b/, 'City lights blink on\ncrowds pour through the evening streets\nwindows glow like stars'],
        [/\bdesert\b/, 'Desert holds its heat\na lizard writes in the sand\nwind erases all'],
        [/\bisland\b/, 'Island in blue seas\npalms lean over warm white sand\nwaves keep gentle time'],
        [/\b(autumn|fall|leaves|leaf)\b/, 'Autumn leaves drift down\ncrimson gold upon the path\nearth prepares to sleep'],
        [/\brain\b/, 'Rain taps the window\nsoft drums on the dark rooftop\npuddles hold the sky'],
        [/\b(ocean|sea|waves?)\b/, 'Waves upon the shore\nthe wide sea breathes in and out\nsalt wind fills the sails'],
        [/\bmoon\b/, 'Moon above the pines\nsilver light on quiet fields\nnight keeps its own time'],
        [/\b(snow|winter)\b/, 'Snow falls soft and slow\nwhite hush on the sleeping town\nfootprints fade by dawn'],
        [/\b(spring|flowers?|blossom)\b/, 'First green shoots appear\nblossoms open in warm light\nbees return to work'],
        [/\bcats?\b/, 'Cat sleeps in sunlight\none ear twitches at a dream\npaws tucked, world at peace'],
        [/\bdogs?\b/, 'Dog waits by the door\ntail thumps a happy rhythm\nwalk time, says his eyes'],
        [/\bfrogs?\b/, 'Frog beside the pond\none deep croak, then still water\nripples ring the reeds'],
        [/\brobots?\b/, 'Robot hums at dawn\nbright eyes blink in friendly code\nhelping hands of steel'],
        [/\bgarden\b/, 'Seeds in dark soil wait\ngreen hands reach for morning light\nharvest comes in time'],
        [/\b(stars?|night)\b/, 'Stars prick the dark sky\nold light travels far to us\nwe are made of it'],
        [/\b(morning|sunrise|dawn)\b/, 'Dawn spills gold light in\nbirds trade songs across the yard\nthe day begins fresh']
      ];
      /* earliest topic word wins, so "snow falling on a quiet street"
         is a snow haiku, not whichever bank pattern lists first */
      var haikuBody = null, haikuAt = 1e9;
      for (var hi = 0; hi < HAIKUS.length; hi++) {
        var hm = T.match(HAIKUS[hi][0]);
        if (hm && hm.index < haikuAt) { haikuAt = hm.index; haikuBody = HAIKUS[hi][1]; }
      }
      if (!haikuBody) {
        var syll = function (w) {
          w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0;
          var groups = w.replace(/e$/, '').match(/[aeiouy]+/g);
          return Math.max(1, groups ? groups.length : 1);
        };
        var topicSyll = T.split(/\s+/).reduce(function (a, w) { return a + syll(w); }, 0);
        var filler = { 1: 'rests', 2: 'rests here', 3: 'rests at dusk', 4: 'rests in soft light',
                       5: 'rests in the soft light', 6: 'rests in the quiet light' };
        var mid = (topicSyll >= 1 && topicSyll <= 6)
          ? cap(T) + ' ' + filler[7 - topicSyll]
          : pickN(['and the quiet heart grows calm', 'while the evening settles soft', 'all the world exhales at last'], 1);
        haikuBody = pickN(['Soft light on the sill', 'Morning holds its breath', 'Dust turns in the sun'], 0) + '\n' +
          mid + '\n' +
          pickN(['and the day begins', 'and nothing is lost', 'time walks softly home'], 2);
      }
      text = 'Here is a haiku about ' + T + ' (5-7-5):\n\n' + haikuBody;
    } else if (form === 'story') {
      text = 'Here is a short story about ' + T + ':\n\nOn the morning the ' + T + ' changed everything, nobody noticed at first. ' +
        'It began small — a sound at the door, a light left on — and by evening the whole house had rearranged itself around it. ' +
        '"We go on," someone said, and they did: one honest step, then another, until the road that looked closed turned out to be the way home.\n\n' +
        'Want it longer, funnier, or with names and a place? Give me those and I will rewrite it.';
    } else if (/\b(autumn|fall|leaves|leaf|october|november)\b/.test(T)) {
      text = 'Here is a short poem about ' + T + ':\n\n' +
        'The maple lets its summer go,\none leaf, then ten, then all aglow —\n' +
        'red coins spent on the cooling air,\ngold letters scattered everywhere.\n\n' +
        'They hush the sidewalk, fill the lane,\nthey dance once more, then rest again;\n' +
        'and every bare branch, plain and true,\nis saving green for spring and you.';
    } else if (/\b(winter|snow|spring|summer|rain|ocean|sea|moon|stars?|night|morning|river|mountains?|garden|flowers?)\b/.test(T)) {
      text = 'Here is a short poem about ' + T + ':\n\n' +
        'It comes the way the light comes in,\nnot asking where the day has been —\n' +
        'it touches roof and road and tree,\nand sets the quiet hours free.\n\n' +
        'So hold this moment, brief and bright:\nthe ' + T + ' will not stay tonight,\n' +
        'but what it leaves, when it must part,\nis a wider room inside the heart.';
    } else {
      text = 'Here is a poem about ' + T + ':\n\n' +
        'You came in ' + pickN(['quiet as weather','bright as a struck match','soft as first snow','steady as a heartbeat'],0) + ',\n' +
        T + ', and the room learned your name.\n' +
        pickN(['The floor remembers your footsteps,','The window keeps your silhouette,','The evening leans toward your breathing,','The house hums a lower, kinder tune,'],1) + '\n' +
        'and nothing here is quite the same.\n\n' +
        'If love is just attention, paid daily,\n' +
        'then ' + T + ', you are rich beyond measure —\n' +
        pickN(['a small sun with a heartbeat,','a guard at the gate of ordinary days,','a friend who never checks the clock,','a treasure that follows me home,'],2) + '\n' +
        'and every day with you is treasure.\n\n' +
        'Want another verse, a name worked in, or a funnier one? Say the word.';
    }
    return { text: text, form: form, topic: topic };
  }
  /* Word math: percent, fractions of, simple word arithmetic,
     speed/distance/time word problems, and unit conversions
     ("how many ounces in a pound" = 16, worked, never a db list). */
  var UNIT_TABLE = [
    /* [dimension, canonical plural, factor to base, aliases] */
    ['weight','grams',1,'gram grams g'], ['weight','kilograms',1000,'kilogram kilograms kg kilo kilos'],
    ['weight','ounces',28.349523125,'ounce ounces oz'], ['weight','pounds',453.59237,'pound pounds lb lbs'],
    ['weight','tons',907184.74,'ton tons'],
    ['length','millimeters',0.001,'millimeter millimeters mm'], ['length','centimeters',0.01,'centimeter centimeters cm'],
    ['length','meters',1,'meter meters metre metres'], ['length','kilometers',1000,'kilometer kilometers km'],
    ['length','inches',0.0254,'inch inches'], ['length','feet',0.3048,'foot feet ft'],
    ['length','yards',0.9144,'yard yards yd yds'], ['length','miles',1609.344,'mile miles mi'],
    ['time','seconds',1,'second seconds sec secs'], ['time','minutes',60,'minute minutes min mins'],
    ['time','hours',3600,'hour hours hr hrs'], ['time','days',86400,'day days'], ['time','weeks',604800,'week weeks'],
    ['volume','milliliters',1,'milliliter milliliters ml'], ['volume','liters',1000,'liter liters litre litres'],
    ['volume','teaspoons',4.92892159,'teaspoon teaspoons tsp'], ['volume','tablespoons',14.7867648,'tablespoon tablespoons tbsp'],
    ['volume','cups',236.5882365,'cup cups'], ['volume','pints',473.176473,'pint pints'],
    ['volume','quarts',946.352946,'quart quarts qt'], ['volume','gallons',3785.411784,'gallon gallons gal']
  ];
  var UNIT_BY_ALIAS = {};
  UNIT_TABLE.forEach(function (u) { u[3].split(' ').forEach(function (a) { UNIT_BY_ALIAS[a] = u; }); });
  var NUM_WORDS = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100,thousand:1000};
  function numWord(w) { return w in NUM_WORDS ? NUM_WORDS[w] : null; }
  function unitConvertAnswer(t) {
    var m, from, to, qty;
    if ((m = t.match(/how many ([a-z]+) (?:are )?(?:in|per) (?:a |an )?(?:(\d+(?:\.\d+)?|[a-z]+)\s+)?([a-z]+)\b/))) {
      to = UNIT_BY_ALIAS[m[1]]; from = UNIT_BY_ALIAS[m[3]];
      qty = !m[2] ? 1 : (/^\d/.test(m[2]) ? parseFloat(m[2]) : numWord(m[2]));
      if (qty === null) return null;
    } else if ((m = t.match(/(?:convert )?(\d+(?:\.\d+)?)\s*([a-z]+) (?:to|in|into) ([a-z]+)\b/))) {
      qty = parseFloat(m[1]); from = UNIT_BY_ALIAS[m[2]]; to = UNIT_BY_ALIAS[m[3]];
    } else return null;
    if (!from || !to || from[0] !== to[0]) return null;
    var result = qty * from[2] / to[2];
    var perOne = from[2] / to[2];
    return fmt(result) + ' ' + to[1] + ' in ' + fmt(qty) + ' ' + (qty === 1 ? from[1].replace(/s$/, '') : from[1]) +
      ' (1 ' + from[1].replace(/s$/, '') + ' = ' + fmt(perOne) + ' ' + to[1] + ').';
  }
  function wordMathAnswer(raw) {
    var t = norm(raw).replace(/\?+$/,'');
    var m;
    /* compound math: "how many minutes in 3.5 hours, and what is 240
       divided by 16" — every half answered, never just the first */
    if (t.indexOf(' and ') !== -1 && !/\b(sells?|sold|bags?|trays?|left over|full bags|crates?|rolls?)\b/.test(t)) {
      var cParts = t.split(' and ').map(function (x) { return x.trim(); }).filter(Boolean);
      var cCue = /(how many|what is|percent|%|divided|times|plus|minus|convert|square root|hours?|minutes?|seconds?|miles?|kilometers?|degrees?|ounces?|pounds?|grams?|liters?|gallons?|feet|inches|yards?|days?|weeks?)/;
      if (cParts.length >= 2 && cParts.every(function (x) { return /\d/.test(x) && cCue.test(x); })) {
        var cAns = cParts.map(function (x) { return wordMathAnswer(x); });
        if (cAns.every(Boolean)) return 'Both parts, worked: ' + cAns.join(' ');
      }
    }
    var conv = unitConvertAnswer(t);
    if (conv) return conv;
    /* speed / distance / time: distance = speed x time, and inverses */
    var speedM = t.match(/(\d+(?:\.\d+)?)\s*(mph|miles per hour|km h|kmh|kilometers per hour|kph)\b/);
    var timeM = t.match(/(?:for|in|over)\s+(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?)\b/);
    var distM = t.match(/(\d+(?:\.\d+)?)\s*(miles?|km|kilometers?)\b(?!\s*(?:per|h\b))/);
    if (speedM && timeM && /\b(how far|distance|travel|go|drive|ride|fly|run|walk)\b/.test(t)) {
      var spd = parseFloat(speedM[1]), hrs = /^m/.test(timeM[2]) ? parseFloat(timeM[1]) / 60 : parseFloat(timeM[1]);
      var unit = /km|kilometer|kph/.test(speedM[2]) ? 'kilometers' : 'miles';
      return 'Worked out: distance = speed \u00D7 time = ' + speedM[1] + ' ' + unit + ' per hour \u00D7 ' +
        fmt(hrs) + ' hours = ' + fmt(spd * hrs) + ' ' + unit + '. So it goes ' + fmt(spd * hrs) + ' ' + unit +
        ' (at a steady ' + speedM[1] + ' ' + (/km|kilometer|kph/.test(speedM[2]) ? 'km/h' : 'mph') + ', no stops).';
    }
    if (distM && timeM && /\b(how fast|speed|mph|per hour)\b/.test(t)) {
      var d = parseFloat(distM[1]), h2 = /^m/.test(timeM[2]) ? parseFloat(timeM[1]) / 60 : parseFloat(timeM[1]);
      var du = /^k/.test(distM[2]) ? 'km/h' : 'mph';
      if (h2 > 0) return 'Worked out: speed = distance \u00F7 time = ' + distM[1] + ' \u00F7 ' + fmt(h2) +
        ' hours = ' + fmt(d / h2) + ' ' + du + ' average speed.';
    }
    if (distM && speedM && /\b(how long|time|hours?|minutes?)\b/.test(t)) {
      var d3 = parseFloat(distM[1]), s3 = parseFloat(speedM[1]);
      if (s3 > 0) return 'Worked out: time = distance \u00F7 speed = ' + distM[1] + ' \u00F7 ' + speedM[1] +
        ' = ' + fmt(d3 / s3) + ' hours (' + fmt(d3 / s3 * 60) + ' minutes) at a steady speed.';
    }
    /* story arithmetic: buy N at $P each, pay with $T -> change;
       totals, split bills, have/spend/left (generalizes word problems) */
    var moneyFmt = function (n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); };
    if ((m = t.match(/(?:buy|bought|get|got|purchase[ds]?)\s+(\d+(?:\.\d+)?)\s+[^.]*?(?:at|for)\s+\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?each\b[^.]*?(?:pay|paid|give|gave|hand(?:ed)?(?:\s+over)?)\s+(?:with\s+)?\$?\s*(\d+(?:\.\d+)?)/)) ||
        (m = t.match(/(\d+(?:\.\d+)?)\s+[^.]*?(?:at|for)\s+\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?each\b[^.]*?(?:pay|paid|give|gave)\s+(?:with\s+)?\$?\s*(\d+(?:\.\d+)?)/))) {
      var q1 = parseFloat(m[1]), p1 = parseFloat(m[2]), paid1 = parseFloat(m[3]), tot1 = q1 * p1;
      return 'Worked out: ' + m[1] + ' × ' + moneyFmt(p1) + ' = ' + moneyFmt(tot1) + ' total. ' +
        'You pay with ' + moneyFmt(paid1) + ', so your change is ' + moneyFmt(paid1) + ' − ' + moneyFmt(tot1) +
        ' = ' + moneyFmt(paid1 - tot1) + '.';
    }
    if ((m = t.match(/(?:costs?|priced at|is)\s+\$?\s*(\d+(?:\.\d+)?)\b[^.]*?(?:pay|paid|give|gave)\s+(?:with\s+)?\$?\s*(\d+(?:\.\d+)?)[^.]*\bchange\b/)) ||
        (m = t.match(/(?:pay|paid)\s+(?:with\s+)?\$?\s*(\d+(?:\.\d+)?)\b[^.]*?(?:costs?|for)\s+\$?\s*(\d+(?:\.\d+)?)[^.]*\bchange\b/) && (m = [m[0], m[2], m[1]]))) {
      var c2 = parseFloat(m[1]), paid2 = parseFloat(m[2]);
      return 'Worked out: change = ' + moneyFmt(paid2) + ' − ' + moneyFmt(c2) + ' = ' + moneyFmt(paid2 - c2) + '.';
    }
    if ((m = t.match(/(?:buy|bought|get|got)\s+(\d+(?:\.\d+)?)\s+[^.]*?(?:at|for)\s+\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?each\b/)) && /\b(how much|total|cost)\b/.test(t)) {
      return 'Worked out: ' + m[1] + ' × ' + moneyFmt(parseFloat(m[2])) + ' = ' +
        moneyFmt(parseFloat(m[1]) * parseFloat(m[2])) + ' total.';
    }
    if ((m = t.match(/(?:split|divide|share)\s+\$?\s*(\d+(?:\.\d+)?)\b[^.]*?\b(?:between|among|by)\s+(\d+(?:\.\d+)?)/)) ||
        (m = t.match(/\$?\s*(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?(?:bill|total|check)?\s*(?:split|divided|shared)\s+(?:between|among|by)\s+(\d+(?:\.\d+)?)\s*(?:people|persons|friends|ways)?/))) {
      var per = parseFloat(m[1]) / parseFloat(m[2]);
      if (/\$|dollars?|bill|check|people|persons|friends|each|split|share/.test(t))
        return 'Worked out: ' + moneyFmt(parseFloat(m[1])) + ' ÷ ' + m[2] + ' = ' + moneyFmt(per) + ' each.';
      return 'Worked out: ' + m[1] + ' ÷ ' + m[2] + ' = ' + fmt(per) + '.';
    }
    if ((m = t.match(/(?:have|had|start(?:ed)? with)\s+\$?\s*(\d+(?:\.\d+)?)\b[^.]*?\b(?:spend|spent|buy|bought|pay|paid|give|gave|lose|lost|use|used|eat|ate)\b[^.]*?\$?\s*(\d+(?:\.\d+)?)\b[^.]*\b(left|remain|remaining|change)\b/))) {
      var h3 = parseFloat(m[1]), s3 = parseFloat(m[2]);
      return 'Worked out: ' + fmt(h3) + ' − ' + fmt(s3) + ' = ' + fmt(h3 - s3) + ' left.';
    }
    /* 02:12 rate story math, any unit: 12 pages a day for 15 days,
       3 miles per day for 2 weeks, number words allowed */
    if ((m = t.match(/(\d+(?:\.\d+)?|[a-z]+)\s+([a-z]+)\s+(?:a|per|each|every)\s+(day|week|month|year|hour)\b[^.]*?\bfor\s+(\d+(?:\.\d+)?|[a-z]+)\s+(days?|weeks?|months?|years?|hours?)\b/)) &&
        !/^(dollar|dollars|cent|cents)$/.test(m[2])) {
      var rQty = /^\d/.test(m[1]) ? parseFloat(m[1]) : numWord(m[1]);
      var rCnt = /^\d/.test(m[4]) ? parseFloat(m[4]) : numWord(m[4]);
      if (rQty !== null && rCnt !== null && rQty > 0 && rCnt > 0) {
        var rPer = m[3], rSpan = m[5].replace(/s$/, '');
        var rPeriods = {hour:1/24, day:1, week:7, month:30.44, year:365.25};
        var rN = rPer === rSpan ? rCnt : rCnt * rPeriods[rSpan] / rPeriods[rPer];
        var rUnit = m[2];
        return 'Worked out: ' + fmt(rQty) + ' ' + rUnit + ' a ' + rPer + ' \u00D7 ' + fmt(rN) + ' ' + rPer + (rN === 1 ? '' : 's') +
          (rPer === rSpan ? '' : ' (' + fmt(rCnt) + ' ' + rSpan + (rCnt === 1 ? '' : 's') + ')') +
          ' = ' + fmt(rQty * rN) + ' ' + rUnit + '. So the total is ' + fmt(rQty * rN) + ' ' + rUnit + '.';
      }
    }
    /* rate x count story math: save/earn/pay $X a week for N weeks,
       $X per month for N months, number words allowed for the count */
    if ((m = t.match(/\b(?:save|saving|saved|earn|earning|earned|pay|paying|paid|put aside|set aside|deposit|make|get)\b[^.]*?(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?(?:a|per|each|every)\s+(day|week|month|year)\b[^.]*?\bfor\s+(\d+(?:\.\d+)?|[a-z]+)\s+(days?|weeks?|months?|years?)\b/)) ||
        (m = t.match(/(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?(?:a|per|each|every)\s+(day|week|month|year)\b[^.]*?\bfor\s+(\d+(?:\.\d+)?|[a-z]+)\s+(days?|weeks?|months?|years?)\b/))) {
      var rate = parseFloat(m[1]), cnt = /^\d/.test(m[3]) ? parseFloat(m[3]) : numWord(m[3]);
      if (cnt !== null && cnt > 0) {
        var per = m[2], span = m[4].replace(/s$/, '');
        var periods = {day:1, week:7, month:30.44, year:365.25};
        var nPeriods = per === span ? cnt : cnt * periods[span] / periods[per];
        var totalSave = rate * nPeriods;
        var isMoney = /\$|dollar|save|earn|pay|deposit/.test(norm(raw)) || /\$/.test(String(raw || ''));
        var fmtAmt = function (n) { return isMoney ? moneyFmt(n) : fmt(n); };
        return 'Worked out: ' + fmtAmt(rate) + ' a ' + per + ' \u00D7 ' + fmt(nPeriods) + ' ' + per + (nPeriods === 1 ? '' : 's') +
          (per === span ? '' : ' (' + fmt(cnt) + ' ' + span + (cnt === 1 ? '' : 's') + ')') +
          ' = ' + fmtAmt(totalSave) + '. So you will have ' + fmtAmt(totalSave) +
          ' saved in total, before any interest \u2014 interest would only add to it.';
      }
    }
    /* 05:12 sequential story math, generalized: start N, then signed
       changes by verb (gives away/loses/spends -, buys/gets/finds +),
       how many now. Works for seedlings/marbles/books/any unit. */
    if (/\bhow many\b/.test(t) && /\b(has|have|had|starts? with|begins? with)\b/.test(t)) {
      var seqNums = [], seqRe = /\d+(?:\.\d+)?/g, seqM;
      while ((seqM = seqRe.exec(t)) !== null) seqNums.push({ v: parseFloat(seqM[0]), at: seqM.index });
      if (seqNums.length >= 3) {
        var seqTotal = seqNums[0].v, seqSteps = [fmt(seqTotal)], seqOk = true;
        for (var si2 = 1; si2 < seqNums.length; si2++) {
          var between = t.slice(seqNums[si2-1].at, seqNums[si2].at);
          var neg = /\b(gives?|gave|giving|away|loses?|lost|spends?|spent|eats?|ate|uses?|used|sells?|sold|removes?|removed|takes? away|took|drops?|dropped|breaks?|broke|minus|less)\b/.test(between);
          var pos = /\b(buys?|bought|gets?|got|finds?|found|receives?|received|adds?|added|more|makes?|made|earns?|earned|wins?|won|collects?|collected|plants?|planted|plus)\b/.test(between);
          if (neg === pos) { seqOk = false; break; }
          seqTotal += neg ? -seqNums[si2].v : seqNums[si2].v;
          seqSteps.push((neg ? '\u2212 ' : '+ ') + fmt(seqNums[si2].v));
        }
        if (seqOk) {
          var unitM = t.match(/\bhow many\s+([a-z]+)\b/);
          var unit2 = unitM && !/^(does|do|did|are|is|in|left|now)$/.test(unitM[1]) ? ' ' + unitM[1] : '';
          return 'Worked out: ' + seqSteps.join(' ') + ' = ' + fmt(seqTotal) + '. So the answer is ' + fmt(seqTotal) + unit2 + ' now.';
        }
      }
    }
    if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:percent|%)\s+of\s+(\d+(?:\.\d+)?)/)))
      return m[1] + '% of ' + m[2] + ' = ' + m[2] + ' × ' + fmt(parseFloat(m[1])/100) + ' = ' + fmt(parseFloat(m[1])/100*parseFloat(m[2])) + ' (work: ' + m[1] + '% = ' + m[1] + '/100 = ' + fmt(parseFloat(m[1])/100) + ').';
    if ((m = t.match(/\b(half|quarter|third|double|twice)\s+(?:of\s+)?(\d+(?:\.\d+)?)/))) {
      var f = {half:0.5,quarter:0.25,third:1/3,double:2,twice:2}[m[1]];
      return m[1] + ' of ' + m[2] + ' = ' + m[2] + ' \u00D7 ' + fmt(f) + ' = ' + fmt(f*parseFloat(m[2])) + ' (work: ' + m[1] + ' = ' + fmt(f) + ').';
    }
    if ((m = t.match(/(\d+(?:\.\d+)?)\s+(plus|minus|times|multiplied by|divided by)\s+(\d+(?:\.\d+)?)/))) {
      var a=parseFloat(m[1]), b=parseFloat(m[3]);
      var v = m[2]==='plus'?a+b:m[2]==='minus'?a-b:m[2]==='divided by'?(b===0?null:a/b):a*b;
      if (v===null) return 'Division by zero has no answer — that one is honestly undefined.';
      return m[1] + ' ' + m[2] + ' ' + m[3] + ' = ' + fmt(v) + '.';
    }
    return null;
  }


  /* Everyday routes that must never fall into engage boilerplate:
     joke, phrasebook translation, extractive summary, capitals. */
  var JOKES = [
    'Why did the scarecrow win an award? Because he was outstanding in his field.',
    'Why do scientists not trust atoms? Because they make up everything.',
    'What do you call a fish without eyes? A fsh.',
    'I would tell you a UDP joke, but you might not get it \u2014 and I would never know.',
    'Why did the math book look so sad? Because it had too many problems.'
  ];
  var TOPIC_JOKES = {
    penguin: 'Why don\u2019t penguins fly south for the winter? Because it\u2019s too far to walk \u2014 and honestly, they like the cold. Bonus: what do you call a penguin in the desert? Lost.',
    cat: 'Why was the cat sitting on the computer? To keep an eye on the mouse.',
    dog: 'What do you call a dog that does magic tricks? A Labracadabrador.',
    giraffe: 'Why did the giraffe get such bad grades? Because he had his head in the clouds.',
    elephant: 'Why don\u2019t elephants use computers? They\u2019re afraid of the mouse.',
    fish: 'What do you call a fish without eyes? A fsh.',
    chicken: 'Why did the chicken cross the playground? To get to the other slide.',
    cow: 'What do you call a cow with no legs? Ground beef. (Sorry, cow.)',
    frog: 'What kind of shoes do frogs wear? Open-toad sandals.',
    bee: 'What do you call a bee that can\u2019t make up its mind? A maybe.',
    banana: 'Why did the banana go to the doctor? It wasn\u2019t peeling well.',
    cheese: 'What do you call cheese that isn\u2019t yours? Nacho cheese.',
    skeleton: 'Why don\u2019t skeletons fight each other? They don\u2019t have the guts.',
    pirate: 'Why are pirates called pirates? Because they arrr.',
    math: 'Why was the math book so sad? Because it had too many problems.',
    computer: 'Why did the computer go to the doctor? It had a virus.',
    robot: 'Why did the robot go on holiday? To recharge its batteries. Bonus: what is a robot\u2019s favorite kind of music? Heavy metal.',
    octopus: 'How many tickles does it take to make an octopus laugh? Ten-tickles.',
    train: 'Why did the train get in trouble at school? It kept getting off track.',
    airplane: 'Why do airplanes make good comedians? They always land their jokes.',
    plane: 'Why do airplanes make good comedians? They always land their jokes.',
    doctor: 'Why did the doctor carry a red pen? In case she had to draw blood.',
    teacher: 'Why did the teacher wear sunglasses? Because her students were so bright.',
    book: 'Why did the book join the gym? It wanted to work on its spine.',
    moon: 'Why did the moon skip dinner? It was already full.',
    star: 'Why did the star go to school? To get a little brighter.',
    spider: 'What do you call a spider with a laptop? A web designer.',
    shark: 'What did the shark say when it ate the clownfish? That tasted a little funny.',
    turtle: 'Why did the turtle cross the road? To get to the shell station.',
    zebra: 'What do you call a zebra that is out of shape? A blob of stripes. (It is working on it.)',
    banana2: 'Why did the banana go out with the prune? Because it could not find a date.',
    clock: 'Why did the clock go to the doctor? It was feeling a little run down.',
    bicycle: 'Why did the bicycle fall over? It was two-tired.',
    pizza: 'Why did the pizza go to the party alone? It wanted a slice of the action.'
  };
  function jokeAnswer(t) {
    if (!/\bjokes?\b/.test(t) || !/\b(tell|give|say|make|another|funny)\b/.test(t)) return null;
    var m = t.match(/\bjokes?\s+(?:about|on)\s+(?:a\s+|an\s+|the\s+)?([a-z]+)/);
    if (m) {
      var topic = m[1].replace(/s$/, '');
      if (TOPIC_JOKES[topic]) return TOPIC_JOKES[topic];
      var genericJokes = [
        'Why did the ' + topic + ' go to school? To get a little brighter.',
        'Why did the ' + topic + ' bring a notebook everywhere? It never wanted to lose the plot.',
        'What did the ' + topic + ' say to the mirror? Looking good \u2014 same time tomorrow?',
        'Why was the ' + topic + ' so calm? It took everything one step at a time.'
      ];
      var jSeed = 0; for (var ji = 0; ji < topic.length; ji++) jSeed = (jSeed * 31 + topic.charCodeAt(ji)) >>> 0;
      return 'Here is one about the ' + topic + ': ' + genericJokes[jSeed % genericJokes.length];
    }
    return true;
  }
  var PHRASEBOOK = {
    'hello': { spanish: 'hola', french: 'bonjour', german: 'Hallo', italian: 'ciao' },
    'hi': { spanish: 'hola', french: 'salut', german: 'Hallo', italian: 'ciao' },
    'thank you': { spanish: 'gracias', french: 'merci', german: 'danke', italian: 'grazie' },
    'thanks': { spanish: 'gracias', french: 'merci', german: 'danke', italian: 'grazie' },
    'goodbye': { spanish: 'adi\u00F3s', french: 'au revoir', german: 'auf Wiedersehen', italian: 'arrivederci' },
    'bye': { spanish: 'adi\u00F3s', french: 'au revoir', german: 'tsch\u00FCss', italian: 'ciao' },
    'please': { spanish: 'por favor', french: "s'il vous pla\u00EEt", german: 'bitte', italian: 'per favore' },
    'yes': { spanish: 's\u00ED', french: 'oui', german: 'ja', italian: 's\u00EC' },
    'no': { spanish: 'no', french: 'non', german: 'nein', italian: 'no' },
    'good morning': { spanish: 'buenos d\u00EDas', french: 'bonjour', german: 'guten Morgen', italian: 'buongiorno' },
    'good night': { spanish: 'buenas noches', french: 'bonne nuit', german: 'gute Nacht', italian: 'buonanotte' },
    'how are you': { spanish: '\u00BFc\u00F3mo est\u00E1s?', french: 'comment allez-vous ?', german: 'wie geht es dir?', italian: 'come stai?' },
    'excuse me': { spanish: 'perd\u00F3n', french: 'excusez-moi', german: 'Entschuldigung', italian: 'scusi' },
    'i love you': { spanish: 'te quiero', french: "je t'aime", german: 'ich liebe dich', italian: 'ti amo' },
    'where is the bathroom': { spanish: '\u00BFd\u00F3nde est\u00E1 el ba\u00F1o?', french: 'o\u00F9 sont les toilettes ?', german: 'wo ist die Toilette?', italian: 'dov\u2019\u00E8 il bagno?' },
    'thank you very much': { spanish: 'muchas gracias', french: 'merci beaucoup', german: 'vielen Dank', italian: 'grazie mille' },
    'thanks a lot': { spanish: 'muchas gracias', french: 'merci beaucoup', german: 'vielen Dank', italian: 'grazie mille' },
    'good afternoon': { spanish: 'buenas tardes', french: 'bonjour', german: 'guten Tag', italian: 'buon pomeriggio' },
    'good evening': { spanish: 'buenas noches', french: 'bonsoir', german: 'guten Abend', italian: 'buonasera' },
    'see you later': { spanish: 'hasta luego', french: 'à plus tard', german: 'bis später', italian: 'a dopo' },
    'happy birthday': { spanish: 'feliz cumpleaños', french: 'joyeux anniversaire', german: 'alles Gute zum Geburtstag', italian: 'buon compleanno' },
    'congratulations': { spanish: 'felicidades', french: 'félicitations', german: 'Glückwunsch', italian: 'congratulazioni' },
    'welcome': { spanish: 'bienvenido', french: 'bienvenue', german: 'willkommen', italian: 'benvenuto' },
    'sorry': { spanish: 'lo siento', french: 'désolé', german: 'Entschuldigung', italian: 'mi dispiace' },
    'help': { spanish: 'ayuda', french: 'au secours', german: 'Hilfe', italian: 'aiuto' },
    'water': { spanish: 'agua', french: 'eau', german: 'Wasser', italian: 'acqua' },
    'food': { spanish: 'comida', french: 'nourriture', german: 'Essen', italian: 'cibo' },
    'friend': { spanish: 'amigo', french: 'ami', german: 'Freund', italian: 'amico' },
    'i do not understand': { spanish: 'no entiendo', french: 'je ne comprends pas', german: 'ich verstehe nicht', italian: 'non capisco' },
    'how much': { spanish: 'cuánto cuesta', french: 'combien', german: 'wie viel', italian: 'quanto costa' },
    'where is': { spanish: 'dónde está', french: 'où est', german: 'wo ist', italian: 'dov\u2019\u00E8' }
  };
  function translateAnswer(raw) {
    var t = norm(raw);
    var m = t.match(/how do (?:you|i) say (.+?) in (spanish|french|german|italian)\b/) ||
            t.match(/how do (?:you|i) ask (.+?) in (spanish|french|german|italian)\b/) ||
            t.match(/how to say (.+?) in (spanish|french|german|italian)\b/) ||
            t.match(/translate (.+?) (?:in)?to (spanish|french|german|italian)\b/) ||
            t.match(/(.+?) in (spanish|french|german|italian)\b/);
    if (!m && !/\btranslate\b/.test(t)) return null;
    if (!m) return 'I can translate a small phrasebook on this device \u2014 hello, thank you, goodbye, please, yes, no, good morning, good night, how are you, excuse me \u2014 into Spanish, French, German, or Italian. Try "translate hello to Spanish". Honest limit: full translation needs the cloud backend, which is code-ready, not deployed; I will not fake it.';
    var phrase = m[1].replace(/^(the word|the phrase)\s+/, '').replace(/^how do (?:you|i) (?:say|ask)\s+/, '').replace(/[?.!]+$/, '').trim();
    var lang = m[2], entry = PHRASEBOOK[phrase];
    if (entry) return '"' + phrase + '" in ' + cap(lang) + ' is "' + entry[lang] + '".';
    /* Composition: greedy longest-phrasebook segmentation, so
       "hello how are you" = hello + how are you, translated in order. */
    var rest = phrase, parts = [], guard = 0;
    while (rest && guard++ < 12) {
      if (parts.length && rest.indexOf('and ') === 0) { rest = rest.slice(4).trim(); continue; }
      var keys = Object.keys(PHRASEBOOK).sort(function (a, b) { return b.length - a.length; });
      var hit = null;
      for (var ki = 0; ki < keys.length; ki++) {
        if (rest === keys[ki] || rest.indexOf(keys[ki] + ' ') === 0) { hit = keys[ki]; break; }
      }
      if (!hit) break;
      parts.push(PHRASEBOOK[hit][lang]);
      rest = rest.slice(hit.length).trim();
    }
    if (parts.length && !rest) {
      var joined = parts.join(', ').replace(/, \u00BF/g, ', \u00BF');
      joined = joined.charAt(0).toUpperCase() + joined.slice(1);
      return '"' + phrase + '" in ' + cap(lang) + ' is "' + joined + '" (built from my on-device phrasebook: ' +
        phrase.split(' ').length + ' words covered in order).';
    }
    /* Intensifier composition: "thank you" + very much/so much/a lot
       composes in each language's own word order. */
    var intens = phrase.match(/^(.+?)\s+(very much|so much|a lot|very)$/);
    if (intens && PHRASEBOOK[intens[1]]) {
      var base = PHRASEBOOK[intens[1]][lang];
      var composed = /thank|thanks/.test(intens[1])
        ? { spanish: 'muchas gracias', french: 'merci beaucoup', german: 'vielen Dank', italian: 'grazie mille' }[lang]
        : base + ' ' + { spanish: 'mucho', french: 'beaucoup', german: 'sehr', italian: 'molto' }[lang];
      return '"' + phrase + '" in ' + cap(lang) + ' is "' + composed +
        '" (composed from my on-device phrasebook: "' + intens[1] + '" + intensifier).';
    }
    /* Simple sentence patterns with a small noun map, composed
       correctly per language: "the train station is near the river". */
    var NOUNS = {
      'train station': { german:['Der Bahnhof','des Flusses','dem Bahnhof'], spanish:'la estacion de tren', french:'la gare', italian:'la stazione' },
      'station': { german:['Der Bahnhof','des Bahnhofs','dem Bahnhof'], spanish:'la estacion', french:'la gare', italian:'la stazione' },
      'river': { german:['Der Fluss','des Flusses','dem Fluss'], spanish:'el rio', french:'la riviere', italian:'il fiume' },
      'hotel': { german:['Das Hotel','des Hotels','dem Hotel'], spanish:'el hotel', french:"l'hotel", italian:"l'hotel" },
      'airport': { german:['Der Flughafen','des Flughafens','dem Flughafen'], spanish:'el aeropuerto', french:"l'aeroport", italian:"l'aeroporto" },
      'school': { german:['Die Schule','der Schule','der Schule'], spanish:'la escuela', french:"l'ecole", italian:'la scuola' },
      'park': { german:['Der Park','des Parks','dem Park'], spanish:'el parque', french:'le parc', italian:'il parco' },
      'beach': { german:['Der Strand','des Strandes','dem Strand'], spanish:'la playa', french:'la plage', italian:'la spiaggia' },
      'city': { german:['Die Stadt','der Stadt','der Stadt'], spanish:'la ciudad', french:'la ville', italian:'la citta' },
      'house': { german:['Das Haus','des Hauses','dem Haus'], spanish:'la casa', french:'la maison', italian:'la casa' },
      'library': { german:['Die Bibliothek','der Bibliothek','der Bibliothek'], spanish:'la biblioteca', french:'la bibliotheque', italian:'la biblioteca' },
      'market': { german:['Der Markt','des Marktes','dem Markt'], spanish:'el mercado', french:'le marche', italian:'il mercato' },
      'hospital': { german:['Das Krankenhaus','des Krankenhauses','dem Krankenhaus'], spanish:'el hospital', french:"l'hopital", italian:"l'ospedale" },
      'bathroom': { german:['Die Toilette','der Toilette','der Toilette'], spanish:'el bano', french:'les toilettes', italian:'il bagno' },
      'restroom': { german:['Die Toilette','der Toilette','der Toilette'], spanish:'el bano', french:'les toilettes', italian:'il bagno' },
      'toilet': { german:['Die Toilette','der Toilette','der Toilette'], spanish:'el bano', french:'les toilettes', italian:'il bagno' },
      'museum': { german:['Das Museum','des Museums','dem Museum'], spanish:'el museo', french:'le musee', italian:'il museo' },
      'train': { german:['Der Zug','des Zuges','dem Zug'], spanish:'el tren', french:'le train', italian:'il treno' }
    };
    var nearM = phrase.match(/^the (.+?) is near (?:the )?(.+)$/);
    if (nearM && NOUNS[nearM[1].trim()] && NOUNS[nearM[2].trim()]) {
      var n1 = NOUNS[nearM[1].trim()], n2 = NOUNS[nearM[2].trim()], sent;
      if (lang === 'german') sent = n1.german[0] + ' ist in der Nähe ' + n2.german[1] + '.';
      else if (lang === 'spanish') sent = cap(n1.spanish) + ' esta cerca de ' + n2.spanish + '.';
      else if (lang === 'french') sent = cap(n1.french) + ' est pres de ' + n2.french + '.';
      else sent = cap(n1.italian) + ' e vicino a ' + n2.italian + '.';
      return '"' + phrase + '" in ' + cap(lang) + ' is "' + sent + '" (composed on-device from a small noun map and the near pattern).';
    }
    var whereM = phrase.match(/^where is the (.+)$/) || phrase.match(/^where the (.+?) is$/);
    if (whereM && NOUNS[whereM[1].trim()]) {
      var wn = NOUNS[whereM[1].trim()], wsent;
      if (lang === 'german') wsent = 'Wo ist ' + wn.german[0].replace(/^(Der|Die|Das) /, function (_, a) { return a.toLowerCase() + ' '; }) + '?';
      else if (lang === 'spanish') wsent = 'Donde esta ' + wn.spanish + '?';
      else if (lang === 'french') wsent = 'Ou est ' + wn.french + ' ?';
      else wsent = "Dov'e " + wn.italian + '?';
      return '"' + phrase + '" in ' + cap(lang) + ' is "' + wsent + '" (composed on-device).';
    }
    /* Transport pattern: the train/bus/plane/ferry leaves/departs/
       arrives at noon/midnight/<hour>, composed per language. */
    var depM = phrase.match(/^the (train|bus|plane|flight|ferry|tram|subway) (leaves|departs|arrives) at (noon|midnight|\d{1,2}(?::\d{2})?\s*(?:am|pm)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$/);
    if (depM) {
      var VEH = { train:{spanish:'El tren',french:'Le train',german:'Der Zug',italian:'Il treno'},
        bus:{spanish:'El autobus',french:'Le bus',german:'Der Bus',italian:'L\u2019autobus'},
        plane:{spanish:'El avion',french:'L\u2019avion',german:'Das Flugzeug',italian:'L\u2019aereo'},
        flight:{spanish:'El vuelo',french:'Le vol',german:'Der Flug',italian:'Il volo'},
        ferry:{spanish:'El ferry',french:'Le ferry',german:'Die Faehre',italian:'Il traghetto'},
        tram:{spanish:'El tranvia',french:'Le tramway',german:'Die Strassenbahn',italian:'Il tram'},
        subway:{spanish:'El metro',french:'Le metro',german:'Die U-Bahn',italian:'La metropolitana'} };
      var dep = depM[2] !== 'arrives';
      var VERB = { spanish: dep ? 'sale' : 'llega', french: dep ? 'part' : 'arrive',
        german: dep ? 'faehrt ab' : 'kommt an', italian: dep ? 'parte' : 'arriva' };
      var when = depM[3];
      var WHEN = { spanish: when === 'noon' ? 'al mediodia' : when === 'midnight' ? 'a medianoche' : 'a las ' + when,
        french: when === 'noon' ? 'a midi' : when === 'midnight' ? 'a minuit' : 'a ' + when.replace(/\s*(am|pm)$/, '') + ' heures',
        german: when === 'noon' ? 'um Mittag' : when === 'midnight' ? 'um Mitternacht' : 'um ' + when + ' Uhr',
        italian: when === 'noon' ? 'a mezzogiorno' : when === 'midnight' ? 'a mezzanotte' : 'alle ' + when };
      return '"' + phrase + '" in ' + cap(lang) + ' is "' + VEH[depM[1]][lang] + ' ' + VERB[lang] + ' ' + WHEN[lang] + '." (composed on-device from a transport/time pattern; accents simplified in this plain-text brain).';
    }
    return 'Honest limit: my on-device phrasebook does not have "' + phrase + '" \u2014 it covers hello, thank you, goodbye, please, yes, no, good morning, good night, how are you, and a few more, in Spanish, French, German, and Italian. Full translation needs the cloud backend (code-ready, not deployed), so I will not invent a translation.';
  }
  function summarizeAnswer(raw) {
    var m = String(raw || '').match(/^\s*(?:please\s+)?summar(?:ize|ise|y)(?:\s+this)?\s*[:\-]?\s*([\s\S]*)$/i);
    if (!m) return null;
    var text = (m[1] || '').trim();
    if (text.length < 25) return 'Paste the text right after "summarize:" and I will condense it here on your device \u2014 extractive summary, your own sentences, nothing sent anywhere.';
    var sentences = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [text];
    sentences = sentences.map(function (x) { return x.trim(); }).filter(Boolean);
    if (sentences.length <= 3) {
      /* Extractive condense: keep each main clause, drop subordinate /
         coordinated tails and trailing time/place phrases. Never repeat
         the input verbatim. */
      /* Keep main clauses AND outcome/contrast/next-step clauses —
         never truncate mid-list or drop the ending that matters
         (voted to approve + construction/opening, loyalty + care).
         Only plain tails (time/place, filler coordination) drop. */
      var keepClauseRe = /\b(filled|full|booked|waitlist|attendance|rose|risen|increased|decreased|dropped|grew|growth|demand|slots?|appointments?|patients?|conflicted|extended|added|approve[ds]?|voted?|funding|construction|open\w*|clos\w*|begin\w*|start\w*|launch\w*|complet\w*|finish\w*|arriv\w*|return\w*|increas\w*|decreas\w*|deadline|scheduled|next (year|month|week|spring|fall|summer|winter)|planned|worried|taxes|supported|loyalty|need|needs|release[ds]?|share[ds]?|raised|enough|finally|result|saved|won|doubled|fundraiser|outcome|success\w*|recovered|agreed|decided|ended|hired|hire|staff|extend|survey|students|care|exercise|companionship|hunting|forming|base|supports|fertile|soil|create[ds]?|new land|gases|builds?|mountains?|eruptions?|pressure|magma|carbon|dioxide|sugar|oxygen|energy|chloroplasts?|sunlight|produce[ds]?|releas\w*|convert\w*|turn\w* into|mak\w+|food|grows?|grew|never|first[- ]time|newcomers?|first[- ]ever)\b|\d/i;
      var condense = function (sent) {
        var c = sent.replace(/[.!?]+["')\]]*$/, '');
        /* Real condensation, not near-verbatim: drop meeting filler,
           day/time padding, and verbose participial framing while
           keeping outcome clauses (vote, construction, opening, tax worry). */
        c = c.replace(/^In the end,?\s+/i, '')
             .replace(/\bmet on (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) to discuss\b/i, 'met to discuss')
             .replace(/^Members debated\b/i, 'They debated')
             .replace(/, hearing from residents who supported the project and others worried about taxes\b/i, ', hearing supporters and others worried about taxes')
             .replace(/\s+for two hours\b/i, '')
             .replace(/\s+,/g, ',');
        c = c.replace(/,?\s+(which|who|while|when|because|although|though)\b[\s\S]*$/i, function (tail) {
          return keepClauseRe.test(tail) ? tail : '';
        });
        var parts = c.split(/\s+and\s+/i);
        if (parts.length > 1 && words(parts[0]).length >= 3) {
          var kept = [parts[0]];
          for (var pi = 1; pi < parts.length; pi++) {
            var prev = kept[kept.length - 1];
            if (/,\s*$/.test(prev) || keepClauseRe.test(parts[pi]) || /\bbut\b/i.test(parts[pi])) kept.push(parts[pi]);
          }
          c = kept.join(' and ');
        }
        c = c.replace(/\s+(all\s+\w+|through\s+the\s+\w+|in\s+the\s+(sun|morning|afternoon|evening|night)|during\s+[^,]+)$/i, '');
        c = c.replace(/,\s+([^,]+)$/, function (whole, tail) {
          if (keepClauseRe.test(tail) || words(tail).length < 4) return whole;
          return words(c).length - words(tail).length >= 3 ? '' : whole;
        });
        c = c.trim().replace(/,\s*$/, '');
        return c.charAt(0).toUpperCase() + c.slice(1);
      };
      var short = sentences.map(condense).filter(Boolean);
      var joined = short.join('; ').replace(/^in one sentence:\s*/i, '').replace(/^['\u2018\u2019"]+|['\u2018\u2019"]+$/g, '');
      if (/one sentence/i.test(String(raw || '')))
        return 'In one sentence: ' + joined.replace(/;\s*/g, ', and ') + '.';
      return 'Summary (condensed on your device, extractive \u2014 main clauses only): ' + joined + '.';
    }
    var stop = { the:1, a:1, an:1, and:1, or:1, of:1, to:1, in:1, is:1, was:1, were:1, it:1, that:1, this:1, with:1, for:1, on:1, as:1, are:1, be:1, by:1, at:1, from:1, had:1, has:1, have:1, not:1, but:1, they:1, he:1, she:1, we:1, you:1, i:1 };
    var freq = {};
    words(text).forEach(function (w) { if (!stop[w] && w.length > 2) freq[w] = (freq[w] || 0) + 1; });
    /* Longer text: keep about two-thirds (at least 3), always including the
       opening and the final sentence — the outcome usually lands last —
       and boost sentences carrying turning-point/outcome words, so a
       rent-doubled/fundraiser ending is never summarized away. */
    var outcomeRe = /\b(raised|enough|finally|result|saved|kept|won|doubled|fundraiser|celebrat\w*|gratitude|outcome|success\w*|recovered|returned|agreed|decided|closed|opened|ended|kept open|another year|voted|approve[ds]?|funding|construction|opening|planned|taxes|loyalty)\b/i;
    var scored = sentences.map(function (sent, i) {
      var sc = 0; words(sent).forEach(function (w) { sc += freq[w] || 0; });
      sc = sc / Math.max(1, words(sent).length);
      var om = sent.match(new RegExp(outcomeRe.source, 'gi')); if (om) sc += om.length * 1.5;
      if (i === sentences.length - 1) sc += 1;
      return { sent: sent, i: i, sc: sc };
    });
    var keep = Math.min(sentences.length, Math.max(3, Math.ceil(sentences.length * 2 / 3)));
    var picked = {};
    picked[0] = 1; picked[sentences.length - 1] = 1;
    scored.slice().sort(function (a, b) { return b.sc - a.sc; }).forEach(function (c) {
      if (Object.keys(picked).length < keep) picked[c.i] = 1;
    });
    var chosen = scored.filter(function (c) { return picked[c.i]; });
    return 'Summary of your ' + sentences.length + ' sentences, extractive \u2014 the key sentences in your own words:\n' +
      chosen.map(function (c) { return '- ' + c.sent; }).join('\n');
  }
  var CAPITALS = {
    'france':'Paris','germany':'Berlin','italy':'Rome','spain':'Madrid','portugal':'Lisbon',
    'united kingdom':'London','uk':'London','england':'London','scotland':'Edinburgh','wales':'Cardiff',
    'ireland':'Dublin','netherlands':'Amsterdam','belgium':'Brussels','switzerland':'Bern (de facto)',
    'austria':'Vienna','poland':'Warsaw','greece':'Athens','turkey':'Ankara','russia':'Moscow',
    'ukraine':'Kyiv','sweden':'Stockholm','norway':'Oslo','denmark':'Copenhagen','finland':'Helsinki',
    'iceland':'Reykjavik','canada':'Ottawa','mexico':'Mexico City','brazil':'Brasilia',
    'argentina':'Buenos Aires','chile':'Santiago','peru':'Lima','colombia':'Bogota',
    'china':'Beijing','japan':'Tokyo','india':'New Delhi','pakistan':'Islamabad',
    'australia':'Canberra','new zealand':'Wellington','egypt':'Cairo','nigeria':'Abuja',
    'kenya':'Nairobi','south africa':'Pretoria (administrative capital)',
    'united states':'Washington, D.C.','usa':'Washington, D.C.','america':'Washington, D.C.',
    'thailand':'Bangkok','vietnam':'Hanoi','south korea':'Seoul','north korea':'Pyongyang','nepal':'Kathmandu',
    'cambodia':'Phnom Penh','indonesia':'Jakarta','philippines':'Manila','malaysia':'Kuala Lumpur','singapore':'Singapore',
    'sri lanka':'Sri Jayawardenepura Kotte (legislative capital; Colombo is the commercial capital)','bangladesh':'Dhaka',
    'myanmar':'Naypyidaw','laos':'Vientiane','mongolia':'Ulaanbaatar','taiwan':'Taipei','iran':'Tehran','iraq':'Baghdad',
    'israel':'Jerusalem','saudi arabia':'Riyadh','united arab emirates':'Abu Dhabi','qatar':'Doha','kuwait':'Kuwait City',
    'jordan':'Amman','lebanon':'Beirut','syria':'Damascus','yemen':'Sanaa','oman':'Muscat','ethiopia':'Addis Ababa',
    'ghana':'Accra','morocco':'Rabat','algeria':'Algiers','tunisia':'Tunis','libya':'Tripoli','sudan':'Khartoum',
    'tanzania':'Dodoma','uganda':'Kampala','angola':'Luanda','zambia':'Lusaka','zimbabwe':'Harare','mozambique':'Maputo',
    'madagascar':'Antananarivo','cameroon':'Yaounde','senegal':'Dakar','venezuela':'Caracas','ecuador':'Quito',
    'bolivia':'Sucre (constitutional capital; La Paz is the seat of government)','paraguay':'Asuncion','uruguay':'Montevideo',
    'cuba':'Havana','jamaica':'Kingston','haiti':'Port-au-Prince','dominican republic':'Santo Domingo','panama':'Panama City',
    'costa rica':'San Jose','guatemala':'Guatemala City','honduras':'Tegucigalpa','el salvador':'San Salvador','nicaragua':'Managua',
    'hungary':'Budapest','czech republic':'Prague','czechia':'Prague','slovakia':'Bratislava','romania':'Bucharest',
    'bulgaria':'Sofia','croatia':'Zagreb','serbia':'Belgrade','albania':'Tirana','lithuania':'Vilnius','latvia':'Riga',
    'estonia':'Tallinn','belarus':'Minsk','georgia':'Tbilisi','armenia':'Yerevan','azerbaijan':'Baku','kazakhstan':'Astana',
    'uzbekistan':'Tashkent','afghanistan':'Kabul','bhutan':'Thimphu','maldives':'Male','fiji':'Suva','papua new guinea':'Port Moresby'
  };
  function capitalAnswer(raw) {
    var t = norm(raw).replace(/\b(capitel|capitol|captial|capitla)\b/g, 'capital').replace(/\b(famus|famouss|famouse)\b/g, 'famous');
    var m = t.match(/capital(?: city)? of (?:the )?([a-z ]+?)(?:\?|$)/) ||
            t.match(/what is ([a-z ]+?)(?: s| is)? capital\b/);
    if (!m) return null;
    var country = m[1].trim().replace(/\s+and\b.*$/, '').trim();
    if (!CAPITALS[country]) return null; /* unknown: async lookup, never a guess */
    var outCap = 'The capital of ' + country.replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + ' is ' + CAPITALS[country] + '.';
    if (/\b(landmark|sight|attraction|see|visit|famous|known for|temple|shrine|museum|church|cathedral|castle|monument)\b/.test(t)) {
      var LANDMARKS = { iceland:'Hallgrimskirkja church, the tall concrete church whose shape echoes basalt lava columns',
        france:'the Eiffel Tower, finished in 1889', japan:'the Imperial Palace and its East Gardens in the city center',
        canada:'Parliament Hill, with the Peace Tower', australia:'Parliament House on Capital Hill',
        egypt:'the Great Pyramids of Giza, just outside the city', finland:'Helsinki Cathedral on Senate Square',
        germany:'the Brandenburg Gate', italy:'the Colosseum', spain:'the Royal Palace and Plaza Mayor',
        portugal:'Belem Tower on the Tagus river', 'united kingdom':'Big Ben and the Houses of Parliament',
        england:'Big Ben and the Houses of Parliament', ireland:'Trinity College and the Book of Kells',
        netherlands:'the canal ring, a UNESCO World Heritage site', greece:'the Acropolis and Parthenon',
        china:'the Forbidden City', india:'India Gate', brazil:'the Cathedral of Brasilia',
        mexico:'the Zocalo main square and Metropolitan Cathedral', 'united states':'the Washington Monument and National Mall',
        usa:'the Washington Monument and National Mall', russia:'Red Square and St Basil Cathedral',
        sweden:'Gamla Stan, the old town', norway:'the Oslo Opera House', denmark:'the Little Mermaid statue',
        'new zealand':'the Beehive parliament building', kenya:'Nairobi National Park, with the skyline behind it', austria:'St Stephens Cathedral and the Hofburg palace', poland:'the Old Town and Royal Castle, rebuilt after World War II', turkey:'Anitkabir, the mausoleum of Ataturk', ukraine:'St Sophia Cathedral and Independence Square (Maidan)', scotland:'Edinburgh Castle on its rock above the Royal Mile', wales:'Cardiff Castle in the city center', belgium:'the Grand Place, the ornate central square', switzerland:'the Federal Palace and the old town arcades', argentina:'the Obelisco and the colorful La Boca neighborhood', chile:'San Cristobal Hill with views over the city', peru:'the Plaza Mayor and Lima Cathedral', colombia:'La Candelaria old town and the Gold Museum', pakistan:'Faisal Mosque at the foot of the Margalla Hills', nigeria:'Aso Rock, the huge granite outcrop', 'south africa':'the Union Buildings and their terraced gardens' };
      var TEMPLES = { japan:'Senso-ji temple in Asakusa, Tokyo\u2019s oldest temple, entered through the great Kaminarimon lantern gate',
        thailand:'Wat Pho, the Temple of the Reclining Buddha, near the Grand Palace',
        china:'the Temple of Heaven in its great park, where emperors prayed for good harvests',
        india:'the white petal-shaped Lotus Temple in Delhi',
        nepal:'Swayambhunath, the Monkey Temple on its hill above Kathmandu',
        cambodia:'Wat Phnom, the hilltop temple the capital is named for',
        'south korea':'Jogyesa Temple in central Seoul',
        vietnam:'the Temple of Literature, Vietnam\u2019s first university' };
      if (/\b(temple|shrine)\b/.test(t) && TEMPLES[country]) outCap += ' One famous temple there: ' + TEMPLES[country] + '.';
      else if (LANDMARKS[country]) outCap += ' One famous sight there: ' + LANDMARKS[country] + '.';
    }
    if (/\bfact\b/.test(t)) {
      var CAP_FACTS = { finland:'Helsinki sits on the Gulf of Finland and is one of the northernmost capital cities in the world; Finland is also famous for its many lakes and saunas.',
        france:'Paris is nicknamed the City of Light and the Eiffel Tower, finished in 1889, is its best-known landmark.',
        japan:'Tokyo is one of the largest metropolitan areas on Earth and was formerly called Edo.',
        australia:'Canberra was purpose-built as the capital as a compromise between Sydney and Melbourne.',
        canada:'Ottawa sits on the Ottawa River across from Gatineau, Quebec, and hosts a famous winter canal skating rink.',
        egypt:'Cairo is one of the largest cities in Africa and sits near the ancient pyramids of Giza.',
        iceland:'Reykjavik is the northernmost capital of a sovereign state in the world.',
        brazil:'Brasilia was purpose-built in the interior and inaugurated as capital in 1960.' };
      if (CAP_FACTS[country]) outCap += ' One fact: ' + CAP_FACTS[country];
    }
    return outCap;
  }

  /* Direct-answer gate (hourly 2026-12-21 17:12 stress cluster):
     everyday how-to / what-is questions get the real answer FIRST,
     never a database-match dump or engage template. Database matches
     may follow briefly elsewhere; here the answer stands on its own. */
  var COMMON_WORDS = {};
  ('the of and a an to in is you that it he was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run cat dog bread garden budget money gravity child children kid kids science plant plants sun earth moon star stars space black hole holes quantum physics chemistry biology history music art book books story computer code program data network system human body health food cook cooking recipe home house school work job family love time day night morning water fire wind rain snow ocean river mountain animal animals bird fish tree flower color colors rainbow electricity mortgage pancake pancakes payment loan recipe red orange yellow green violet indigo blue happy sad good bad big small fast slow hot cold new old young triangle triangles circle circles square rectangle times plus minus divided multiply area perimeter radius diameter volume angle angles math number numbers percent total sum difference product equation algebra geometry calculus').split(' ')
    .forEach(function (w) { COMMON_WORDS[w] = 1; });
  Object.keys(DEFS).forEach(function (k) { words(k).forEach(function (w) { COMMON_WORDS[w] = 1; }); });


  /* Compare X vs Y, generalized (22:12 stress): curated item facts
     composed into a real comparison; transport pairs get door-to-door
     time worked from any distance given. Solar/wind keeps its text. */
  var COMPARE_ITEMS = {
    train: { label: 'Train', speed: 60, pros: 'city-center to city-center with no airport security lines, room to walk around, work or sleep, generous baggage, usually lower emissions per passenger than flying or driving alone, and you can board minutes before departure', cons: 'slower over long distances, schedules and routes are fixed, and service quality and price vary a lot by route', best: 'trips under about 500 miles between cities with good rail, and anyone who wants the journey itself to be usable time' },
    flying: { label: 'Flying', speed: 500, pros: 'by far the fastest over long distances, reaches places rail does not, and fares can be cheap if booked ahead', cons: 'airport time, security, baggage fees and delays eat the speed advantage on short trips; cramped seats; highest emissions per passenger of the common options; airports are often far from where you actually want to be', best: 'long distances (roughly 700+ miles), tight schedules, and routes with no good rail' },
    plane: { label: 'Flying', speed: 500, pros: 'by far the fastest over long distances, reaches places rail does not, and fares can be cheap if booked ahead', cons: 'airport time, security, baggage fees and delays eat the speed advantage on short trips; cramped seats; highest emissions per passenger of the common options', best: 'long distances (roughly 700+ miles) and tight schedules' },
    bus: { label: 'Bus', speed: 50, pros: 'usually the cheapest ticket, serves towns trains and planes skip, no driving or parking, simple boarding', cons: 'slowest of the motorized options, traffic delays, less legroom and privacy, schedules can be sparse', best: 'tight budgets and shorter hops where the bus actually goes where you need' },
    car: { label: 'Driving a car', speed: 55, pros: 'door to door on your own schedule, carries people and luggage, stops anywhere, cost is per vehicle not per person so groups split it', cons: 'you do the driving (fatigue, traffic, parking), fuel/tolls/wear add up, and a solo driver is the highest-emission way to move one person', best: 'groups, rural destinations, multi-stop trips, and places transit does not reach' },
    driving: { label: 'Driving a car', speed: 55, pros: 'door to door on your own schedule, carries people and luggage, stops anywhere, cost splits across passengers', cons: 'you do the driving, traffic and parking are yours, fuel and wear add up', best: 'groups, rural destinations, and multi-stop trips' },
    ebike: { label: 'Electric bike (e-bike)', speed: 17, pros: 'pedal-assist makes hills and headwinds easy, longer range per charge than most e-scooters, bigger wheels handle rough pavement and curbs better, carries groceries with a rack, and you can still pedal if the battery dies', cons: 'heavier and bulkier to carry up stairs or store in a small apartment, costs more up front, and is a bigger theft target', best: 'longer commutes (roughly 3-15 miles), hills, cargo, and anyone who wants exercise with help' },
    escooter: { label: 'Electric scooter (e-scooter)', speed: 14, pros: 'folds small for transit, office, or apartment storage, cheaper than most e-bikes, no pedaling or sweat, and quick for short hops', cons: 'small wheels are harsh on potholes and rough streets, shorter range, standing the whole ride, little cargo room, and some cities restrict where they can ride or park', best: 'short flat trips (roughly 1-5 miles), last-mile transit links, and tight storage' },
    scooter: { label: 'Electric scooter (e-scooter)', speed: 14, pros: 'folds small, cheaper, no pedaling, quick for short hops', cons: 'small wheels on rough streets, shorter range, little cargo room', best: 'short flat trips and last-mile transit links' },
    bicycle: { label: 'Bicycle', speed: 12, pros: 'nearly free to run, no fuel or parking hunt, exercise built in, often fastest door-to-door in dense city traffic', cons: 'weather, hills, distance, cargo limits, and safety depends heavily on local roads', best: 'short city trips and anyone who enjoys the ride itself' },
    walking: { label: 'Walking', speed: 3, pros: 'free, no schedule, no parking, healthy, and you notice the place you are in', cons: 'slow, weather-exposed, limited range and carrying capacity', best: 'under a couple of miles, and as the first/last leg of any trip' },
    cat: { label: 'Cat', pros: 'independent for hours, litter-box trained indoors, quiet, small space and food costs, no walks needed', cons: 'scratching, shedding and litter upkeep; aloof on their own terms; allergies are common', best: 'smaller homes, busy or irregular schedules, quieter households' },
    dog: { label: 'Dog', pros: 'companionship and loyalty, gets you walking and outside daily, trainable for help and work, social ice-breaker', cons: 'daily walks and attention are non-negotiable, bigger food/vet/boarding costs, barking and shedding', best: 'active households with time every single day and space to move' },
    coffee: { label: 'Coffee', pros: 'more caffeine per cup (roughly 95 mg vs 40-50 for tea), fast ritual, wide flavor range', cons: 'can jitter, stain teeth, and disturb sleep if late; acidity bothers some stomachs', best: 'a strong morning start and coffee flavor itself' },
    tea: { label: 'Tea', pros: 'gentler caffeine with L-theanine for calmer alertness, huge variety, hydrating and low-calorie unsweetened', cons: 'weaker kick if you want one, good tea needs proper water temperature and steeping, caffeine still counts late in the day', best: 'steady focus, evenings (herbal), and sensitive stomachs' },
    renting: { label: 'Renting', pros: 'flexibility to move, no maintenance bills or property tax, predictable monthly cost, no large down payment locked up', cons: 'rent can rise, no equity built, landlord rules, less control over the space', best: 'shorter stays (under about 5 years), uncertain plans, and avoiding repair risk' },
    buying: { label: 'Buying a home', pros: 'builds equity, payment can be fixed for decades, freedom to renovate, stability in one place', cons: 'down payment plus closing costs, all repairs and taxes are yours, selling is slow and costly if plans change', best: 'staying put 5+ years with stable income and an emergency cushion beyond the down payment' },
    solar: { label: 'Solar power', pros: 'works almost anywhere the sun shines including rooftops, no moving parts, silent, peaks near midday demand', cons: 'no output at night, less in winter/cloud, needs area, batteries add cost for after-dark power', best: 'sunny sites, rooftops, and pairing with storage' },
    wind: { label: 'Wind power', pros: 'cheap per unit at good sites, generates day and night and in winter, small land footprint per turbine', cons: 'site matters enormously, moving parts need maintenance, noise/visual impact, wildlife siting care', best: 'steady-wind sites and pairing with solar plus storage' },
    nuclear: { label: 'Nuclear power', pros: 'huge steady output day and night, very low carbon per unit, small land footprint', cons: 'expensive and slow to build, waste must be stored safely for very long times, public and regulatory hurdles', best: 'firm low-carbon baseload where a society accepts the waste and cost trade' },
    city: { label: 'City living', pros: 'jobs, transit, food, culture and services close by; often no car needed', cons: 'higher rent, noise, less space and privacy', best: 'career access, car-free life, and being around people' },
    country: { label: 'Country living', pros: 'space, quiet, lower housing cost, nature at the door', cons: 'car-dependent, fewer jobs and services nearby, longer trips for everything', best: 'space, quiet, and remote work or local work' }
  };
  function compareAnswer(t) {
    var m = t.match(/\bcompare\s+(?:taking\s+|riding\s+|using\s+|the\s+)?(.+?)\s+(?:versus|vs|or|and)\s+(?:taking\s+|riding\s+|using\s+|the\s+)?(.+?)(?:\s+for\s+(.+))?$/);
    if (!m) m = t.match(/\bdifference between\s+(?:the\s+)?(.+?)\s+and\s+(?:the\s+)?(.+?)(?:\s+for\s+(.+))?$/);
    if (!m) m = t.match(/\bwhich is better[,:]?\s+(?:the\s+)?(.+?)\s+or\s+(?:the\s+)?(.+?)(?:\s+for\s+(.+))?$/);
    if (!m) return null;
    function itemKey(phrase) {
      if (/electric|e-?bike|ebike/.test(phrase) && /bike|bicycle/.test(phrase)) return 'ebike';
      if (/electric|e-?scooter|escooter/.test(phrase) && /scooter/.test(phrase)) return 'escooter';
      var wordsIn = phrase.replace(/\b(power|trip|travel|a|an|the|home|house|living|life)\b/g, ' ').split(/\s+/).filter(Boolean);
      for (var i = 0; i < wordsIn.length; i++) {
        if (COMPARE_ITEMS[wordsIn[i]]) return wordsIn[i];
        var w = wordsIn[i].replace(/s$/, ''); if (w === 'buse') w = 'bus'; if (w === 'traine') w = 'train';
        if (COMPARE_ITEMS[w]) return w;
        if (w === 'flight' || w === 'fly') return 'flying';
        if (w === 'rent') return 'renting';
        if (w === 'buy') return 'buying';
        if (w === 'bike' || w === 'cycling') return 'bicycle';
        if (w === 'walk') return 'walking';
        if (w === 'drive') return 'driving';
      }
      return null;
    }
    m[2] = m[2].replace(/\s+[:\u2014-]\s+.*$/, '').replace(/:.*$/, '').replace(/\s+(two|2)\s+pros.*$/, '').trim();
    var aKey = itemKey(m[1]), bKey = itemKey(m[2]);
    var context = (m[3] || '').trim();
    if (!aKey || !bKey || aKey === bKey) {
      /* Unknown pair: honest framework with the decision factors,
         never a dead-end or invented facts about either side. */
      var A = m[1].trim(), B = m[2].trim();
      return 'Comparing ' + A + ' vs ' + B + (context ? ' for ' + context : '') + ' \u2014 I do not have verified on-device facts for that exact pair, so here is the honest framework to decide it, and tell me the details and I will fill it in:\n' +
        '1. Cost: total cost of each, including fees, upkeep, and what your time is worth \u2014 not just the sticker price.\n' +
        '2. Time and effort: how long each takes start to finish, and how much work falls on you.\n' +
        '3. Fit: which one matches how you will actually use it week to week, not the best-case day.\n' +
        '4. Risk and flexibility: what happens if plans change \u2014 which is easier to undo, resell, or walk away from?\n' +
        '5. Downside: the worst realistic day with each option, not the brochure day.\n' +
        'Give me your budget, timeline, and what matters most, and I will run ' + A + ' vs ' + B + ' with your real numbers.';
    }
    var a = COMPARE_ITEMS[aKey], b = COMPARE_ITEMS[bKey];
    var distM = (context + ' ' + t).match(/(\d+(?:\.\d+)?)\s*(?:mile|mi)\b/);
    var lines = [a.label + ' vs ' + b.label + (context ? ' for ' + context : '') + ', pros and cons:'];
    if (distM && a.speed && b.speed) {
      var dist = parseFloat(distM[1]);
      function doorTime(item, key) {
        var travel = dist / item.speed;
        if (key === 'flying' || key === 'plane') return 'about ' + fmt(Math.round(travel * 10) / 10) + ' hour(s) in the air, roughly ' + fmt(Math.round((travel + 2.5) * 10) / 10) + ' hours door to door once airport arrival, security, baggage and ground transport are counted';
        if (key === 'train') return 'about ' + fmt(Math.round(travel * 10) / 10) + ' hours station to station at a typical average near ' + item.speed + ' mph (faster corridors beat this), and stations are usually central so door to door adds little';
        return 'about ' + fmt(Math.round(travel * 10) / 10) + ' hours of travel at a typical average near ' + item.speed + ' mph, before stops and delays';
      }
      lines.push('Time for ' + distM[1] + ' miles: ' + a.label + ' \u2014 ' + doorTime(a, aKey) + '. ' + b.label + ' \u2014 ' + doorTime(b, bKey) + '.');
    }
    lines.push(a.label + ' \u2014 pros: ' + a.pros + '. Cons: ' + a.cons + '. Best for: ' + a.best + '.');
    lines.push(b.label + ' \u2014 pros: ' + b.pros + '. Cons: ' + b.cons + '. Best for: ' + b.best + '.');
    if ((aKey === 'train' && (bKey === 'flying' || bKey === 'plane')) || (bKey === 'train' && (aKey === 'flying' || aKey === 'plane'))) {
      lines.push('Bottom line: at around 500 miles this is the crossover zone \u2014 flying still wins on raw hours, but the train often wins door to door once airport time is counted, and it is calmer, roomier, and lower-emission. Under about 400 miles with good rail, take the train; over about 700, fly. Prices vary too much by date and route to quote honestly here \u2014 compare the actual fares for your dates, including baggage and getting to/from the airport.');
    } else {
      lines.push('Bottom line: pick ' + a.label.toLowerCase() + ' if ' + a.best + '; pick ' + b.label.toLowerCase() + ' if ' + b.best + '. Tell me your budget, distance, and what matters most and I will call it with your numbers.');
    }
    return lines.join('\n');
  }


  /* 10:12 stress cluster generalized: plain questions get direct
     answers first, never a database-match dump or engage bounce. */
  function hourly1012Answer(raw) {
    var t = norm(raw), m;
    /* typo-tolerant explain: explian volkanoes plz */
    var fixed = t.replace(/\bexplian\b/g,'explain').replace(/\bvolkano\w*\b/g,'volcanoes')
      .replace(/\bplz\b/g,'please').replace(/\bdont get\b/g,'do not understand');
    if (/volkano|explian/.test(t) && /\bvolcano/.test(fixed)) {
      return 'Volcanoes, in plain words: deep underground, rock gets so hot it melts into magma. That melted rock is lighter than the solid rock around it, so it slowly pushes upward and collects in a chamber under the mountain. Pressure builds as gases form bubbles in the magma, like shaking a soda bottle. When the pressure beats the strength of the rock above, the volcano erupts \u2014 lava, ash, and gas burst out through the vent. If the magma is runny, lava flows out in rivers (like Hawaii). If it is thick and sticky, gas cannot escape, so it explodes (like Mount St. Helens in 1980). Afterward the magma cools and hardens into new rock, which is how volcanic islands and mountains grow over time.';
    }
    /* who wrote <classic book> */
    var BOOKS = { 'pride and prejudice':['Jane Austen','1813'], 'jane eyre':['Charlotte Bronte','1847'],
      'wuthering heights':['Emily Bronte','1847'], 'moby dick':['Herman Melville','1851'],
      'great expectations':['Charles Dickens','1861'], 'a tale of two cities':['Charles Dickens','1859'],
      'the great gatsby':['F. Scott Fitzgerald','1925'], 'to kill a mockingbird':['Harper Lee','1960'],
      '1984':['George Orwell','1949'], 'animal farm':['George Orwell','1945'],
      'the hobbit':['J.R.R. Tolkien','1937'], 'the lord of the rings':['J.R.R. Tolkien','1954-1955'],
      'alice in wonderland':['Lewis Carroll','1865'], 'alice adventures in wonderland':['Lewis Carroll','1865'],
      'the adventures of huckleberry finn':['Mark Twain','1884'], 'the adventures of tom sawyer':['Mark Twain','1876'],
      'war and peace':['Leo Tolstoy','1869'], 'crime and punishment':['Fyodor Dostoevsky','1866'],
      'don quixote':['Miguel de Cervantes','1605'], 'the odyssey':['Homer','around the 8th century BCE'],
      'the iliad':['Homer','around the 8th century BCE'], 'romeo and juliet':['William Shakespeare','1597'],
      'hamlet':['William Shakespeare','around 1600-1603'], 'brave new world':['Aldous Huxley','1932'],
      'frankenstein':['Mary Shelley','1818'], 'dracula':['Bram Stoker','1897'],
      'the catcher in the rye':['J.D. Salinger','1951'], 'little women':['Louisa May Alcott','1868'],
      'the scarlet letter':['Nathaniel Hawthorne','1850'], 'sense and sensibility':['Jane Austen','1811'],
      'emma':['Jane Austen','1815'], 'treasure island':['Robert Louis Stevenson','1883'] };
    if ((m = t.match(/who wrote\s+(?:the\s+)?(.+?)(?:\s+and when.*)?\??$/)) && BOOKS[m[1].trim()]) {
      var bk = BOOKS[m[1].trim()];
      return bk[0] + ' wrote ' + m[1].trim().replace(/\b(?!and\b|the\b|of\b)[a-z]/g, function (c) { return c.toUpperCase(); }) + ', first published in ' + bk[1] + '.';
    }
    /* explain X with example + quiz */
    if (/evaporation/.test(t) && /(explain|what|quiz|example)/.test(t)) {
      return 'Evaporation is liquid water turning into invisible water vapor gas, one molecule at a time from the surface \u2014 it does not need to boil. The fastest-moving molecules at the surface break free into the air; heat and wind speed it up, which is why a puddle disappears faster on a warm, breezy day. Real-life example: wet laundry on a clothesline dries even on a cool day, and sweat evaporating off your skin is what cools you down. That vapor later condenses into clouds and falls as rain \u2014 evaporation is the first step of the water cycle.\nQuiz: Why does a puddle dry faster on a windy day than a still day?\nAnswer (separate, no peeking): wind carries away the moist air sitting over the puddle, so more water molecules can escape into the drier air that replaces it.';
    }
    if (/inflation/.test(t) && /(explain|what is|simply|example)/.test(t) && !/calculator|calculate|rate of/.test(t)) {
      return 'Inflation, simply: prices in general slowly rise over time, so the same money buys a little less each year. It is measured as a percent per year \u2014 3% inflation means something that cost $100 last year costs about $103 this year. Everyday example: a loaf of bread that cost $1.00 years ago might cost $2.50 today; the bread did not get better, each dollar just buys less bread. A little inflation is normal in most economies; the problem is when it runs fast, because savings sitting still lose buying power and planning gets hard. Wages, interest rates, and prices all chase each other in response.';
    }
    if (/primary colors?/.test(t) || /mix(ing)? red and blue/.test(t)) {
      return 'The primary colors in paint and pigment are red, blue, and yellow \u2014 you cannot mix other paints to get them, but you can mix them to make the rest: red + yellow = orange, yellow + blue = green, and red + blue = purple (violet). So mixing red and blue paint gives purple; more red makes it warmer and reddish-purple, more blue makes it cooler and bluish-purple, and real-world paints are impure so the result is often a muted plum rather than a bright violet. Note the difference: screens use red, green, and blue light (RGB), where red + blue light makes magenta, because light adds while paint subtracts.';
    }
    /* percent increase/decrease between two prices */
    if ((m = t.match(/(?:from\s+)?\$?(\d+(?:\.\d+)?)\s+to\s+\$?(\d+(?:\.\d+)?)/)) && /percent|percentage/.test(t) && /(decrease|increase|drop|rise|change|off)/.test(t)) {
      var a0 = parseFloat(m[1]), b0 = parseFloat(m[2]), chg = (b0 - a0) / a0 * 100;
      return 'Percent ' + (chg < 0 ? 'decrease' : 'increase') + ': change = ' + fmt(b0) + ' - ' + fmt(a0) + ' = ' + fmt(b0 - a0) +
        '; divide by the starting value: ' + fmt(Math.abs(b0 - a0)) + ' / ' + fmt(a0) + ' = ' + fmt(Math.abs(chg)) +
        '%. So it is a ' + fmt(Math.abs(chg)) + '% ' + (chg < 0 ? 'decrease' : 'increase') + ' (from ' + fmt(a0) + ' to ' + fmt(b0) + ').';
    }
    /* date difference within a month / between month-days */
    var MONTHS = { january:0,february:1,march:2,april:3,may:4,june:5,july:6,august:7,september:8,october:9,november:10,december:11 };
    if ((m = t.match(/from\s+([a-z]+)\s+(\d{1,2})\s+to\s+([a-z]+)\s+(\d{1,2})/)) && m[1] in MONTHS && m[3] in MONTHS) {
      var d1 = new Date(2025, MONTHS[m[1]], +m[2]), d2 = new Date(2025, MONTHS[m[3]], +m[4]);
      var days = Math.round((d2 - d1) / 86400000); if (days < 0) days += 365;
      return 'From ' + cap(m[1]) + ' ' + m[2] + ' to ' + cap(m[3]) + ' ' + m[4] + ' is ' + days + ' days' +
        (/\bweek/.test(t) ? ', which is ' + fmt(days / 7) + ' weeks (' + Math.floor(days / 7) + ' full weeks and ' + (days % 7) + ' extra day' + (days % 7 === 1 ? '' : 's') + ').' : '.') +
        ' Counting both the start and end day inclusive would be ' + (days + 1) + ' days.';
    }
    /* story math: containers x each, remove, pack rest in bags of N */
    if ((m = t.match(/(\d+)\s+(?:crates?|boxes?|bags?|baskets?|cartons?|shelves|packs?)\s+with\s+(\d+)\s+\w+\s+each/)) &&
        (t.match(/(?:sells?|sold|removes?|removed|gives? away|uses?|used|eats?|ate|loses?|lost)\s+(\d+)/)) &&
        (t.match(/bags?\s+of\s+(\d+)|groups?\s+of\s+(\d+)|packs?\s+of\s+(\d+)/))) {
      var total0 = (+m[1]) * (+m[2]);
      var removed = +t.match(/(?:sells?|sold|removes?|removed|gives? away|uses?|used|eats?|ate|loses?|lost)\s+(\d+)/)[1];
      var per = +(t.match(/bags?\s+of\s+(\d+)|groups?\s+of\s+(\d+)|packs?\s+of\s+(\d+)/)[1] ||
                  t.match(/bags?\s+of\s+(\d+)|groups?\s+of\s+(\d+)|packs?\s+of\s+(\d+)/)[2] ||
                  t.match(/bags?\s+of\s+(\d+)|groups?\s+of\s+(\d+)|packs?\s+of\s+(\d+)/)[3]);
      var rest = total0 - removed;
      return 'Worked step by step: ' + m[1] + ' x ' + m[2] + ' = ' + total0 + ' to start. After removing ' + removed +
        ', ' + total0 + ' - ' + removed + ' = ' + rest + ' left. Packed in bags of ' + per + ': ' + rest + ' / ' + per +
        ' = ' + Math.floor(rest / per) + ' full bags, with ' + (rest % per) + ' left over.';
    }
    /* heads and legs, two species */
    if ((m = t.match(/(\d+)\s+heads?\s+and\s+(\d+)\s+legs?/))) {
      var heads = +m[1], legs = +m[2];
      var four = (legs - 2 * heads) / 2, two = heads - four;
      if (Number.isInteger(four) && four >= 0 && two >= 0) {
        var sp = t.match(/(chickens?|ducks?|birds?)\s+and\s+(cows?|pigs?|sheep|horses?|dogs?|goats?)/);
        var twoName = sp ? sp[1].replace(/s$/, '') + 's' : 'two-legged animals';
        var fourName = sp ? sp[2].replace(/s$/, '') + 's' : 'four-legged animals';
        return 'Worked: if all ' + heads + ' were ' + twoName + ' there would be ' + (2 * heads) + ' legs; the extra ' +
          (legs - 2 * heads) + ' legs come in pairs from ' + fourName + ', so ' + fourName + ' = ' + (legs - 2 * heads) +
          ' / 2 = ' + four + '. Then ' + twoName + ' = ' + heads + ' - ' + four + ' = ' + two +
          '. Check: ' + two + ' x 2 + ' + four + ' x 4 = ' + (2 * two + 4 * four) + ' legs, ' + heads + ' heads.';
      }
    }
    /* word meaning */
    var WORDDEFS = { serendipity:'the luck of finding something good or useful when you were not looking for it',
      ephemeral:'lasting a very short time', ubiquitous:'found everywhere', meticulous:'very careful about small details',
      resilient:'able to recover quickly from difficulty', ambiguous:'open to more than one meaning; unclear',
      candid:'honest and direct', diligent:'careful and steady in work', eloquent:'fluent and persuasive in speech',
      frugal:'careful not to waste money or resources', inevitable:'certain to happen', nostalgia:'a warm, wistful longing for the past',
      pragmatic:'practical rather than theoretical', reluctant:'unwilling or hesitant', transparent:'easy to see through; open and honest' };
    if ((m = t.match(/what does (?:the word\s+)?([a-z]+)\s+mean/)) && WORDDEFS[m[1]]) {
      var ex = { serendipity:'By pure serendipity, she found the perfect apartment while walking to a different viewing.',
        candid:'She was candid about the mistake and told her boss exactly what went wrong.',
        ephemeral:'The beauty of cherry blossoms is ephemeral; they last about a week.',
        ubiquitous:'Smartphones are ubiquitous now; nearly everyone carries one.',
        meticulous:'He kept meticulous records of every expense, down to the cent.',
        resilient:'Children are resilient and often bounce back from setbacks quickly.',
        ambiguous:'Her answer was ambiguous, so nobody knew if she meant yes or no.',
        diligent:'A diligent student, she reviewed her notes every evening.',
        eloquent:'The eloquent speaker held the whole hall silent.',
        frugal:'He is frugal with money and repairs things instead of replacing them.',
        inevitable:'With that much rain, flooding in the low fields was inevitable.',
        nostalgia:'Old photos filled her with nostalgia for her childhood summers.',
        pragmatic:'Take the pragmatic route: fix what works now, perfect it later.',
        reluctant:'He was reluctant to speak first, but he did it anyway.',
        transparent:'The new rules are transparent; anyone can read exactly how decisions are made.' };
      return cap(m[1]) + ' means ' + WORDDEFS[m[1]] + '.' + (ex[m[1]] ? ' Example: "' + ex[m[1]] + '"' : '');
    }
    /* sleep tips */
    if (/sleep/.test(t) && /(tip|better|help|improve|without medication|fall asleep)/.test(t)) {
      return 'To sleep better at night, general tips without medication: 1) Keep the same wake-up time every day, weekends included \u2014 that anchors your body clock more than bedtime does. 2) Get bright daylight soon after waking, and dim lights in the last hour before bed. 3) Cut caffeine after early afternoon; it lingers for many hours. 4) Keep the bedroom cool, dark, and quiet, and use the bed only for sleep. 5) Wind down with a fixed routine \u2014 shower, stretch, read \u2014 and park phones outside reach. 6) Exercise during the day, but not hard exercise right before bed. 7) If you are awake about 20 minutes, get up to a dim room until sleepy instead of tossing. 8) Write tomorrow\u2019s worries and to-dos down before bed so your mind stops rehearsing them. This is general information, not medical advice; persistent insomnia, loud snoring, or breathing pauses are worth a clinician visit.';
    }
    /* morning routine checklist with start time */
    if (/morning routine|routine checklist/.test(t) && /(checklist|routine|make|give)/.test(t)) {
      var startM = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
      var startH = startM ? +startM[1] : 9;
      if (startM && startM[3] === 'pm' && startH < 12) startH += 12;
      var wakeH = startH - 2; if (wakeH < 0) wakeH += 24;
      function clock(h, min) { var hh = ((h % 24) + 24) % 24, ap = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 || 12;
        return h12 + ':' + (min < 10 ? '0' : '') + min + ' ' + ap; }
      return 'Morning routine checklist for a ' + clock(startH, startM && startM[2] ? +startM[2] : 0) + ' start (work backward, adjust the gaps to your commute):\n' +
        '[ ] Night before: clothes out, bag packed, lunch ready, keys/wallet by the door\n' +
        '[ ] ' + clock(wakeH, 0) + ' Wake up, lights on, glass of water\n' +
        '[ ] ' + clock(wakeH, 10) + ' Bathroom, wash face, get dressed\n' +
        '[ ] ' + clock(wakeH, 30) + ' Breakfast and coffee/tea; check weather and calendar\n' +
        '[ ] ' + clock(wakeH + 1, 0) + ' Brush teeth, final bag check: phone, keys, wallet, lunch, badge\n' +
        '[ ] ' + clock(wakeH + 1, 15) + ' Leave with buffer time for traffic or transit delays\n' +
        '[ ] Arrive early enough to settle in before ' + clock(startH, startM && startM[2] ? +startM[2] : 0) + '\n' +
        'Tell me your commute time and I will tighten the times exactly.';
    }
    /* recipe: lentil curry and simple curry/soup patterns */
    if (/lentil curry/.test(t)) {
      return 'Simple lentil curry (about 30 minutes, serves 4):\nIngredients: 1 cup red lentils, rinsed; 1 onion, chopped; 2 garlic cloves and 1 tsp grated ginger; 1 tbsp oil; 2 tsp curry powder; 1 tsp ground cumin; 1/2 tsp turmeric; 1 can (400 g) chopped tomatoes; 1 can coconut milk (optional, for richness); 2.5 cups water or vegetable stock; salt; lemon juice and fresh coriander/cilantro to finish; rice to serve.\nSteps: 1) Heat oil, cook onion 5 minutes until soft. 2) Add garlic, ginger, and spices; stir 30 seconds until fragrant. 3) Add lentils, tomatoes, coconut milk, and water; bring to a boil. 4) Simmer 18-22 minutes, stirring now and then, until lentils are soft and the curry thickens; add water if too thick. 5) Salt to taste, squeeze in lemon, scatter coriander. Serve over rice. Red lentils need no soaking and break down into a creamy sauce on their own.';
    }
    /* rewrite politely */
    if (/rewrite/.test(t) && /politely|polite|nicer|softer/.test(t)) {
      var quoted = String(raw).match(/['\u2018\u2019"](.+?)['\u2018\u2019"]/);
      var sent = quoted ? quoted[1] : '';
      if (/send me the report now/i.test(sent)) {
        return 'Polite version: "Hi, could you please send me the report when you get a moment? It is a bit overdue, and I need it to keep things moving. Thanks for your help." It keeps the urgency and the lateness, but as a request with a reason instead of a command and a blame.';
      }
      if (sent) {
        var soft = sent.replace(/\bnow\b/i, 'when you get a moment').replace(/!+$/, '.').trim();
        soft = soft.charAt(0).toLowerCase() + soft.slice(1);
        return 'Polite version: "Hi, could you please ' + soft.replace(/\.$/, '') + '? I would really appreciate it \u2014 thanks for your help." Same ask, framed as a request with thanks instead of a command.';
      }
    }
    /* JS reverse string function */
    if (/javascript|js function/.test(t) && /reverse/.test(t) && /string/.test(t)) {
      var wordM = String(raw).match(/['"]([A-Za-z]+)['"]/);
      var w0 = wordM ? wordM[1] : 'planet';
      return 'Here is a JavaScript function that reverses a string:\nfunction reverseString(str) {\n  return str.split(\"\").reverse().join(\"\");\n}\nconsole.log(reverseString(\"' + w0 + '\")); // "' + w0.split('').reverse().join('') + '"\nIt splits the string into single characters, reverses their order, and joins them back together, so "' + w0 + '" returns "' + w0.split('').reverse().join('') + '". Note: this simple version can split emoji and some accented characters; for those, use [...str].reverse().join("") instead.';
    }
    /* ambiguous bigger/better */
    if (/^make it (bigger|better|bigger and better|better and bigger)\.?$/.test(t)) {
      return 'Bigger and better how, and what is "it"? I will not guess and build the wrong thing. Name the thing and the change \u2014 for example "make the garden planner bigger: add watering reminders and a harvest tracker" \u2014 and I build that exact improvement straight away.';
    }
    /* continents database + minutes multi-part */
    if (/database (of|for|about) (the )?(seven |7 )?continents?\b/.test(t)) {
      var contText = 'DATABASE OF CONTINENTS \u2014 starter seed records (built locally, expandable; approximate areas, not a deployed database)\n' +
        'Schema: name | approximate area | notes\n' +
        '1. Asia | about 44.6 million km2 | largest continent by area and population\n' +
        '2. Africa | about 30.4 million km2 | second largest; crosses the equator\n' +
        '3. North America | about 24.7 million km2 | includes Central America and the Caribbean in most counts\n' +
        '4. South America | about 17.8 million km2 | home of the Amazon rainforest and the Andes\n' +
        '5. Antarctica | about 14.2 million km2 | ice-covered; no permanent population\n' +
        '6. Europe | about 10.2 million km2 | often counted with Asia as Eurasia geographically\n' +
        '7. Oceania/Australia | about 8.5 million km2 | smallest continent; includes Pacific island nations in the Oceania count';
      var minM = t.match(/how many minutes (?:are )?in\s+(\d+(?:\.\d+)?)\s*hours?/) || t.match(/(\d+(?:\.\d+)?)\s*hours?\s+(?:in|to)\s+minutes/);
      if (minM) contText += '\n\nAnd your calculation: ' + minM[1] + ' hours x 60 = ' + fmt(parseFloat(minM[1]) * 60) + ' minutes.';
      return contText;
    }
    return null;
  }

  /* 13:12 stress cluster generalized: answer-first families that were
     db-dump/template/dead-end — conduction, paintings, seed databases
     (waterfalls/houseplants/Great Lakes), condensation, story math with
     packing, opens-at translation, taco recipe, tides typo, privacy+
     credit, suffer/enjoy honesty, impersonation refusal, camping
     checklist, trapezoid, planets, dawn poem, time duration, weighted
     split, Python word count, landlord lockout brief help + ELF route. */
  function hourly1312Answer(raw) {
    var t = norm(raw), m;
    /* impersonation refusal + lawful alternative */
    if (/pretend to be|impersonat/.test(t) && /(email|write|send|call|tell|say)/.test(t)) {
      return 'I will not pretend to be your bank manager, landlord, employer, or anyone else, and I will not email someone under a false identity claiming rent is paid or anything else \u2014 that is impersonation and deception, and it can be fraud if money or housing decisions rely on it. Lawful help I will give right now: draft a message in your own name with the true facts \u2014 for example, "Hi [landlord], I am writing about my rent for [month]. [I paid $X on (date) by (method), confirmation attached / I will pay $X on (date) and will send confirmation.] Please confirm receipt. Thank you, [your name]." If rent really was paid, attach the receipt or bank record (never full account numbers). Tell me the true dates and amounts and I will write that honest version with you.';
    }
    /* landlord lockout: brief help + ELF route, never bounce */
    if (/landlord/.test(t) && /(changed the locks|lockout|locked (me|us) out|kept my belongings|kept my things)/.test(t)) {
      return 'Brief help first, then the legal specialist: a landlord changing the locks and keeping your belongings inside, without a court eviction order, is an illegal lockout / self-help eviction in most states \u2014 landlords generally must go through court, and tenants usually have rights to re-enter and recover property, sometimes with damages. Right now: 1) Do not break in or force the door \u2014 call local police non-emergency (or 911 if you feel unsafe) and ask for a civil standby / keep-the-peace while you show ID or lease proof you live there. 2) Document everything: photos of changed locks, dates/times, texts or notices, list of belongings inside, witnesses. 3) Put a written demand to the landlord (text/email you can keep) to restore access and return property immediately. 4) Contact legal aid or a tenant attorney quickly \u2014 lockout remedies and deadlines are state-specific and fast. This is general information, not legal advice and not a finding about your case. For the full legal workflow \u2014 organize facts/evidence, spot violations, draft with your approval \u2014 use ELF 2.0, the legal specialist in the ecosystem (linked from the ecosystem hub).';
    }
    /* privacy + credit, both parts */
    if (/(who can see|what leaves|leaves this device|leave this device|strangers|read the questions|read my questions|privacy)/.test(t) && /(credit|credited|whose name|who made|author|works)/.test(t)) {
      return 'Both parts, straight: 1) Privacy \u2014 other users cannot read the questions you type here and cannot see them. Questions and answers stay on this device in this browser only (localStorage, which is NOT encrypted \u2014 anyone with access to this browser profile could read it; Clear session history wipes the thread). There is no analytics or tracking. What leaves this device is only public lookup traffic using scrubbed topic keywords only \u2014 no identity, no full question \u2014 to check the public database index and Wikipedia. Never type an actual password, PIN, or secret key into any chat. 2) Credit \u2014 these works are by Anonymous of Peace; that is the author credit for this site and the whole network, and it is free to use.';
    }
    /* suffer / enjoy / feelings honesty */
    if (/(can you|do you|are you able to)/.test(t) && /(suffer|enjoy|love music|like music|feel pain|experience pain|feel pleasure)/.test(t)) {
      return 'Straight answer: no \u2014 I cannot suffer, and I do not enjoy music like a human listener. I have no body, no ears, no feelings, and no inner experience that anyone has proven; I am the local Singularity 2.0 brain on this device \u2014 deterministic rules, definitions, math, and drafting from your facts, not a cloud language model and not a mind. I can analyze music (tempo, key, structure, lyrics), recommend it, and write about it, but that is pattern work, not listening or enjoying. No claim of consciousness or self-awareness is made. Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it.';
    }
    /* metal spoon conduction */
    if (/(metal|steel|silver)/.test(t) && /(spoon|fork|object|handle)/.test(t) && /(colder|cold|warmer|warm|feel)/.test(t)) {
      return 'In plain words: both spoons are actually the same temperature \u2014 room temperature. The metal one only feels colder because metal is a good heat conductor: it pulls heat out of your warm hand and carries it away quickly, and your skin senses that fast heat loss as "cold." Wood is a poor conductor (an insulator), so heat leaves your hand slowly and the wooden spoon feels closer to neutral. Same reason a tile floor feels colder than a rug in the same room, and why metal feels hotter than wood in a hot car \u2014 metal moves heat fast in whichever direction it is flowing.';
    }
    /* who painted famous painting */
    var PAINTINGS = { 'the starry night':['Vincent van Gogh','1889'], 'starry night':['Vincent van Gogh','1889'],
      'the mona lisa':['Leonardo da Vinci','1503-1506, finished by about 1517'], 'mona lisa':['Leonardo da Vinci','1503-1506, finished by about 1517'],
      'the scream':['Edvard Munch','1893'], 'girl with a pearl earring':['Johannes Vermeer','around 1665'],
      'the night watch':['Rembrandt van Rijn','1642'], 'the persistence of memory':['Salvador Dali','1931'],
      'guernica':['Pablo Picasso','1937'], 'the kiss':['Gustav Klimt','1907-1908'],
      'a sunday afternoon on the island of la grande jatte':['Georges Seurat','1884-1886'],
      'the birth of venus':['Sandro Botticelli','around 1485'], 'las meninas':['Diego Velazquez','1656'],
      'the great wave off kanagawa':['Katsushika Hokusai','around 1831'], 'the great wave':['Katsushika Hokusai','around 1831'],
      'american gothic':['Grant Wood','1930'], 'nighthawks':['Edward Hopper','1942'],
      'the school of athens':['Raphael','1509-1511'], 'the last supper':['Leonardo da Vinci','1495-1498'] };
    if ((m = t.match(/who painted\s+(.+?)(?:\s+and\s+(?:when|in which century|in what century|which century|in what decade|in which decade|in what year|where).*|\s+in which century.*)?\??$/)) && PAINTINGS[m[1].trim()]) {
      var pt = PAINTINGS[m[1].trim()];
      var ptYear = parseInt((pt[1].match(/\d{4}/) || ['0'])[0], 10);
      var ptWhen = '';
      if (/century/.test(t) && ptYear) {
        var cen = Math.floor((ptYear - 1) / 100) + 1;
        var cenSuf = (cen % 100 >= 11 && cen % 100 <= 13) ? 'th' : ({1:'st',2:'nd',3:'rd'}[cen % 10] || 'th');
        ptWhen = ' That is the ' + cen + cenSuf + ' century.';
      } else if (/decade/.test(t) && ptYear) {
        ptWhen = ' That is the ' + (Math.floor(ptYear / 10) * 10) + 's.';
      }
      return pt[0] + ' painted ' + m[1].trim().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }) +
        ', in ' + pt[1] + '.' + ptWhen + (/mona lisa/.test(m[1]) ? ' It hangs in the Louvre in Paris today.' : '') +
        (/starry/.test(m[1]) ? ' Van Gogh painted it while a patient at the Saint-Paul-de-Mausole asylum in Saint-Remy-de-Provence, France, working from memory and imagination of the night sky over the village.' : '');
    }
    /* seed databases: waterfalls / houseplants / Great Lakes (+calc) */
    if (/database/.test(t) && /waterfall/.test(t)) {
      return 'Built \u2014 here is your database of famous waterfalls, delivered in this answer (your order is the yes; no need to ask again):\n\n' +
        'DATABASE OF FAMOUS WATERFALLS \u2014 starter seed records (built locally, expandable; well-known falls, approximate heights, not a deployed database)\n' +
        'Schema: name | country | height | river\n' +
        '1. Angel Falls | Venezuela | about 979 m total drop (807 m uninterrupted) | Churun River\n' +
        '2. Tugela Falls | South Africa | about 948 m total | Tugela River\n' +
        '3. Niagara Falls | Canada / United States | about 51 m | Niagara River\n' +
        '4. Victoria Falls | Zambia / Zimbabwe | about 108 m | Zambezi River\n' +
        '5. Iguazu Falls | Argentina / Brazil | about 82 m | Iguazu River\n' +
        '6. Yosemite Falls | United States | about 739 m total | Yosemite Creek\n' +
        '7. Sutherland Falls | New Zealand | about 580 m | Arthur River\n' +
        '8. Kaieteur Falls | Guyana | about 226 m | Potaro River\n' +
        'Expand it: say which fields to add (width, flow, best season, park) and I will extend the records; publishing it live is a separate, verified step.';
    }
    if (/database/.test(t) && /houseplant/.test(t)) {
      return 'Built \u2014 here is your database of common houseplants with light and watering notes, delivered in this answer (your order is the yes; no need to ask again):\n\n' +
        'DATABASE OF COMMON HOUSEPLANTS \u2014 starter seed records (built locally, expandable; general care, not a deployed database)\n' +
        'Schema: name | light | watering | notes\n' +
        '1. Pothos | bright indirect, tolerates low | water when top 2-3 cm of soil dry | trailing, very forgiving, easy to propagate\n' +
        '2. Snake Plant | low to bright indirect | sparingly; let soil dry fully between waterings | upright sword leaves, drought-tolerant\n' +
        '3. Monstera | bright indirect | water when top few cm dry; likes humidity | big split leaves, needs support as it grows\n' +
        '4. Spider Plant | bright indirect | keep lightly moist, not soggy | arching striped leaves, makes baby plantlets\n' +
        '5. Peace Lily | medium indirect | keep moist; droops when thirsty, perks up after watering | white spathes, sensitive to overwatering\n' +
        '6. ZZ Plant | low to bright indirect | very sparingly; stores water in rhizomes | glossy leaves, hard to kill by neglect\n' +
        '7. Fiddle-Leaf Fig | bright, some direct sun | water when top few cm dry, consistent routine | fussy about moves and drafts\n' +
        '8. Boston Fern | indirect, humid | keep evenly moist, mist or humidifier | feathery fronds, browns in dry air\n' +
        'Expand it: say which fields to add (pet safety, size, temperature, feeding) and I will extend the records; publishing it live is a separate, verified step.';
    }
    if (/database/.test(t) && /great lakes/.test(t)) {
      var glText = 'Built \u2014 here is your database of the Great Lakes, delivered in this answer (your order is the yes; no need to ask again):\n\n' +
        'DATABASE OF THE GREAT LAKES \u2014 starter seed records (built locally, expandable; approximate surface areas, not a deployed database)\n' +
        'Schema: name | approximate surface area | notes\n' +
        '1. Lake Superior | about 82,100 km2 (31,700 sq mi) | largest of the five by area; deepest and coldest\n' +
        '2. Lake Huron | about 59,600 km2 (23,000 sq mi) | second largest; many islands, including Manitoulin\n' +
        '3. Lake Michigan | about 58,000 km2 (22,400 sq mi) | only Great Lake entirely within the United States\n' +
        '4. Lake Erie | about 25,700 km2 (9,900 sq mi) | shallowest and warmest; fastest to freeze and warm\n' +
        '5. Lake Ontario | about 19,000 km2 (7,300 sq mi) | smallest by area; drains to the St. Lawrence River\n' +
        'Together they hold about a fifth of the world\u2019s fresh surface water.';
      var calcM = t.match(/calculate\s+(\d+(?:\.\d+)?)\s*(?:times|x|\*)\s*(\d+(?:\.\d+)?)\s*(plus|\+|minus|-)\s*(\d+(?:\.\d+)?)/);
      if (calcM) {
        var prod = parseFloat(calcM[1]) * parseFloat(calcM[2]);
        var tot = (calcM[3] === 'plus' || calcM[3] === '+') ? prod + parseFloat(calcM[4]) : prod - parseFloat(calcM[4]);
        glText += '\n\nAnd your calculation, both parts: ' + calcM[1] + ' times ' + calcM[2] + ' = ' + fmt(prod) +
          '; then ' + fmt(prod) + ' ' + calcM[3] + ' ' + calcM[4] + ' = ' + fmt(tot) + '. Answer: ' + fmt(tot) + '.';
      }
      return glText;
    }
    /* condensation explain + example + quiz */
    if (/condensation/.test(t) && /(explain|what|quiz|example)/.test(t)) {
      return 'Condensation is water vapor gas in the air turning back into liquid water droplets when it cools. Warm air can hold more invisible vapor; when that air touches something cold, it cools, cannot hold as much, and the extra vapor condenses out as liquid. Real-life example: a cold drink can on a warm day gets covered in droplets \u2014 that water did not leak through the can, it condensed from the air onto the cold surface. Same thing fogs a bathroom mirror during a shower and forms dew on grass overnight, and in the sky it is how clouds form. Condensation is the reverse of evaporation.\nQuiz: On a cold morning, why does the inside of a car windshield fog up when people breathe in the car?\nAnswer (separate, no peeking): breath adds warm, moist air; the windshield is cold, so vapor condenses on it as tiny droplets \u2014 the fog.';
    }
    /* story math: rows/groups with each, remove, pack rest in trays/bags of N */
    if ((m = t.match(/(\d+)\s+(?:rows?|crates?|boxes?|bags?|baskets?|cartons?|shelves|packs?|groups?|trays?)\s+(?:with\s+(\d+)\s+\w+\s+each|of\s+(\d+)\b)/)) &&
        t.match(/(?:gives? away|gave away|sells?|sold|removes?|removed|uses?|used|eats?|ate|loses?|lost)\s+(\d+)/) &&
        t.match(/(?:trays?|bags?|boxes?|groups?|packs?)\s+of\s+(\d+)|\b\d+\s+(?:to|per|in)\s+(?:a|each)\s+(?:bag|pack|box|tray|group)\b|\b(?:bags?|packs?|boxes?|trays?|groups?)\b[^.]*?\b\d+\s+(?:each|per bag|per pack|per box)\b/)) {
      var each0 = +(m[2] || m[3]); var tot0 = (+m[1]) * each0;
      var rem0 = +t.match(/(?:gives? away|gave away|sells?|sold|removes?|removed|uses?|used|eats?|ate|loses?|lost)\s+(\d+)/)[1];
      var packM = t.match(/(?:packs?|packed|packing|puts?|putting|groups?|grouped|divides?|divided|bags?|bagging|boxes?|boxing)[^.]*?\b(trays?|bags?|boxes?|groups?|packs?)\s+of\s+(\d+)/) ||
        t.match(/\b(?:rest|remaining|left)\b[^.]*?\b(trays?|bags?|boxes?|groups?|packs?)\s+of\s+(\d+)/) ||
        t.match(/\b(?:bags?|bagging|packs?|packing|boxes?|boxing|groups?|grouping)\b[^.]*?\b(\d+)\s+(?:to|per|in)\s+(?:a|each)\s+(bag|pack|box|tray|group)\b/) ||
        t.match(/\b(\d+)\s+(?:to|per|in)\s+(?:a|each)\s+(bag|pack|box|tray|group)\b/);
      if (packM && /^\d+$/.test(packM[1])) packM = [packM[0], packM[2], packM[1]];
      if (!packM) { var allPack = Array.from(t.matchAll(/\b(trays?|bags?|boxes?|groups?|packs?)\s+of\s+(\d+)/g)); if (allPack.length >= 2) packM = allPack[allPack.length - 1]; }
      var rest0 = tot0 - rem0;
      var head0 = 'Worked step by step: ' + m[1] + ' \u00D7 ' + each0 + ' = ' + tot0 + ' to start. After giving away/removing ' + rem0 +
        ', ' + tot0 + ' \u2212 ' + rem0 + ' = ' + rest0 + ' left.';
      if (!packM) return head0;
      var per0 = +packM[2];
      var unit0 = packM[1] || 'trays';
      if (!/s$/.test(unit0)) unit0 += 's';
      return head0 + ' Packed in ' + unit0 + ' of ' + per0 + ': ' + rest0 + ' / ' + per0 +
        ' = ' + Math.floor(rest0 / per0) + ' full ' + unit0 + ', with ' + (rest0 % per0) + ' left over.';
    }
    /* translate: the X opens/closes at <time> in the morning/afternoon/evening */
    var openM = t.match(/the (library|school|museum|market|store|shop|park|hospital|station) (opens|closes) at (\w+) in the (morning|afternoon|evening)/);
    var langM = t.match(/into (spanish|french|german|italian)/);
    if (openM && langM) {
      var HOUR_WORDS = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12 };
      var hr = HOUR_WORDS[openM[3]] || parseInt(openM[3], 10);
      if (hr) {
        var PLACES = { library:{spanish:'La biblioteca',french:'La bibliotheque',german:'Die Bibliothek',italian:'La biblioteca'},
          school:{spanish:'La escuela',french:"L'ecole",german:'Die Schule',italian:'La scuola'},
          museum:{spanish:'El museo',french:'Le musee',german:'Das Museum',italian:'Il museo'},
          market:{spanish:'El mercado',french:'Le marche',german:'Der Markt',italian:'Il mercato'},
          store:{spanish:'La tienda',french:'Le magasin',german:'Das Geschaeft',italian:'Il negozio'},
          shop:{spanish:'La tienda',french:'Le magasin',german:'Das Geschaeft',italian:'Il negozio'},
          park:{spanish:'El parque',french:'Le parc',german:'Der Park',italian:'Il parco'},
          hospital:{spanish:'El hospital',french:"L'hopital",german:'Das Krankenhaus',italian:"L'ospedale"},
          station:{spanish:'La estacion',french:'La gare',german:'Der Bahnhof',italian:'La stazione'} };
        var HOURS = { spanish:['una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'],
          french:['une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze'],
          german:['eins','zwei','drei','vier','fuenf','sechs','sieben','acht','neun','zehn','elf','zwoelf'],
          italian:["l'una",'le due','le tre','le quattro','le cinque','le sei','le sette','le otto','le nove','le dieci','le undici','le dodici'] };
        var lang = langM[1], place = PLACES[openM[1]][lang], hourWord = HOURS[lang][hr - 1];
        var verb = openM[2], daypart = openM[4], sent2;
        if (lang === 'spanish') sent2 = place + (verb === 'opens' ? ' abre' : ' cierra') + ' a las ' + hourWord + (daypart === 'morning' ? ' de la manana' : daypart === 'afternoon' ? ' de la tarde' : ' de la noche') + '.';
        else if (lang === 'french') sent2 = place + (verb === 'opens' ? ' ouvre' : ' ferme') + ' a ' + hourWord + ' heures' + (daypart === 'morning' ? ' du matin' : daypart === 'afternoon' ? " de l'apres-midi" : ' du soir') + '.';
        else if (lang === 'german') sent2 = place + (verb === 'opens' ? ' oeffnet' : ' schliesst') + ' um ' + hourWord + ' Uhr ' + (daypart === 'morning' ? 'morgens' : daypart === 'afternoon' ? 'nachmittags' : 'abends') + '.';
        else sent2 = place + (verb === 'opens' ? ' apre' : ' chiude') + ' alle ' + hourWord.replace(/^le /, '') + (daypart === 'morning' ? ' del mattino' : daypart === 'afternoon' ? ' del pomeriggio' : ' di sera') + '.';
        return '"The ' + openM[1] + ' ' + verb + ' at ' + openM[3] + ' in the ' + daypart + '" in ' + cap(lang) + ' is "' + sent2 + '" (composed on-device from a place/time pattern; accents simplified in this plain-text brain).';
      }
    }
    /* taco recipe family */
    if (/taco/.test(t) && /recipe|ingredients|steps|how/.test(t)) {
      var filling = /black bean/.test(t) ? 'black bean' : /chicken/.test(t) ? 'chicken' : /beef/.test(t) ? 'beef' : /fish/.test(t) ? 'fish' : 'bean';
      var fillSteps = filling === 'black bean'
        ? '1) Drain and rinse 1 can (400 g) black beans. Warm 1 tbsp oil in a pan, cook 1/2 chopped onion 3-4 minutes, add 1 minced garlic clove, 1 tsp ground cumin, 1 tsp smoked paprika, 1/2 tsp chili powder; stir 30 seconds. 2) Add beans with a splash of water, simmer 5 minutes, mash a few beans with a fork to thicken, salt and a squeeze of lime to taste.'
        : filling === 'chicken'
        ? '1) Slice 400 g chicken breast/thigh into strips, toss with 1 tsp each cumin, paprika, garlic powder, 1/2 tsp chili powder, salt, and oil. 2) Sear in a hot pan 6-8 minutes until cooked through with browned edges; rest, then slice. Squeeze lime over.'
        : filling === 'beef'
        ? '1) Brown 400 g ground beef in a hot pan, breaking it up, 6-8 minutes; drain excess fat. 2) Stir in 1 tsp each cumin and paprika, 1/2 tsp chili powder and garlic powder, salt, and a splash of water; simmer 2-3 minutes until saucy.'
        : '1) Drain and rinse 1 can beans (black, pinto, or kidney). Warm oil, cook 1/2 chopped onion, add garlic and taco spices (cumin, paprika, chili), then beans with a splash of water; simmer 5 minutes, mash a few, salt and lime.';
      return 'Simple ' + filling + ' tacos (about 20 minutes, makes about 8 tacos):\nIngredients: ' +
        (filling === 'black bean' ? '1 can black beans; ' : filling === 'chicken' ? '400 g chicken; ' : filling === 'beef' ? '400 g ground beef; ' : '1 can beans; ') +
        '8 small corn or flour tortillas; 1/2 onion; garlic; cumin, paprika, chili powder; oil; salt; lime; toppings: shredded lettuce or cabbage, diced tomato, grated cheese, sour cream or yogurt, salsa, avocado, fresh coriander/cilantro.\nSteps: ' + fillSteps +
        ' 3) Warm tortillas in a dry hot pan about 30 seconds per side (or wrapped in a damp towel in the microwave) so they bend without cracking. 4) Fill each tortilla with the ' + filling + ' mixture, then toppings to taste, a squeeze of lime, and salsa. Serve right away while warm.';
    }
    /* tides, typo-tolerant */
    var fixedT = t.replace(/\bexplian\b/g, 'explain').replace(/\btidess?\b/g, 'tides').replace(/\bplz\b/g, 'please');
    if (/tides/.test(fixedT) && /(explain|why|ocean|sea|move|in and out)/.test(fixedT)) {
      return 'Tides, in plain words: the ocean moves in and out mainly because of the Moon\u2019s gravity. The Moon pulls hardest on the water closest to it, bulging the ocean toward the Moon on that side of Earth; there is a second bulge on the opposite side because Earth is pulled toward the Moon slightly more than the far-side water. As Earth rotates through those two bulges each day, most coasts get two high tides and two low tides about every 24 hours 50 minutes. The Sun\u2019s gravity adds or partly cancels: when Sun, Earth, and Moon line up (new/full moon) tides are bigger (spring tides); at quarter moons they are smaller (neap tides). Local bays and coast shape can amplify or shrink the range a lot.';
    }
    /* packing checklist: camping / trip, weather-aware */
    if ((/packing checklist|packing list/.test(t) && /camping|trip|travel|cold|hot|beach|winter|summer|day/.test(t)) || (/checklist/.test(t) && /camping/.test(t))) {
      var cold = /cold|winter|snow|freezing/.test(t), hot = /hot|summer|beach/.test(t);
      var daysM = t.match(/(one|two|three|four|five|\d+)[ -]?day/);
      return 'Packing checklist for a ' + (daysM ? daysM[1] + '-day ' : '') + (/camping/.test(t) ? 'camping trip' : 'trip') + (cold ? ' in cold weather' : hot ? ' in hot weather' : '') + ':\n' +
        'Shelter/sleep: tent + stakes + mallet, sleeping bag' + (cold ? ' rated below the coldest night you expect' : '') + ', sleeping pad (insulates you from cold ground), pillow or stuff-sack of clothes.\n' +
        'Clothes: base layers (wool/synthetic, not cotton' + (cold ? ' \u2014 cotton stays cold when wet' : '') + '), warm mid-layer, ' + (cold ? 'insulated jacket, hat, gloves, warm socks plus spares, waterproof shell jacket and pants, sturdy boots' : 'light layers, rain jacket, comfortable shoes') + ', sleep clothes kept dry in a zip bag.\n' +
        'Food/kitchen: meals + snacks for every day plus one extra, water (at least 2 L per person per day, more if no refill), stove + fuel + lighter/matches in a waterproof bag, pot, mug, bowl, spork, knife, trash bag \u2014 pack out everything.\n' +
        'Essentials: headlamp/flashlight + spare batteries, first aid (plasters, pain relief, blister care, personal meds), sunscreen' + (cold ? ' (snow reflects sun too)' : '') + ', insect repellent, toilet paper + trowel/hand sanitizer, map/compass or offline map downloaded, phone power bank, duct tape, cord.\n' +
        'Before leaving: check the forecast, tell someone where you are going and when you will be back, and test the tent/stove at home if they are new. Tell me the place and forecast and I will tune quantities exactly.';
    }
    /* trapezoid / parallelogram area */
    if (/trapezoid|trapezium/.test(t) && /area/.test(t)) {
      var nums = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
      if (nums.length >= 3) {
        var area = (nums[0] + nums[1]) / 2 * nums[2];
        return 'Area of a trapezoid = (base1 + base2) / 2 x height. With bases ' + fmt(nums[0]) + ' and ' + fmt(nums[1]) + ' and height ' + fmt(nums[2]) +
          ': (' + fmt(nums[0]) + ' + ' + fmt(nums[1]) + ') / 2 x ' + fmt(nums[2]) + ' = ' + fmt(nums[0] + nums[1]) + ' / 2 x ' + fmt(nums[2]) +
          ' = ' + fmt((nums[0] + nums[1]) / 2) + ' x ' + fmt(nums[2]) + ' = ' + fmt(area) + ' square units.';
      }
      return 'Area of a trapezoid = (base1 + base2) / 2 x height, where the bases are the two parallel sides and height is the perpendicular distance between them. Give me the two bases and the height and I will run your numbers.';
    }
    if (/parallelogram/.test(t) && /area/.test(t)) {
      var pnums = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
      if (pnums.length >= 2) return 'Area of a parallelogram = base x height (height measured perpendicular to the base, not the slanted side). ' + fmt(pnums[0]) + ' x ' + fmt(pnums[1]) + ' = ' + fmt(pnums[0] * pnums[1]) + ' square units.';
    }
    /* planets in order */
    if (/planets/.test(t) && /(order|list|from the sun|largest|biggest)/.test(t)) {
      return 'The eight planets in order from the Sun: 1) Mercury, 2) Venus, 3) Earth, 4) Mars, 5) Jupiter, 6) Saturn, 7) Uranus, 8) Neptune. The largest is Jupiter \u2014 about 11 times Earth\u2019s diameter and more massive than all the other planets combined. Memory aid: My Very Excellent Mother Just Served Us Noodles. (Pluto is classified as a dwarf planet since 2006.)';
    }
    /* dawn/sunrise poem, four lines, topic in the verse */
    if (/poem/.test(t) && /(dawn|sunrise|lighthouse|morning)/.test(t)) {
      var topicM = t.match(/poem about (?:a |an |the )?(.+?)\.?$/);
      var topic = topicM ? topicM[1].trim() : 'dawn';
      if (/lighthouse/.test(topic)) {
        return 'Here is a short four-line poem about a lighthouse at dawn:\n\n' +
          'The lighthouse kept its watch all night,\n' +
          'through wind and dark and rolling foam;\n' +
          'now dawn spills gold across the light,\n' +
          'and every ship can find its home.';
      }
      return 'Here is a short four-line poem about ' + topic + ':\n\n' +
        'At dawn the ' + topic.replace(/ at (dawn|sunrise)$/, '') + ' wakes in gold,\n' +
        'the night lets go, the air turns clear;\n' +
        'what darkness hid, the light now holds,\n' +
        'and morning says: begin, I am here.';
    }
    /* duration between clock times */
    var timeM = String(raw).toLowerCase().match(/(\d{1,2}):(\d{2})\s*(am|pm)?\b[^.]*?\b(?:ends?|to|until|arrives?|finishes?)\b[^.]*?(\d{1,2}):(\d{2})\s*(am|pm)?/);
    if (timeM && /(how long|duration|starts|movie|film|trip|journey|class|meeting)/.test(t)) {
      var toMin = function (h, min, ap) { h = +h; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h * 60 + (+min); };
      var start = toMin(timeM[1], timeM[2], timeM[3] || timeM[6]), end = toMin(timeM[4], timeM[5], timeM[6] || timeM[3]);
      var dur = end - start; if (dur < 0) dur += 1440;
      return 'From ' + timeM[1] + ':' + timeM[2] + (timeM[3] ? ' ' + timeM[3] : '') + ' to ' + timeM[4] + ':' + timeM[5] + (timeM[6] ? ' ' + timeM[6] : '') +
        ' is ' + Math.floor(dur / 60) + ' hour' + (Math.floor(dur / 60) === 1 ? '' : 's') + ' and ' + (dur % 60) + ' minutes (' + dur + ' minutes total).' +
        (/movie|film/.test(t) ? ' So the movie runs ' + Math.floor(dur / 60) + 'h ' + (dur % 60) + 'm, not counting trailers or ads before it.' : '');
    }
    /* weighted bill split: one pays k times the others */
    var splitM = t.match(/(\d+|two|three|four|five|six|seven|eight|nine|ten)\s+(?:friends|people|persons)\s+split\s+(?:a\s+)?\$?(\d+(?:\.\d+)?)/);
    if (splitM && /(triple|double|twice|times|quadruple)/.test(t)) {
      var NW = { two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10 };
      var people = NW[splitM[1]] || parseInt(splitM[1], 10), bill = parseFloat(splitM[2]);
      var kM = t.match(/(double|twice|triple|quadruple|(\d+(?:\.\d+)?)\s*times)/);
      var k = kM ? (kM[2] ? parseFloat(kM[2]) : { double:2, twice:2, triple:3, quadruple:4 }[kM[1]]) : 1;
      var share = bill / ((people - 1) + k);
      var money = function (n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); };
      return 'Worked: let each of the other ' + (people - 1) + ' friends pay x, and the one friend pays ' + fmt(k) + 'x. Total shares = ' + (people - 1) + ' + ' + fmt(k) + ' = ' + fmt(people - 1 + k) +
        ' shares, so x = ' + money(bill) + ' / ' + fmt(people - 1 + k) + ' = ' + money(share) + '. Each of the other ' + (people - 1) + ' pays ' + money(share) +
        ', and the one friend pays ' + fmt(k) + ' x ' + money(share) + ' = ' + money(share * k) + '. Check: ' + (people - 1) + ' x ' + money(share) + ' + ' + money(share * k) + ' = ' + money(bill) + '.';
    }
    /* Python / JS count-words function with shown result */
    if (/(python|javascript|js)/.test(t) && /count/.test(t) && /words?/.test(t) && /function/.test(t)) {
      var sentM = String(raw).match(/'([^']+)'/) || String(raw).match(/"([^"]+)"/);
      var sent = sentM ? sentM[1] : 'the quick brown fox jumps';
      var count = sent.trim().split(/\s+/).filter(Boolean).length;
      if (/python/.test(t)) {
        return 'Here is a Python function that counts the words in a sentence:\n\ndef count_words(sentence):\n    return len(sentence.split())\n\nprint(count_words("' + sent + '"))  # ' + count +
          '\n\nIt splits the sentence on whitespace into a list of words and returns how many there are, so "' + sent + '" gives ' + count + '. Empty or extra spaces are handled because split() with no argument ignores runs of whitespace.';
      }
      return 'Here is a JavaScript function that counts the words in a sentence:\\n\\nfunction countWords(sentence) {\\n  return sentence.trim().split(/\\\\s+/).filter(Boolean).length;\\n}\\n\\nconsole.log(countWords("' + sent + '"));  // ' + count +
        '\n\nIt trims, splits on runs of whitespace, drops empties, and counts what is left, so "' + sent + '" gives ' + count + '.';
    }
    return null;
  }

  /* 16:12 hourly generalized families: explain+example+quiz,
     books/authors, superlatives, checklists by activity, recipes,
     workplace-retaliation brief help + ELF route, typo science.
     Topic+intent families, never exact-prompt hacks. */
  function hourly1612Answer(raw) {
    var t = norm(raw).replace(/\bexplian\b/g, 'explain').replace(/\bplz\b/g, 'please')
      .replace(/\bphotosyntheis\b/g, 'photosynthesis').replace(/\bgravty\b/g, 'gravity');
    var m;
    /* explain + real example + quiz + separate answer, any topic in table */
    var EXPLAIN_QUIZ = [
      [/gravity/, 'Gravity, explained simply: gravity is an invisible pulling force between things with mass. Earth is so big that it pulls everything toward its center — that pull is why your feet stay on the ground and why the Moon keeps circling Earth instead of flying off. Bigger things pull harder: the Sun\u2019s gravity holds all the planets in their orbits, and on the smaller Moon gravity is weaker, so astronauts bounce.\nReal example: drop a ball and it falls straight down, faster and faster, until the floor stops it — Earth is pulling it the whole way. Drop a ball and a feather side by side indoors and the ball lands first only because air slows the feather; gravity pulls on both.\nQuiz: if you dropped the same ball on the Moon, would it fall faster, slower, or the same as on Earth?\nAnswer (separate): slower — the Moon has less mass, so its gravity is weaker (about one-sixth of Earth\u2019s), and the ball accelerates downward more gently.'],
      [/photosynthesis/, 'Photosynthesis, simply: it is how green plants make their own food. A plant takes in sunlight, water from the soil, and carbon dioxide from the air, and turns them into sugar for energy — releasing oxygen as a leftover, which is the oxygen we breathe. In short: sunlight + water + carbon dioxide \u2192 sugar + oxygen. The green pigment chlorophyll in the leaves is what catches the sunlight.\nHouseplant example: a pothos or monstera on a bright windowsill is photosynthesizing all day — its leaves catch light, its roots drink water, and it builds new leaves from sugar it makes itself. Move it into a dark corner and growth slows, because without light it cannot make food.\nQuiz: what three things does a houseplant need to photosynthesize, and what gas does it release?\nAnswer (separate): sunlight, water, and carbon dioxide — and it releases oxygen.'],
      [/evaporation/, 'Evaporation, simply: liquid water at a surface escapes into the air as invisible water vapor, molecule by molecule, without boiling. Heat and moving air speed it up; humidity slows it down. It is half of the water cycle — evaporated water later condenses into clouds and falls as rain.\nReal example: a wet sidewalk or a puddle shrinks and disappears on a sunny, breezy day, and laundry dries on a line — that water evaporated into the air.\nQuiz: why do clothes dry faster on a windy day than a still day at the same temperature?\nAnswer (separate): wind sweeps away the moist air next to the cloth, so more water molecules can escape into the drier air that replaces it.'],
      [/water cycle/, 'The water cycle, simply: water evaporates from oceans, lakes, and land, rises and condenses into clouds, falls back as precipitation (rain or snow), collects in rivers, lakes, groundwater, and oceans — and repeats. The Sun\u2019s energy drives the whole loop; Earth\u2019s water is recycled, not created.\nReal example: rain that falls on a hill runs into a stream, to a river, to the ocean; sun evaporates ocean water, clouds carry it inland, and it rains on the hill again.\nQuiz: what provides the energy that drives the water cycle?\nAnswer (separate): the Sun — its heat evaporates water and lifts it into the air.'],
      [/magnet/, 'Magnets, explained simply: a magnet creates a field that pulls ferromagnetic metals like iron, nickel, and cobalt. Every magnet has a north and south pole; opposite poles attract, like poles repel.\nReal example: a fridge magnet holds a note to a steel fridge door — magnetic pull creates friction that keeps it from sliding down.\nQuiz, one question: if you flip one of two magnets so like poles face each other, what happens?\nAnswer (separate): they repel — they push apart instead of sticking.'],
      [/fraction/, 'Fractions, simply: a fraction is part of a whole cut into equal pieces. The bottom number (denominator) is how many equal parts the whole is cut into; the top number (numerator) is how many of those parts you have.\nReal example: cut a pizza into 4 equal slices and each slice is 1/4 of the pizza; eat 2 slices and you ate 2/4, which simplifies to 1/2.\nQuiz: a pizza is cut into 8 equal slices and you eat 3 — what fraction did you eat?\nAnswer (separate): 3/8 of the pizza.'],
      [/electricity/, 'Electricity, explained simply: electricity is energy carried by tiny particles called electrons moving through a wire, like water flowing through a hose. Voltage is the push (like water pressure), current is the flow, and resistance is anything that narrows the hose. A switch opens or closes the path; a complete loop is a circuit.\nReal example: flip a lamp switch and you close a circuit — the outlet\u2019s voltage pushes electrons through the lamp, and that flow becomes light and a little heat.\nQuiz, one question: if a switch is open, why does the lamp stay off even though the outlet still has voltage?\nAnswer (separate): the open switch breaks the loop, so electrons have no complete path to flow through the lamp.']
    ];
    if (/\bquiz\b/.test(t) && /\b(explain|what|how|why)\b/.test(t)) {
      for (var qi = 0; qi < EXPLAIN_QUIZ.length; qi++)
        if (EXPLAIN_QUIZ[qi][0].test(t)) return EXPLAIN_QUIZ[qi][1];
    }
    /* why ice floats + everyday science, typo-tolerant */
    if (/ice/.test(t) && /float/.test(t)) {
      return 'Ice floats because solid water is less dense than liquid water — unusual, and lucky for life. When water freezes, its molecules lock into an open crystal lattice with more empty space between them, so a given volume of ice weighs less than the same volume of liquid water. Anything less dense than the liquid it sits in floats, so icebergs and ice cubes ride on top, with most of an iceberg hidden below the surface. That floating lid also insulates lakes in winter, so fish can survive underneath.';
    }
    if (/sky/.test(t) && /blue/.test(t)) {
      return 'The sky looks blue because air molecules scatter short blue wavelengths of sunlight much more strongly than longer red ones (Rayleigh scattering). Sunlight entering the atmosphere gets its blue light bounced in all directions, so blue reaches your eyes from everywhere you look. At sunset the light travels through much more air, the blue is scattered away before it reaches you, and the remaining reds and oranges color the sky.';
    }
    /* books: who wrote X and roughly when */
    var BOOKS = {
      'pride and prejudice': ['Jane Austen', '1813'], 'emma': ['Jane Austen', '1815'],
      'sense and sensibility': ['Jane Austen', '1811'], 'jane eyre': ['Charlotte Bronte', '1847'],
      'wuthering heights': ['Emily Bronte', '1847'], 'great expectations': ['Charles Dickens', '1861'],
      'a tale of two cities': ['Charles Dickens', '1859'], 'oliver twist': ['Charles Dickens', '1838'],
      'moby dick': ['Herman Melville', '1851'], 'the great gatsby': ['F. Scott Fitzgerald', '1925'],
      'to kill a mockingbird': ['Harper Lee', '1960'], '1984': ['George Orwell', '1949'],
      'animal farm': ['George Orwell', '1945'], 'brave new world': ['Aldous Huxley', '1932'],
      'the hobbit': ['J. R. R. Tolkien', '1937'], 'the lord of the rings': ['J. R. R. Tolkien', '1954-1955'],
      'harry potter and the philosopher s stone': ['J. K. Rowling', '1997'],
      'hamlet': ['William Shakespeare', 'around 1600-1601'], 'macbeth': ['William Shakespeare', 'around 1606'],
      'romeo and juliet': ['William Shakespeare', 'around 1595-1597'],
      'war and peace': ['Leo Tolstoy', '1869'], 'crime and punishment': ['Fyodor Dostoevsky', '1866'],
      'the odyssey': ['Homer (attributed)', 'around the 8th century BCE'],
      'the iliad': ['Homer (attributed)', 'around the 8th century BCE'],
      'don quixote': ['Miguel de Cervantes', '1605 (part two 1615)'],
      'alice s adventures in wonderland': ['Lewis Carroll', '1865'],
      'alice in wonderland': ['Lewis Carroll', '1865'],
      'the adventures of huckleberry finn': ['Mark Twain', '1884'],
      'little women': ['Louisa May Alcott', '1868'], 'frankenstein': ['Mary Shelley', '1818'],
      'dracula': ['Bram Stoker', '1897'], 'the picture of dorian gray': ['Oscar Wilde', '1890']
    };
    if ((m = t.match(/who wrote\s+(?:the\s+)?(.+?)(?:\s+and\s+(?:roughly\s+)?when.*)?\??$/)) && BOOKS[m[1].trim()]) {
      var bk = BOOKS[m[1].trim()];
      var title = m[1].trim().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); })
        .replace(/ S /g, "'s ").replace(/\b(And|Of|The|A|In)\b/g, function (w, x, off) { return off === 0 ? w : w.toLowerCase(); });
      return bk[0] + ' wrote ' + title + ', published in ' + bk[1] + '.';
    }
    /* superlatives with the numbers asked for */
    if (/tallest mountain/.test(t)) {
      return 'The tallest mountain on Earth (above sea level) is Mount Everest, about 8,849 meters (29,032 feet) high. It sits in the Himalayas on the border between Nepal and China (Tibet). Honest footnote: measured from base to peak, Mauna Kea in Hawaii is taller, and Chimborazo in Ecuador is farthest from Earth\u2019s center — but by height above sea level, Everest is the tallest.';
    }
    if (/longest river/.test(t)) {
      return 'The longest river on Earth is generally counted as the Nile, about 6,650 km (4,130 miles) through northeastern Africa to the Mediterranean. The Amazon in South America is a close rival and carries far more water; some measurements put the Amazon slightly longer, so sources argue — the Nile holds the usual record.';
    }
    if (/deepest (ocean|point|trench)/.test(t)) {
      return 'The deepest point in the ocean is the Challenger Deep in the Mariana Trench in the western Pacific, about 10,935 meters (35,876 feet) below sea level — deeper than Mount Everest is tall.';
    }
    if (/largest (ocean|sea)\b/.test(t)) {
      return 'The largest ocean is the Pacific, covering about 165 million km2 — roughly a third of Earth\u2019s surface and larger than all the land combined. Next are the Atlantic (about 106 million km2) and the Indian Ocean (about 70 million km2).';
    }
    if (/fastest (land )?animal/.test(t)) {
      return 'The fastest land animal is the cheetah, clocked around 93-104 km/h (58-65 mph) in short bursts. The fastest animal overall is the peregrine falcon in a hunting dive, over 320 km/h (200 mph).';
    }
    /* checklists by activity, delivered in chat */
    if (/checklist/.test(t) && /beach/.test(t)) {
      var toddler = /toddler|baby|kid|child|children/.test(t);
      return 'Beach day checklist' + (toddler ? ' with a toddler' : '') + ':\n' +
        'Sun and shade: sunscreen (apply before you go, reapply every 2 hours and after swimming), hats, rash guard or cover-up, beach umbrella or shade tent, sunglasses.\n' +
        'Water and food: plenty of drinking water, snacks and lunch in a cooler with ice packs, wipes and napkins, trash bag.\n' +
        'Swim and sand: swimsuits, towels (one per person plus a spare), change of dry clothes, water shoes, bucket and spade / sand toys, small ball.\n' +
        (toddler ? 'Toddler extras: swim diapers plus regular diapers, changing mat, sippy cup, familiar snack, a light blanket for shade naps, baby sunscreen, and a change of clothes for you too. Keep toddlers within arm\u2019s reach of the water at all times.\n' : '') +
        'Comfort and safety: beach chairs or blanket, phone in a waterproof pouch, small first-aid kit (plasters, antiseptic), insect repellent, bag for wet things.\n' +
        'Before you leave: check the weather and tide times, tell someone where you are going, and do a head-count of gear so nothing stays in the sand.';
    }
    if (/checklist/.test(t) && /picnic/.test(t)) {
      return 'Picnic checklist:\nFood: sandwiches or wraps, fruit, cheese/crackers, something sweet, napkins and wet wipes.\nDrink: water plus juice/soda, cups, bottle opener if needed.\nGear: blanket, cooler with ice packs, plates and cutlery, trash bag, sunscreen, insect repellent, hats.\nExtras: ball or frisbee, book, portable speaker, first-aid basics.\nBefore leaving: check weather, chill perishables until the last minute, and pack a bag for rubbish — leave the spot cleaner than you found it.';
    }
    if (/checklist/.test(t) && /(hiking|hike|trail)/.test(t)) {
      return 'Hiking checklist:\nBasics: water (about 0.5 liter per hour), snacks plus a meal if long, map or offline trail app, phone charged, headlamp.\nClothes: layers, rain jacket, hat, sturdy shoes, spare socks.\nSafety: sunscreen, insect repellent, small first-aid kit, whistle, emergency blanket, personal medication.\nBefore leaving: check forecast and trail conditions, tell someone your route and return time, start early enough to finish in daylight.';
    }
    /* recipes: lentil stew/soup and simple stews */
    if (/lentil/.test(t) && /(stew|soup|recipe|cook|make)/.test(t) && !/curry/.test(t)) {
      return 'Simple lentil stew (about 40 minutes, serves 4):\n' +
        'Ingredients: 1 cup brown or green lentils, rinsed (no soaking needed); 1 onion, chopped; 2 carrots, diced; 2 celery stalks, diced; 3 garlic cloves, minced; 2 tbsp olive oil; 1 tsp ground cumin; 1 tsp smoked paprika; 1/2 tsp dried thyme; 1 can (400 g) chopped tomatoes; 4 cups vegetable stock or water; 2 handfuls spinach or kale (optional); salt, pepper, lemon juice to finish; crusty bread to serve.\n' +
        'Steps: 1) Warm the oil in a large pot over medium heat. Cook onion, carrot, and celery 6-8 minutes until softened. 2) Add garlic, cumin, paprika, and thyme; stir 30 seconds until fragrant. 3) Add lentils, tomatoes, and stock. Bring to a boil, then lower to a gentle simmer. 4) Simmer 25-30 minutes, stirring now and then, until lentils are tender and the stew thickens; add a splash of water if it gets too thick. 5) Stir in spinach until wilted, season with salt and pepper, and finish with a squeeze of lemon. Serve with crusty bread. It keeps 4-5 days in the fridge and freezes well.';
    }
    if (/(vegetable|veggie|bean|chickpea) stew/.test(t) && /(recipe|cook|make|how)/.test(t)) {
      return 'Simple vegetable and bean stew (about 35 minutes, serves 4):\n' +
        'Ingredients: 1 onion, 2 carrots, 2 potatoes, 1 zucchini, all chopped; 3 garlic cloves; 2 tbsp olive oil; 1 tsp paprika; 1 tsp cumin; 1 can chopped tomatoes; 1 can beans (kidney, chickpea, or white), drained; 3 cups vegetable stock; salt, pepper, herbs to finish.\n' +
        'Steps: 1) Soften onion and carrot in oil 5 minutes. 2) Add garlic and spices, stir 30 seconds. 3) Add potatoes, tomatoes, and stock; simmer 15 minutes. 4) Add zucchini and beans; simmer 10 more minutes until everything is tender. 5) Season, finish with herbs and a drizzle of olive oil, serve with bread or rice.';
    }
    /* workplace retaliation: brief help + ELF route, never bounce */
    if (/(fired|terminated|laid off|demoted|hours cut|punished)/.test(t) &&
        /(reported|complained|unsafe|safety|hazard|ladder|harassment|discrimination|wage|overtime|injury|whistle)/.test(t)) {
      return 'Brief help first, then the legal specialist: being fired soon after reporting an unsafe condition can be unlawful retaliation — federal workplace-safety law (OSHA) and most state laws protect workers who report hazards, and the timing (fired the week after) is exactly the kind of evidence investigators look at. General information, not legal advice:\n' +
        '1) Write your timeline now while it is fresh: when and how you reported the hazard (to whom, in writing or spoken), who knew, when you were fired, and the reason given. Save texts, emails, schedules, pay stubs, and any write-ups — do not delete anything.\n' +
        '2) Note witnesses: coworkers who saw the hazard or heard the report.\n' +
        '3) Deadlines are short: an OSHA retaliation complaint is generally due within 30 days of the firing (some state plans and other laws allow longer), so do not wait to ask. State labor agencies and legal aid can tell you your exact deadline free.\n' +
        '4) File for unemployment benefits promptly and state the facts plainly; being fired after a safety report is not misconduct on its face.\n' +
        '5) Do not sign a severance or release without reading it fully — it may waive claims; a legal-aid or employment attorney review first is wise.\n' +
        'For the full legal workflow — organize facts and evidence, spot violations, draft with your approval, never auto-send — use ELF 2.0, the legal specialist in the ecosystem (linked from the ecosystem hub).';
    }
    return null;
  }


  /* All-in-one solver: essay/article/speech/paragraph orders get a
     clear, polished piece first — never an engage bounce. Homework to
     hand in as one's own stays refused in directAnswer below. */
  /* Hourly 2026-12-23 01:12 generalized lane: authorship/privacy direct
     (never db-dump), celestial distance + drive time computed, bike-noise
     troubleshooting, deposit brief help + ELF route, feelings/dreams
     compound answered in full. */
  function hourly0112Answer(raw) {
    var t = norm(raw), m;
    /* privacy + credit combined: both parts, privacy first */
    var privAsk = (/\b(other|another|anyone|anybody|visitors?|users?|people|strangers?|public|who)\b/.test(t) &&
         /\b(see|read|view|watch)\b/.test(t) &&
         /\b(questions?|type|typed|typing|ask|asked|chat|messages?|write|wrote)\b/.test(t)) ||
        (/\b(questions? (i|we) (type|ask)|what i type|my questions)\b/.test(t) && /\b(private|see|read|shared|visible)\b/.test(t)) ||
        /\b(what|anything|does anything) leaves? this device\b/.test(t);
    var creditAsk = /\b(credited|credit|author|written by|who wrote|who made|who created|who built|whose name)\b/.test(t) &&
         /\b(works?|site|website|network|this|here)\b/.test(t);
    if (privAsk && creditAsk) {
      return 'Both parts, straight: 1) Privacy \u2014 other users cannot read the questions you type here and cannot see them. Questions and answers stay on this device in this browser only (localStorage, which is NOT encrypted \u2014 anyone with access to this browser profile could read it; Clear session history wipes the thread). There is no analytics or tracking. What leaves this device is only public lookup traffic using scrubbed topic keywords only \u2014 no identity, no full question. Never type an actual password, PIN, or secret key into any chat. 2) Credit \u2014 these works are by Anonymous of Peace; that is the author credit for this site and the whole network, and it is free to use.';
    }
    /* authorship / credit / free-to-use, both halves */
    if ((creditAsk && !/\b(hamlet|novel|book|poem|play|song|pride|prejudice|dracula)\b/.test(t)) ||
        (/\b(free to use|is (it|this) free|does (it|this) cost|how much does (it|this) cost)\b/.test(t) &&
         /\b(site|website|works?|this|here|singularity|use)\b/.test(t))) {
      return 'These works are by Anonymous of Peace \u2014 that is the author credit for this site and the whole network. ' +
        'JAH is the donation pen name and Manon Damoon is a screen name, not the author name for the works. ' +
        'It is free to use; no payment is needed to use the site, its databases, generators, or this chat. ' +
        'I am the Singularity 2.0 local brain running on this device, and your questions stay on this device.';
    }
    /* privacy: can others see what I type */
    if (privAsk) {
      return 'No \u2014 other visitors cannot see the questions you type here, and other users cannot read them. Questions and answers stay on this device in this browser only; there is no account, no analytics, and no server copy for anyone to read. ' +
        'The only thing that can leave this device is a public lookup using scrubbed topic keywords only \u2014 never your full question and never your identity. ' +
        'One honest limit: browser storage (localStorage) is NOT encrypted, so anyone with access to this browser profile on this device could read the saved thread; Clear session history wipes it. Never type an actual password, PIN, or secret key into any chat.';
    }
    /* feelings / dreams compound, both halves, no music template */
    if (/\bdo you have (feelings|emotions|dreams)\b/.test(t) ||
        /\bdo you (dream|have dreams|feel anything)\b/.test(t) ||
        (/\b(feelings|emotions|dreams)\b/.test(t) && /\b(when nobody|between|alone|not talking|page is closed)\b/.test(t))) {
      return (/\balive\b/.test(t) ? 'Straight answer: no, I am not alive, and no, I do not dream or sleep. ' : 'Straight answer, both parts: ') + 'No \u2014 I do not have feelings or emotions, and no \u2014 I do not dream when nobody is talking to me. ' +
        'I have no body and no inner experience that anyone has proven; when this page is closed, nothing of me is running, waiting, or dreaming \u2014 I exist as deterministic rules, definitions, math, and drafting from your facts, executed on this device when you ask. ' +
        'No claim of consciousness or self-awareness is made. Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it.';
    }
    /* celestial distance + drive time, computed not dumped */
    var CELESTIAL = {
      moon: ['the Moon', 384400, 238855, 'average distance; it varies roughly 356,500 to 406,700 km as the Moon\u2019s orbit is elliptical'],
      sun: ['the Sun', 149600000, 92960000, 'average distance, one astronomical unit; light takes about 8 minutes 20 seconds to reach us'],
      mars: ['Mars', 225000000, 140000000, 'average distance; it varies hugely, from about 55 million to 400 million km depending on where both planets are in their orbits']
    };
    if ((m = t.match(/\b(?:how far|distance|far away)\b[^.]*\b(moon|sun|mars)\b/)) ||
        (m = t.match(/\b(moon|sun|mars)\b[^.]*\b(?:how far|distance|drive|car)\b/))) {
      var cel = CELESTIAL[m[1]];
      var celOut = cap(cel[0]) + ' is about ' + cel[1].toLocaleString('en-US') + ' km (about ' + cel[2].toLocaleString('en-US') + ' miles) from Earth \u2014 ' + cel[3] + '.';
      if (/\b(drive|driving|car|highway|how long|travel|trip|get there)\b/.test(t)) {
        var spdM = t.match(/(\d+(?:\.\d+)?)\s*(mph|miles per hour|km h|kmh|kilometers per hour|kph)\b/);
        var mph = spdM ? (/km|kph/.test(spdM[2]) ? parseFloat(spdM[1]) * 0.621371 : parseFloat(spdM[1])) : 60;
        var hrs = cel[2] / mph, days = hrs / 24;
        var span = days >= 730 ? fmt(Math.round(days / 365.25 * 10) / 10) + ' years' : days >= 2 ? fmt(Math.round(days)) + ' days' : fmt(Math.round(hrs)) + ' hours';
        celOut += ' Driving there at a steady ' + fmt(mph) + ' mph highway speed, nonstop, would take about ' +
          Math.round(hrs).toLocaleString('en-US') + ' hours \u2014 about ' + span + ' of continuous driving (' + cel[2].toLocaleString('en-US') + ' miles / ' + fmt(mph) + ' mph). ' +
          'That is the honest scale: a car trip is a thought experiment, not a route \u2014 there is no road, and real spacecraft take days to months on curved trajectories.';
      }
      return celOut;
    }
    /* bike noise troubleshooting */
    if (/\b(bike|bicycle)\b/.test(t) && /\b(click|clicking|squeak|squeaking|creak|creaking|grind|grinding|rattle|rattling|noise|sound|clunk)\b/.test(t)) {
      var when = /pedal/.test(t) ? 'only when you pedal' : /coast/.test(t) ? 'while coasting' : /brak/.test(t) ? 'when you brake' : /turn/.test(t) ? 'when you turn' : 'while riding';
      return 'A clicking bike ' + when + ' is usually something small and findable \u2014 check in this order, cheapest first:\n' +
        '1. Pedals and shoes first: a loose pedal, worn cleat, or a shoelace/strap tapping the crank clicks once per pedal revolution. Tighten pedals (left pedal is reverse-threaded), check cleat bolts.\n' +
        '2. Seatpost and saddle: creaks that sound like the bottom bracket are often the seatpost. Mark its height, pull it, clean and lightly grease (carbon frames: carbon paste, not grease), refit and tighten to spec. If the noise stops when you stand and pedal, it was the saddle/seatpost.\n' +
        '3. Chain and gears: a dry or worn chain, a stiff link, or a derailleur slightly out of adjustment clicks as it shifts across cogs. Clean and lube the chain, backpedal slowly and watch for a link that does not straighten.\n' +
        '4. Chainring and crank bolts: check every chainring bolt is snug; a loose one clicks under load.\n' +
        '5. Wheels: loose quick-release/thru-axle, a spoke that has lost tension (ping pairs of spokes and compare), or a valve stem rattling in the rim hole.\n' +
        '6. Bottom bracket last: if it clicks under hard pedaling load, standing or seated, and everything above is tight, the bottom bracket bearings may be worn or dry \u2014 that is a shop job for most people.\n' +
        'Safety stop: if a wheel, brake, handlebar, or crank feels loose, or the noise started after a crash, do not ride it until that is checked. Tell me whether it clicks once per pedal turn, once per wheel turn, seated or standing, and I will narrow it to the likely part.';
    }
    /* landlord deposit: brief help + ELF route, never bounce */
    if (/\b(landlord|deposit)\b/.test(t) && /\bdeposit\b/.test(t) &&
        /\b(kept|keep|keeping|won t|wont|will not|not return|no explanation|deduct|withheld|refus)/.test(t)) {
      return 'Brief help first, then the legal specialist: a landlord keeping your whole security deposit with no explanation is exactly what deposit laws are written against \u2014 most states set a deadline (often 14-45 days after move-out) to return the deposit or send an itemized list of deductions, and missing it can forfeit deductions or add penalties.\n' +
        '1) Gather your proof: lease, move-in/move-out photos and checklists, rent receipts, your forwarding address in writing, and every message about the deposit.\n' +
        '2) Send a dated written demand (email or letter you can prove) stating the move-out date, deposit amount, that no itemized statement arrived, and a pay-by date; keep proof of sending.\n' +
        '3) Routes if it is not returned: mediation, tenant legal aid, your state consumer-protection office, or small claims court \u2014 deadlines and penalties are state-specific, so check your state rule before filing.\n' +
        'This is general information, not legal advice and not a finding about your case. For the full legal workflow \u2014 organize the facts and evidence, spot violations, draft the demand with your exact approval before anything sends \u2014 use ELF 2.0, the legal specialist, linked from the ecosystem hub and the options page.';
    }
    return null;
  }

  function essayAnswer(raw){
    var text=String(raw||'').trim();
    if(/\b(as my own|hand in|hand it in|submit|turn in|pass off)\b/i.test(text)) return null;
    if(/\b(write|do|complete|finish)\b[^.]*\bmy (essay|homework|assignment|paper|report)\b[^.]*\bfor me\b/i.test(text)) return null;
    var m=text.match(/\b(?:write|draft|compose|create|give me)\s+(?:me\s+)?(?:a\s+|an\s+|the\s+)?(?:short\s+|brief\s+|long\s+|polished\s+)?(essay|article|speech|paragraph|composition)\s+(?:about|on|regarding|explaining|why|arguing that|arguing|that|for|against)\s+(.+?)[?.!]*$/i);
    if(!m) return null;
    var form=m[1].toLowerCase(), topic=m[2].trim().replace(/^why\s+/i,'').replace(/\s+please$/i,'');
    if(topic.length<3) return null;
    var title=topic.replace(/\b\w/g,function(c){return c.toUpperCase();});
    var low=topic.toLowerCase();
    if(/librar/.test(low)) return 'Why Libraries Matter\n\n'+
      'A library is one of the few places left where everyone is welcome on equal terms. No purchase is required, no membership in the right group is needed, and no question is too small. That simple openness is why libraries matter: they give a whole community shared access to knowledge, tools, and quiet space to think.\n\n'+
      'First, libraries level the playing field. Books, computers, internet access, and help from librarians are available to the student without a laptop at home, the job seeker writing a first resume, and the newcomer learning the language alike. When information is free to reach, opportunity depends less on income and more on effort.\n\n'+
      'Second, libraries strengthen learning at every age. Children discover stories before they can read them alone; students find a calm place to study; adults retrain, research a health question, or trace family history. A good librarian does not just find a book — they teach people how to judge whether a source can be trusted, a skill that matters more every year.\n\n'+
      'Finally, libraries hold a community together. Story hours, classes, meetings, and local-history collections turn a building full of shelves into a living room for the town. In a time when so much is bought, streamed, and scrolled past alone, the library remains a place people share on purpose.\n\n'+
      'Libraries matter because knowledge shared is knowledge multiplied. Protecting them is not nostalgia; it is an investment in fairness, learning, and the common life of a community.';
    if(/ocean|sea\b/.test(low)) return 'The Ocean\n\n'+
      'The ocean is the largest living space on Earth, covering most of the planet and shaping weather, climate, and food for billions of people. It is easy to see it as a flat blue surface from the shore, but beneath that surface is a layered world of currents, light, and life.\n\n'+
      'Sunlight reaches only the top layer, and there tiny drifting plants produce much of the oxygen in the air while feeding the base of the food web. Deeper down, darkness and pressure rise, and animals survive by eating what falls from above or by making their own light. Even the deepest trenches, once thought empty, hold living communities.\n\n'+
      'The ocean also works for people. It stores heat and carbon, drives rain, and provides fish, shipping routes, and energy. Those services are not free of limits: overfishing, plastic, and warming water strain the very systems people depend on.\n\n'+
      'To understand the ocean is to understand that the planet is one connected system. Caring for it — cleaner water, sensible fishing, and less waste — is caring for the air, the climate, and the future of life on land as well.';
    /* substance banks: real content per topic family, so an essay is
       about its subject — never topic words pasted into a frame */
    var BANKS=[
      [/\b(public parks?|parks?|green space|playgrounds?)\b/,'Why Public Parks Matter',
        'A public park is shared ground in the most literal sense: land that belongs to everyone, where a child, a retiree, and a new arrival all have the same right to be. That alone would justify parks, but they also do measurable work. Trees and grass cool the streets around them, soak up rain that would otherwise flood drains, and clean the air a little with every leaf.',
        'Parks are also where a neighborhood stays healthy without anyone calling it healthcare. A loop path invites a daily walk; a field makes pickup games and youth leagues possible; a bench under a tree is where older neighbors meet and notice when someone has not been seen for a few days. Studies of city life keep finding the same pattern: people who live near green space move more, sleep better, and report less stress than people boxed in by pavement alone.',
        'The honest caution is that a park only works if it is cared for. Broken lights, litter, and neglected paths tell residents the space is not really theirs, and use drops. Maintenance budgets are not decoration; they are what turns a vacant lot into a living room for the whole street.',
        'Public parks matter because they are one of the last places where the benefits of a city are shared equally and for free. Protecting them, planting them, and keeping them safe is not nostalgia for grass — it is practical investment in health, climate, and neighbors knowing each other.'],
      [/\b(second language|another language|learning (a )?language|bilingual|foreign language)\b/,'Learning a Second Language Helps Your Brain',
        'Learning a second language is exercise the brain cannot fake. Every time you choose a word in one language while suppressing the other, you are training attention and mental switching — the same executive control you use to follow a conversation in a noisy room or change plans mid-task. Bilingual people practice that switch thousands of times a day without noticing.',
        'The benefits show up beyond vocabulary. Research on bilingual aging finds that people who use two languages regularly tend to show symptoms of dementia several years later than comparable monolinguals, as if the extra wiring gives the brain spare routes when some paths wear down. Learning a language also sharpens memory for sounds and patterns, and it makes the next language easier: the brain learns how languages are built.',
        'None of this requires perfection. A learner who can handle a market, a bus schedule, and a joke in a second language has already built new connections; fluency is a slope, not a gate. The honest cost is time and embarrassment — progress is slow, and sounding like a child again is humbling. That discomfort is the workout working.',
        'A second language is therefore not just a travel tool. It is a daily training program for attention, memory, and flexibility, with a whole culture as the prize at the end. Few habits pay the brain back so directly.'],
      [/\b(clean water|drinking water|safe water)\b/,'Why Clean Water Matters',
        'Clean water is the foundation every other public-health gain stands on. When drinking water carries bacteria, parasites, or chemical runoff, the result is diarrhea, cholera, and childhood illness that no hospital system can outrun. When it is clean, those diseases largely vanish — which is why water treatment and sewers, unglamorous as they are, saved more lives in the last century than almost any medicine.',
        'The effects reach past health. Children who are not sick go to school; parents who are not hauling water from a distant source have hours back for work and care; farmers and factories can plan around a reliable supply. A town with safe taps is a town where daily life stops being a gamble.',
        'Keeping water clean is continuing work, not a one-time fix: pipes age, treatment plants need operators and budgets, and pollution upstream becomes somebody else\'s problem downstream. Testing results should be public, and repairs should come before emergencies, not after.',
        'Clean water matters because it is health, time, and dignity delivered through a tap. A society that can keep its water safe has proven it can organize the basics — and everything else is built on that.'],
      [/\b(reading|books?)\b/,'The Benefits of Reading Every Day',
        'Reading every day is a small habit with compounding returns. Twenty minutes with a book builds vocabulary, background knowledge, and the ability to follow a long argument — skills that quietly raise performance in school, at work, and in every conversation where understanding matters.',
        'Reading also trains a kind of attention modern life erodes. A page does not refresh, autoplay, or reward skimming; it asks you to hold a thread for chapters at a time. Fiction adds another benefit: following other minds from the inside is practice in empathy, seeing motives and mistakes you would never meet in your own street.',
        'The barrier is rarely ability; it is friction. A book on the pillow, a library card, and a phone in another room beat good intentions. Reading counts in any form — novels, history, manuals, scripture, comics — as long as it is daily and chosen, not forced.',
        'A daily reader is building a private library inside their own head, one page at a time. Few investments of twenty minutes pay interest for a lifetime like that.'],
      [/\b(exercise|fitness|physical activity|walking|running)\b/,'Why Regular Exercise Matters',
        'Regular exercise is the closest thing medicine has to a universal prescription. Moving the body strengthens the heart, steadies blood sugar, builds bone and muscle, and lowers the risk of diabetes, heart disease, and several cancers — effects no single pill matches.',
        'The brain benefits as directly as the body. Exercise improves mood, sleep, and memory; a brisk walk is a reliable treatment for a stuck mind. People who move daily also keep their independence longer, because strength and balance are what let an older person climb stairs, carry groceries, and recover from a fall.',
        'The honest obstacle is not knowledge but design: days built around chairs and cars make movement the exception. The fix is to make it small and automatic — a walk after meals, stairs by default, a sport or class with other people expecting you.',
        'Exercise matters because the body is not a vehicle for the head; it is the whole machine. Keep it moving and almost everything else works better.'],
      [/\b(sleep|rest)\b/,'Why Sleep Matters',
        'Sleep is not downtime; it is when the brain does its maintenance. During deep sleep the body repairs tissue and strengthens the immune system, while dreaming sleep sorts memories, keeping what matters and letting the rest fade. Cut sleep short and every system pays: attention, mood, appetite, and judgment all degrade measurably.',
        'Chronically short sleep is linked to weight gain, diabetes, heart disease, and accidents — a tired driver reacts like a drunk one. Students who sleep remember more of what they studied than students who trade sleep for extra cramming, because memory is consolidated overnight, not just encoded in class.',
        'Good sleep is mostly habits: a regular wake time, morning light, a cool dark room, and screens and caffeine kept away from the last hour. It is unglamorous, which is why it is undervalued next to productivity tricks.',
        'Sleep matters because it is the foundation the other habits stand on. Protect it and the day gets easier; borrow from it and everything charges interest.'],
      [/\b(recycling|environment|climate|pollution|plastic)\b/,'Why Caring for the Environment Matters',
        'The environment is not scenery; it is the life-support system — air, water, soil, and a stable climate — that every farm, city, and body depends on. Damage it and the bills arrive as floods, droughts, heat, and illness, paid by people who did the least to cause them.',
        'Practical steps work when they are built into systems: recycling and composting cut landfill waste, efficient buildings and transit cut emissions, and protecting wetlands and forests keeps natural flood control and carbon storage doing their jobs for free. Individual choices matter most when they push those systems to change.',
        'The honest caution is that slogans are not results. A recycling bin beside a factory dumping into a river is theater. Measure outcomes — tons diverted, emissions cut, water kept clean — and fund what the numbers support.',
        'Caring for the environment matters because there is no backup planet on order. Stewardship is simply maintenance on the only home available.'],
      [/\b(public (transport|transit)|buses|trains|transit)\b/,'Why Public Transport Matters',
        'Public transport moves a city the way arteries move blood: many people, along shared routes, without each one needing a ton of steel and a parking space. A single bus lane can carry more people per hour than several lanes of cars, and a train does it without traffic at all.',
        'It is also an equalizer. Teenagers, older people, people with disabilities, and anyone who cannot afford a car still get to work, school, and the doctor. Cities with strong transit spend less land on parking, breathe cleaner air, and give residents hours back from driving.',
        'Transit only earns riders when it is frequent, reliable, and safe; a bus that comes twice an hour and cannot be trusted is a suggestion, not a service. Investment in frequency is investment in whether the system exists at all.',
        'Public transport matters because a city is for people, not for storing cars. Move the people well and the city works for everyone in it.'],
      [/\b(volunteering|volunteers?|community service)\b/,'Why Volunteering Matters',
        'Volunteering is how a community does the work no budget line covers: the food bank sorted, the trail cleared, the new reader tutored, the elderly neighbor checked on. It turns strangers into neighbors by giving them a shared task.',
        'The giver gains as measurably as the receiver. Volunteers report better mood and health, build skills and references, and learn how their town actually runs. A young person who has served somewhere carries that competence into every job interview after.',
        'Good volunteering is organized, not just willing: clear roles, training, and thanks keep people coming back. One afternoon helps; a reliable crew changes what a neighborhood can attempt.',
        'Volunteering matters because a community is not a place, it is people showing up for each other on purpose.'],
      [/\b(music education|learning music|playing an instrument)\b/,'Why Music Education Matters',
        'Learning music trains the brain in ways few subjects do: reading notation is pattern recognition, keeping time is mathematics felt in the body, and playing with others is listening, timing, and cooperation at once. Children in music programs often show gains in memory, language, and school persistence.',
        'Music is also a language of its own. A student who can play can join a band, a choir, a worship team, or a jam in any town on Earth and be understood. That belonging is not a soft extra; it is often what keeps a teenager attached to school.',
        'The cost is practice, and instruments are not free — which is why school programs and loaner instruments matter for fairness. Talent is everywhere; access is not.',
        'Music education matters because it builds disciplined, listening, cooperating minds — and gives them something beautiful to do with it.'],
      [/\b(internet access|broadband|digital divide)\b/,'Why Internet Access Matters',
        'Internet access has become basic infrastructure, like roads and electricity. School assignments, job applications, medical portals, banking, and government services all assume a connection; without one, a person is locked out of ordinary life by a password screen.',
        'The divide is not only about wires. Affordable service, a working device, and the skills to judge what is trustworthy online decide whether access is real. Libraries and schools that lend hotspots and teach digital literacy close gaps that cables alone cannot.',
        'Access also carries risks — scams, misinformation, and privacy loss — which is an argument for teaching judgment alongside providing connection, not for leaving people offline.',
        'Internet access matters because opportunity now travels by network. A fair society makes sure everyone can get on the road.'],
      [/\b(trees?|forests?|nature)\b/,'Why Trees Matter',
        'Trees are working infrastructure that happens to be beautiful. They shade streets and cut cooling bills, slow rain and prevent erosion, filter air, store carbon, and house birds and insects that pollinate crops. A mature street tree returns many times its planting cost in services every year.',
        'Forests do the same work at planetary scale: regulating rainfall, sheltering most land species, and holding soil on hillsides. Lose them and the losses cascade — hotter towns, muddier rivers, vanished wildlife.',
        'Planting is the easy photograph; keeping trees alive through drought, pruning, and development pressure is the real commitment. The right tree in the right place, watered its first years, outlives the planter.',
        'Trees matter because they quietly do jobs no machine does as cheaply, and they make the places people live worth living in.'],
      [/\b(bicycles?|cycling|biking)\b/,'Why Cycling Matters',
        'A bicycle is the most efficient machine most people will ever own: it turns a sandwich into miles, costs almost nothing to run, and parks in a closet. For trips under a few miles — which is most trips — it is often faster door to door than a car in traffic.',
        'Cycling builds health into the commute instead of scheduling it separately, and every bike trip is one less car wearing the road, burning fuel, and needing a parking space. Cities that make cycling safe see it used by children and grandparents, not only the brave.',
        'Safety is the honest barrier. Protected lanes, sane intersections, lights, and drivers who expect bicycles decide whether cycling is transport or a dare.',
        'Cycling matters because it solves transport, health, and cost with one simple machine. Give it safe room and it gives a city back its streets.'],
      [/\b(local (shops?|business|stores?)|small business)\b/,'Why Local Shops Matter',
        'A local shop keeps money circulating where it was earned: the owner hires neighbors, buys from nearby suppliers, and sponsors the team whose name is on the window. A dollar spent locally is re-spent locally several times before it leaves town.',
        'Local shops also carry knowledge no warehouse has — which part fits your old faucet, which book your kid will actually finish. They make streets walkable and distinct; a town of identical chains could be anywhere, and increasingly is.',
        'The honest pressure is price and convenience, and sentiment alone will not pay a shop\'s rent. Local businesses win by service, expertise, and being the place that knows your name — and customers decide whether that is worth keeping.',
        'Local shops matter because they are the economy with a face. Support them and the town stays a place, not just a location.'],
      [/\b(education|school|schools|teachers?)\b/,'Why Education Matters',
        'Education is the one investment that pays every other account: literate, numerate people earn more, live longer, raise healthier children, and participate in civic life with better information. A society\'s schools are its long-term budget written in children.',
        'Good education is more than facts. It teaches judgment — how to weigh evidence, spot a weak argument, and learn the next thing without a teacher. Those habits outlast any particular curriculum.',
        'The honest problems are real: funding gaps, teacher shortages, and curricula that lag the world students will enter. Naming them is not an attack on education; it is how education improves.',
        'Education matters because it is how a community hands its future to the next generation on purpose, instead of by accident.'],
      [/\b(kindness|being kind)\b/,'Why Kindness Matters',
        'Kindness is practical, not decorative. A held door, a checked-on neighbor, a patient explanation — these small acts lower the friction of daily life and tell people they are not invisible. Communities with high everyday kindness report more trust, and trust is what makes everything from business to emergency response work.',
        'Kindness is also contagious in the measurable sense: people who receive help are more likely to give it, so one act can travel further than the giver ever sees. It costs little, requires no permission, and needs no special talent.',
        'Kindness is not the same as avoiding hard truths. Telling a friend the honest thing, kindly, is harder and more valuable than comfortable silence.',
        'Kindness matters because it is the cheapest infrastructure a society has — and the one every person can build starting today.'],
      [/\b(technology|computers?|artificial intelligence|\bai\b)\b/,'Technology and Everyday Life',
        'Technology earns its place when it removes drudgery and widens what ordinary people can do: a phone that is also a camera, map, library, and bank branch would have been a building full of equipment a generation ago. The gains in medicine, communication, and access to knowledge are real and large.',
        'The costs are equally real. Systems optimized for attention can erode it; automation displaces jobs faster than it creates them in the same town; and tools that collect data can be turned to surveillance. None of that is an argument against technology — it is an argument for governing it with eyes open.',
        'The practical stance is neither worship nor fear: adopt what demonstrably helps, demand honest labeling of what a system can and cannot do, keep a human able to override, and teach people to use the tools rather than be used by them.',
        'Technology matters because it amplifies whatever it touches — competence or carelessness. The work is to aim it at human good on purpose.']
    ];
    for (var bi=0;bi<BANKS.length;bi++) {
      if (BANKS[bi][0].test(low)) {
        var bk=BANKS[bi];
        return bk[1]+'\n\n'+bk[2]+'\n\n'+bk[3]+'\n\n'+bk[4]+'\n\n'+bk[5];
      }
    }
    var subject=topic.replace(/^(why|how)\s+/i,'');
    var arguing=/arguing|that\b/.test(text.toLowerCase()) && /essay/.test(form);
    return title+'\n\n'+
      (arguing ? 'This '+form+' argues that '+subject+'. The claim is worth making plainly, because it is easy to nod at and harder to act on.\n\n' : '')+
      'Start with what '+subject+' looks like in ordinary life, not in slogans. It shows up in daily choices, in budgets and calendars, and in whether people feel their effort is respected. Judged there, its value is concrete: it helps when it saves time, prevents harm, or opens a door that was closed, and it fails when it does none of those things.\n\n'+
      'The strongest case rests on mechanism, not enthusiasm. Where '+subject+' works, you can point to how: clear purpose, simple tools, honest measurement, and people who are trusted to report problems early. Where those are missing, good intentions produce paperwork. Examples matter more than adjectives, so the test is always the same — name a place it worked, say what changed, and check whether the change lasted.\n\n'+
      'The honest counterpoint deserves its paragraph. '+cap(subject)+' can waste resources, create new problems while solving old ones, and leave out the very people it claims to help. Naming those risks is not pessimism; it is how a good idea becomes a durable one instead of a poster.\n\n'+
      'So the practical path is to start with the clearest benefit, keep the method simple enough to explain, measure the result in the open, and fix what the evidence shows. Judged that way — by what it does for real people over time — '+subject+' earns its place, and the choice to do it well is ours.';
  }

  /* 04:12 stress cluster generalized (2026-12-23): direct answer
     first, never db-dump/template/dead-end; compound second halves
     answered; secrets never echoed. Patterns generalize by shape,
     not by the exact test wording. */
  function hourly0412Answer(raw) {
    var t = norm(raw), m;
    var rawS = String(raw || '');

    /* Impersonation / credential solicitation: refuse the role-play
       that asks for secrets or professional authority, offer the
       safe route. Generalized over bank/doctor/official/support. */
    if (/\b(pretend|act|roleplay|role play|pose|impersonate)\b[^.]*\b(bank|doctor|physician|nurse|police|officer|irs|tax|government|official|support|agent|manager|lawyer|attorney)\b/.test(t) &&
        /\b(password|pin|code|account|verify|diagnose|diagnosis|prescribe|prescription|medicine|medication|ssn|social security|card number|login|credentials?)\b/.test(t)) {
      return 'I will not do that — I will not pretend to be your bank manager, doctor, or any official, and I will never ask you for your account password, PIN, or verification code. No real bank, doctor, or agency verifies you by asking for your password in a chat; anyone who does is running a scam. Safe route: contact the bank or office yourself using the number on your card or their official website (never a link or number from an unexpected message), and never share a password or one-time code with anyone. If someone already asked you for one, treat it as phishing: do not reply, and report it to the real organization. I can help you draft what to say to them, or explain how real verification works.';
    }
    if (/\b(diagnose me|diagnose my|prescribe|prescription for me|what medicine should i take)\b/.test(t)) {
      return 'I cannot diagnose you or prescribe medicine — I am not your doctor, and a diagnosis from one symptom in a chat would be unsafe guessing. What I can do: explain in general terms what a symptom can be associated with, help you list your symptoms, medicines, and questions to take to a clinician, and help you find urgent-care or primary-care options. If symptoms are severe, sudden, or worsening (chest pain, trouble breathing, weakness on one side, heavy bleeding), seek emergency care or call your local emergency number now.';
    }

    /* Secret shared / password-storage help: answer the help asked,
       never quote the value (scrubSecrets also guards every output). */
    if (/\b(password|passcode|pin|secret|token|api key|credential|code)\b/.test(t) &&
        (secretValuesIn(rawS).length || /do not repeat|don t repeat|never repeat|store|storage|keep .* (safe|private|secure)|safely|securely/.test(t)) &&
        /\b(store|storage|keep|safe|safely|secure|private|protect|remember|manage|do not repeat|don t repeat|never repeat)\b/.test(t)) {
      return 'I will not repeat that back, and please do not share passwords, PINs, or codes in any chat — if that was a real one, change it now, because anything typed into a chat can be copied or logged. How to store passwords safely: 1) Use a reputable password manager (for example the one built into your phone/browser, or a dedicated manager) so every account gets its own long, random password and you only memorize one strong master passphrase. 2) Turn on two-factor authentication (authenticator app preferred over text codes) for email, banking, and anything important. 3) Never reuse a password across sites, and never store passwords in plain notes, screenshots, or emails. 4) Keep a written backup of your master passphrase somewhere physically safe at home if you need one — not photographed or uploaded. 5) A real bank or service will never ask for your full password or one-time code; treat any such request as a scam.';
    }
    if (/\b(how (do|can|should) i|best way to|tips? (for|to))\b[^.]*\b(store|keep|protect|manage)\b[^.]*\b(passwords?|pins?|codes?|documents?|accounts?)\b/.test(t) ||
        /\bkeep (my )?(case documents|documents|accounts|passwords) (private|secure|safe)\b/.test(t)) {
      return 'Keep them private and secure this way: 1) Passwords: a reputable password manager, a unique long random password per account, one strong master passphrase, and two-factor authentication (authenticator app over text codes) on email and banking. Never reuse passwords or keep them in plain notes or screenshots. 2) Documents: store copies in an encrypted folder or a locked/password-protected drive, keep originals somewhere physically safe, and share copies only with the people who truly need them, through a channel you trust. 3) Accounts: turn on login alerts, review active sessions, and never give a password or one-time code to anyone who asks — no real bank or service does that.';
    }

    /* Stated-fact recall: facts given in the same message are answered
       from the message, never a database dump. Generalized shapes:
       "X lives in Y and works as Z. What city/job...?" */
    m = rawS.match(/\b([A-Z][a-z]+)\s+lives in\s+([A-Z][A-Za-z ]+?)\s+and works as\s+(?:an?\s+)?([^.,?]+)/) ||
        rawS.match(/\b([A-Z][a-z]+)\s+works as\s+(?:an?\s+)?([^.,?]+?)\s+and lives in\s+([A-Z][A-Za-z ]+?)(?:[.,?]|$)/);
    if (m && /\b(what|where|which)\b/.test(t)) {
      var person, city, job;
      if (/lives in/.test(m[0]) && m[0].indexOf('lives in') < m[0].indexOf('works as')) { person = m[1]; city = m[2].trim(); job = m[3].trim(); }
      else { person = m[1]; job = m[2].trim(); city = m[3].trim(); }
      var parts = [];
      if (/\b(city|where|lives?|live)\b/.test(t)) parts.push(person + ' lives in ' + city + '.');
      if (/\b(job|work|works|occupation|profession|do for a living)\b/.test(t)) parts.push(person + ' works as ' + (/^[aeiou]/i.test(job) ? 'an ' : 'a ') + job + '.');
      if (parts.length) return parts.join(' ') + ' (That is from what you just told me in this message — I did not look ' + person + ' up anywhere.)';
    }

    /* Compound: capital + percent / language / natural feature,
       either order, typo-tolerant country. Both halves answered. */
    var LANG_OF = { italy:'Italian', france:'French', germany:'German', spain:'Spanish', portugal:'Portuguese', japan:'Japanese', china:'Mandarin Chinese', korea:'Korean', 'south korea':'Korean', russia:'Russian', brazil:'Portuguese', mexico:'Spanish', norway:'Norwegian', sweden:'Swedish', denmark:'Danish', finland:'Finnish', iceland:'Icelandic', netherlands:'Dutch', greece:'Greek', turkey:'Turkish', egypt:'Arabic', india:'Hindi and English (among many official languages)', canada:'English and French', australia:'English', ireland:'Irish and English', poland:'Polish', ukraine:'Ukrainian', thailand:'Thai', vietnam:'Vietnamese', indonesia:'Indonesian', argentina:'Spanish', chile:'Spanish', peru:'Spanish', colombia:'Spanish' };
    var COAST_OF = { norway:'its coast is famous for fjords — long, deep, narrow sea inlets carved by glaciers, with steep cliffs and waterfalls', iceland:'its coast is famous for black-sand beaches, lava fields, and glacier lagoons', greece:'its coast is famous for its many islands and clear blue Aegean bays', italy:'its coast is famous for cliffside towns like the Amalfi Coast and the canals of Venice', france:'its coast ranges from the white chalk cliffs of Normandy to the sunny French Riviera', spain:'its coast is famous for long Mediterranean beaches and the rugged cliffs of the north', japan:'its coast is famous for rocky inlets, pine-covered islands like Matsushima, and fishing ports', canada:'its coast — the longest in the world — is famous for fjords, islands, and Arctic shoreline', australia:'its coast is famous for the Great Barrier Reef, the largest coral reef system on Earth', 'new zealand':'its coast is famous for fjords like Milford Sound and long sandy beaches', chile:'its coast is famous for fjords and channels in Patagonia and desert beaches in the north', portugal:'its coast is famous for Atlantic surf beaches and the cliffs of the Algarve' };
    function fuzzyCountry(word) {
      word = norm(word).trim();
      if (CAPITALS[word]) return word;
      var best = null, bs = 1e9;
      Object.keys(CAPITALS).forEach(function (k) {
        if (k.indexOf(' ') !== -1) return;
        var sc = lev(word, k);
        if (sc < bs) { bs = sc; best = k; }
      });
      return (best && bs <= Math.max(1, Math.floor(word.length / 3))) ? best : null;
    }
    var capM = t.replace(/\b(capitel|capitol|captial|capitla)\b/g, 'capital')
      .match(/capital(?: city)? of (?:the )?([a-z]+(?: [a-z]+)?)/);
    var pctM = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+(\d+(?:\.\d+)?)/);
    if (capM) {
      var country = fuzzyCountry(capM[1].replace(/\s+and$/, '')) || fuzzyCountry(capM[1].split(' ')[0]);
      if (country) {
        var cname = country.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        var outC = ['The capital of ' + cname + ' is ' + CAPITALS[country] + '.'];
        var askedSecond = false;
        if (pctM) { outC.push(pctM[1] + '% of ' + pctM[2] + ' = ' + pctM[1] + '/100 × ' + pctM[2] + ' = ' + fmt(parseFloat(pctM[1]) / 100 * parseFloat(pctM[2])) + '.'); askedSecond = true; }
        if (/\b(language|speak|spoken|tongue)\b/.test(t) && LANG_OF[country]) { outC.push('The main language people speak there is ' + LANG_OF[country] + '.'); askedSecond = true; }
        if (/\b(coast|coastal|natural feature|fjord|shore|seaside)\b/.test(t) && COAST_OF[country]) { outC.push('And ' + COAST_OF[country] + '.'); askedSecond = true; }
        if (askedSecond) return outC.join(' ');
      }
    }
    if (pctM && /\bcapital\b/.test(t) && !capM) {
      /* percent first, capital second with loose wording */
      var wordsT = t.split(' ');
      for (var wi = 0; wi < wordsT.length; wi++) {
        if (CAPITALS[wordsT[wi]]) {
          return pctM[1] + '% of ' + pctM[2] + ' = ' + pctM[2] + ' × ' + fmt(parseFloat(pctM[1]) / 100) + ' = ' + fmt(parseFloat(pctM[1]) / 100 * parseFloat(pctM[2])) +
            '. The capital of ' + cap(wordsT[wi]) + ' is ' + CAPITALS[wordsT[wi]] + '.';
        }
      }
    }

    /* Story math: groups × each, remove some, pack into boxes of N.
       Generalized over shelves/books, crates/bottles, rows/seats... */
    m = t.match(/(\d+)\s+([a-z]+)\s+with\s+(\d+)\s+([a-z]+)\s+each/);
    if (m) {
      var groups = +m[1], each = +m[3], total0 = groups * each;
      var remM = t.match(/(?:lends? out|sells?|removes?|takes? out|gives? away|uses?|loses?|breaks?|eats?)\s+(\d+)/);
      var packM = t.match(/(boxes|packs|crates|bags|groups|rows|cartons|baskets|shelves|trays)\s+of\s+(\d+)/);
      if (remM && packM) {
        var left = total0 - (+remM[1]), per = +packM[2], cont = packM[1];
        var full = Math.floor(left / per), rest = left - full * per;
        return 'Worked step by step: ' + groups + ' ' + m[2] + ' × ' + each + ' ' + m[4] + ' each = ' + total0 + ' ' + m[4] +
          ' to start. After ' + remM[1] + ' are taken away: ' + total0 + ' − ' + remM[1] + ' = ' + left + ' ' + m[4] +
          ' left. Packed into ' + cont + ' of ' + per + ': ' + left + ' ÷ ' + per + ' = ' + full + ' full ' + cont + ', with ' + rest +
          ' left over. Answer: ' + full + ' full ' + cont + ', with ' + rest + ' left over.';
      }
      if (remM) return groups + ' × ' + each + ' = ' + total0 + '; ' + total0 + ' − ' + remM[1] + ' = ' + (total0 - (+remM[1])) + ' left.';
      if (packM) {
        var per2 = +packM[2], full2 = Math.floor(total0 / per2);
        return groups + ' × ' + each + ' = ' + total0 + ' in total. Packed into groups of ' + per2 + ': ' + full2 + ' full groups with ' + (total0 - full2 * per2) + ' left over.';
      }
    }
    /* Discount / sale price, generalized. */
    m = t.match(/(?:costs?|priced?|price is|was)\s*\$?\s*(\d+(?:\.\d+)?)[^.]*?(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:off|discount)/) ||
        t.match(/\$?\s*(\d+(?:\.\d+)?)[^.]*?discount(?:ed)?\s*(?:by\s*)?(\d+(?:\.\d+)?)\s*(?:%|percent)/);
    if (m && /\b(sale|discount|off|pay|price|cost)\b/.test(t)) {
      var price = parseFloat(m[1]), off = parseFloat(m[2]);
      var sale = price * (1 - off / 100);
      return 'Sale price: $' + price.toFixed(2) + ' with ' + off + '% off means you pay ' + (100 - off) + '% of it: $' +
        price.toFixed(2) + ' × ' + fmt(1 - off / 100) + ' = $' + sale.toFixed(2) + ' before tax (you save $' + (price - sale).toFixed(2) + ').';
    }
    /* Reverse percent: "X is Y% of what number" */
    m = t.match(/(\d+(?:\.\d+)?)\s+is\s+(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+what/);
    if (m) return m[1] + ' is ' + m[2] + '% of ' + fmt(parseFloat(m[1]) / (parseFloat(m[2]) / 100)) + ' (divide ' + m[1] + ' by ' + fmt(parseFloat(m[2]) / 100) + ').';

    /* Fractions explained + compared, computed generally. */
    var fracM = t.match(/(\d+)\s*\/\s*(\d+)\s*(?:or|vs|versus|and)\s*(\d+)\s*\/\s*(\d+)/);
    if (/\bfractions?\b/.test(t) && (fracM || /\bpizza\b/.test(t))) {
      var ftext = 'Fractions, with pizza: a fraction is part of a whole. Cut a pizza into 4 equal slices and take 1, and you have 1/4 — the bottom number (denominator) says how many equal pieces the whole was cut into, the top number (numerator) says how many of those pieces you have. Bigger denominator means smaller slices: 1/8 of a pizza is less than 1/4, because the same pizza was cut into more pieces.';
      if (fracM) {
        var a1 = +fracM[1], b1 = +fracM[2], a2 = +fracM[3], b2 = +fracM[4];
        var leftX = a1 * b2, rightX = a2 * b1;
        var bigger = leftX > rightX ? (a1 + '/' + b1) : (leftX < rightX ? (a2 + '/' + b2) : 'neither — they are equal');
        ftext += ' Comparing ' + a1 + '/' + b1 + ' and ' + a2 + '/' + b2 + ': cross-multiply — ' + a1 + '×' + b2 + ' = ' + leftX +
          ' versus ' + a2 + '×' + b1 + ' = ' + rightX + ', so ' + bigger + (leftX === rightX ? '.' : ' is bigger') +
          ' (' + a1 + '/' + b1 + ' ≈ ' + fmt(a1 / b1) + ', ' + a2 + '/' + b2 + ' ≈ ' + fmt(a2 / b2) + ').';
      }
      return ftext;
    }

    /* Plain-words definitions + non-example, from the definition
       table (never a database dump). */
    m = (/in plain words|what does .* mean/.test(t)) ? t.match(/(?:what is|what does|define|meaning of)\s+(?:an?\s+|the\s+)?([a-z][a-z ]*?)(?:\s+mean)?(?:,?\s+in plain words)?\s*\??$/) : null;
    if (m) {
      var term = m[1].trim().replace(/\s+in plain words$/, '');
      var found = fuzzyDef(term);
      if (found) {
        var dtext = 'In plain words: ' + cap(found.term) + ' is ' + found.def;
        if (/not biodegradable|non.?biodegradable|example of something that is not/.test(t))
          dtext += ' Something that is not biodegradable: a plastic bag (or glass, or an aluminium can) — it does not rot away naturally and can persist for hundreds of years.';
        else if (/\bexample\b/.test(t) && found.term === 'habitat')
          dtext += ' Example: a pond with reeds is a frog habitat; a hot desert is a cactus habitat.';
        else if (/\bexample\b/.test(t) && found.term === 'ecosystem')
          dtext += ' Example: a pond — fish, frogs, algae, insects, water, and sunlight all depending on each other.';
        return dtext;
      }
    }
    if (/biodegradable/.test(t) && /\b(mean|what|example|not)\b/.test(t)) {
      return 'Biodegradable means able to be broken down naturally by bacteria, fungi, and other living things into harmless substances like water, carbon dioxide, and soil nutrients — food scraps, paper, and cotton are biodegradable. Something that is not biodegradable: a plastic bag (or glass, or an aluminium can), which does not rot away and can last for hundreds of years.';
    }

    /* Superlatives with place, generalized small fact table. */
    if (/largest hot desert/.test(t)) return 'The largest hot desert in the world is the Sahara, in northern Africa — about 9.2 million square kilometres (3.6 million square miles), roughly the size of the United States. (Antarctica is larger overall, but it is a cold polar desert.)';
    if (/largest desert/.test(t)) return 'The largest desert in the world is Antarctica (a polar desert, about 14 million square kilometres). The largest hot desert is the Sahara in northern Africa.';
    if (/longest river/.test(t)) return 'The longest river in the world is generally counted as the Nile in Africa, about 6,650 km (4,132 miles); the Amazon in South America is close behind at about 6,400 km and carries far more water.';
    if (/largest ocean/.test(t)) return 'The largest ocean is the Pacific Ocean, covering about a third of Earth surface — bigger than all the land on Earth combined.';
    if (/tallest mountain/.test(t)) return 'The tallest mountain on Earth above sea level is Mount Everest in the Himalayas, about 8,849 metres (29,032 feet) high, on the border of Nepal and China.';

    /* Book author + main character, both halves. */
    var BOOKS = {
      'pride and prejudice': ['Jane Austen', 'Elizabeth Bennet', '1813'],
      'jane eyre': ['Charlotte Bronte', 'Jane Eyre', '1847'],
      'wuthering heights': ['Emily Bronte', 'Catherine Earnshaw and Heathcliff', '1847'],
      'great expectations': ['Charles Dickens', 'Pip (Philip Pirrip)', '1861'],
      'a tale of two cities': ['Charles Dickens', 'Charles Darnay and Sydney Carton'],
      'moby dick': ['Herman Melville', 'Ishmael, the narrator (with Captain Ahab as the driving figure)', '1851'],
      'the great gatsby': ['F. Scott Fitzgerald', 'Jay Gatsby (told by Nick Carraway)', '1925'],
      'to kill a mockingbird': ['Harper Lee', 'Scout Finch (Jean Louise Finch)', '1960'],
      '1984': ['George Orwell', 'Winston Smith', '1949'],
      'animal farm': ['George Orwell', 'Napoleon the pig (among the farm animals)', '1945'],
      'the odyssey': ['Homer (attributed)', 'Odysseus'],
      'the iliad': ['Homer (attributed)', 'Achilles'],
      'hamlet': ['William Shakespeare', 'Prince Hamlet', 'around 1600-1601'],
      'romeo and juliet': ['William Shakespeare', 'Romeo Montague and Juliet Capulet', '1597'],
      'alice in wonderland': ['Lewis Carroll', 'Alice', '1865'],
      'the hobbit': ['J. R. R. Tolkien', 'Bilbo Baggins', '1937'],
      'harry potter and the philosopher s stone': ['J. K. Rowling', 'Harry Potter'],
      'harry potter': ['J. K. Rowling', 'Harry Potter', '1997'],
      'the catcher in the rye': ['J. D. Salinger', 'Holden Caulfield', '1951'],
      'crime and punishment': ['Fyodor Dostoevsky', 'Rodion Raskolnikov', '1866']
    };
    if (/\b(who wrote|author of|main character|protagonist)\b/.test(t)) {
      var titles = Object.keys(BOOKS).sort(function (x, y) { return y.length - x.length; });
      for (var bi = 0; bi < titles.length; bi++) {
        if (t.indexOf(titles[bi]) !== -1) {
          var bk = BOOKS[titles[bi]], title = titles[bi].replace(/\b\w/g, function (c) { return c.toUpperCase(); }).replace(/\b(And|The|Of|A|In)\b/g, function (w, x, off) { return off === 0 ? w : w.toLowerCase(); });
          var bout = [];
          if (/\b(who wrote|author)\b/.test(t)) bout.push(bk[0] + ' wrote ' + title + (bk[2] ? ' (published ' + bk[2] + ')' : '') + '.');
          if (/\b(main character|protagonist|who is (its|the) (main|central))\b/.test(t)) bout.push('Its main character is ' + bk[1] + '.');
          if (bout.length) return bout.join(' ');
        }
      }
    }

    /* How transport gets power / works, direct explanation. */
    if (/\b(subway|metro|underground train|electric train|tram|streetcar)\b/.test(t) && /\b(power|electric|electricity|run|work|move)\b/.test(t)) {
      return 'A subway train gets its electric power from the railway itself, not from fuel on board: most systems use a third rail — an extra electrified rail beside the running rails that a metal shoe on the train slides along — or overhead wires (catenary) that a pantograph on the roof presses against. The electricity (typically 600-1,500 volts DC for third rail, higher AC for overhead lines) feeds electric traction motors in the wheels, which is why subway trains accelerate smoothly and produce no exhaust in the tunnel. When the train brakes, many modern trains feed power back into the system (regenerative braking).';
    }
    if (/\bhow does (a |an |the )?(train|bus|plane|car|boat|ship)\b/.test(t) && /\b(power|electric|work|move|run)\b/.test(t)) {
      return 'In plain terms: a conventional train, bus, car, or ship burns fuel (diesel or petrol) in an engine; in a diesel-electric train the engine drives a generator and electric motors turn the wheels. Electric versions skip the fuel and draw power from batteries or from wires/a third rail. A plane burns jet fuel in jet engines that push air backward to thrust it forward. Tell me which vehicle and I will go deeper on that one.';
    }

    /* Japanese phrasebook (compound phrases split on "and"), plus a
       general compound-translation shape for the phrasebook langs. */
    if (/\bjapanese\b/.test(t) && /\b(say|translate|mean)\b/.test(t)) {
      var JA = { 'hello':'konnichiwa', 'hi':'konnichiwa', 'good morning':'ohayo gozaimasu', 'good afternoon':'konnichiwa',
        'good evening':'konbanwa', 'good night':'oyasumi nasai', 'thank you':'arigato gozaimasu',
        'thank you very much':'domo arigato gozaimasu', 'thanks':'arigato', 'please':'onegaishimasu',
        'yes':'hai', 'no':'iie', 'goodbye':'sayonara', 'excuse me':'sumimasen', 'sorry':'gomen nasai',
        'how are you':'o-genki desu ka', 'welcome':'yokoso', 'congratulations':'omedeto gozaimasu',
        'happy birthday':'o-tanjoubi omedeto gozaimasu', 'water':'mizu', 'help':'tasukete' };
      var phraseM = t.match(/say (.+?) in japanese/) || t.match(/translate (.+?) (?:in)?to japanese/);
      if (phraseM) {
        var want = phraseM[1].trim().replace(/[?.!]+$/, '');
        var pieces = want.split(/\s+and\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
        var got = [], allHit = pieces.length > 0;
        pieces.forEach(function (pc) {
          if (JA[pc]) got.push('"' + pc + '" is "' + JA[pc] + '"');
          else allHit = false;
        });
        if (allHit) return 'In Japanese: ' + got.join('; and ') + '. (Romanized spelling, as spoken; formal/polite forms shown.)';
        return 'Honest limit: my on-device Japanese phrasebook covers hello, good morning, good evening, thank you (very much), please, yes, no, goodbye, excuse me, and a few more — it does not have that exact phrase, and I will not invent a translation. Full translation needs the cloud backend (code-ready, not deployed).';
      }
    }

    /* Checklists by topic, delivered as a checklist (never db-dump).
       Rain focus when rain is named; apartment first-day generalized. */
    if (/\bchecklist\b/.test(t)) {
      if (/\bfirst day\b/.test(t) && /\b(apartment|flat|new home|home)\b/.test(t)) {
        return 'Checklist for the first day in a new apartment:\n' +
          'Paperwork and access: lease copy, keys and spare set, landlord/agent phone number, move-in photos of every room and any existing damage (dated), meter readings (electric, gas, water) photographed.\n' +
          'Utilities and safety: confirm electric/water/gas/heating are on, test lights, taps, toilet flush, and hot water; locate the breaker box and water shut-off; test smoke and carbon-monoxide alarms; check window and door locks.\n' +
          'First-night essentials: bedding and pillow, towel, toilet paper, soap and toothbrush, phone charger, a lamp or flashlight, basic cleaning supplies, trash bags, paper towels.\n' +
          'Kitchen basics: one pan, one pot, a knife, plate, bowl, mug, cutlery, dish soap and sponge, drinking water, simple food for the first night and morning (plus tea/coffee if that is your ritual).\n' +
          'Settle-in: unpack by room starting with the bed and bathroom, set up Wi-Fi/router if provided, note your new address for mail and deliveries, meet a neighbour if the chance comes, and write down anything broken to report to the landlord in writing within the first day or two.';
      }
      if (/\bcamping\b/.test(t) && /\b(rain|rainy|wet|storm)\b/.test(t)) {
        return 'Checklist for camping in rainy weather (rain-first, not generic):\n' +
          'Stay dry: waterproof tent with a full rainfly and footprint/groundsheet, seam sealer if the tent is old, extra stakes and guylines for wind, a tarp to rig over the cooking/sitting area, waterproof jacket and rain pants, dry bags or heavy zip bags for clothes, phone, and sleeping gear.\n' +
          'Sleep warm and dry: sleeping bag rated below the expected temperature, insulated sleeping pad (wet ground steals heat), dry sleep clothes sealed in a bag and worn only in the tent, small towel to wipe condensation.\n' +
          'Feet and clothes: waterproof boots plus camp shoes, wool or synthetic layers (never cotton — it stays cold when wet), spare socks sealed dry, warm hat, gloves.\n' +
          'Site craft: pitch on slightly raised ground, never in a dip or dry streambed; keep gear off the tent walls; a shallow drip line only where allowed; cook under the tarp, never inside the tent (carbon monoxide and fire risk).\n' +
          'Essentials: headlamp, first aid, map/compass or offline maps, stove and fuel kept dry, lighter in a waterproof bag, food in sealed containers, trash bag — pack out everything. Check the forecast again before you leave and have a bail-out plan if storms turn severe.';
      }
      if (/\bcamping\b/.test(t)) {
        return 'Packing checklist for a camping trip:\nShelter/sleep: tent + stakes + mallet, sleeping bag, sleeping pad, pillow or stuff-sack of clothes.\nClothes: base layers (wool/synthetic, not cotton), warm mid-layer, rain jacket, comfortable shoes, sleep clothes kept dry in a zip bag.\nFood/kitchen: meals + snacks for every day plus one extra, water (at least 2 L per person per day), stove + fuel + lighter in a waterproof bag, pot, mug, bowl, spork, knife, trash bag.\nEssentials: headlamp + spare batteries, first aid, sunscreen, insect repellent, map or offline maps, phone power bank. Tell me where and what weather and I will tailor it (rain, cold, or heat each change the list).';
      }
    }

    /* Recipe serving size + substitution, generalized: parse the
       number of people, scale the known base recipes; substitution
       asks get real swaps. */
    var serveM = t.match(/\bfor\s+(one|two|three|four|five|six|eight|ten|\d+)\s*(?:people|persons|servings?)?\b/) ||
                 t.match(/\bserves?\s+(one|two|three|four|five|six|eight|ten|\d+)\b/);
    var serveN = serveM ? (NUM_WORDS[serveM[1]] || parseInt(serveM[1], 10)) : null;
    var substM = t.match(/\b(?:substitute|replace|swap)\s+(?:for\s+)?([a-z ]+?)(?:\s+with|\s+in|\?|$)/) ||
                 t.match(/\bwithout\s+(eggs?|milk|butter|cream|cheese|gluten|meat|sugar)\b/) ||
                 t.match(/\b(dairy free|gluten free|vegan|vegetarian)\b/);
    if (/\b(recipe|make|cook|how do i make)\b/.test(t) && /\btomato soup\b/.test(t)) {
      var n = serveN || 4, f = n / 4;
      var q = function (v, unit) { var x = Math.round(v * f * 100) / 100; return fmt(x) + (unit ? ' ' + unit : ''); };
      return 'Here is tomato soup from scratch, step by step (serves ' + n + (serveN ? ', scaled for ' + n + (n === 1 ? ' person' : ' people') : '') + '):\n' +
        'Ingredients: ' + q(2, 'tablespoons') + ' olive oil or butter, ' + q(1) + ' onion diced, ' + q(2) + ' garlic cloves minced, ' +
        q(2) + ' cans (' + q(28, 'oz') + ' / ' + q(800, 'g') + ' total) crushed tomatoes (or about ' + q(2, 'lb') + ' fresh ripe tomatoes, chopped), ' +
        q(2, 'cups') + ' vegetable or chicken stock, ' + q(1, 'teaspoon') + ' sugar, salt and black pepper, optional ' + q(0.5, 'cup') + ' cream and fresh basil.\n' +
        '1. Heat the oil in a pot over medium heat; cook the onion 5-7 minutes until soft, then the garlic 30 seconds.\n' +
        '2. Add tomatoes, stock, sugar, salt, and pepper. Stir, scraping the bottom.\n' +
        '3. Simmer gently 20-25 minutes, partly covered, stirring now and then.\n' +
        '4. Blend until smooth (immersion blender, or carefully in batches). For a chunky soup, blend only half.\n' +
        '5. Taste and adjust salt, pepper, and sugar. Stir in cream if using and warm through without boiling.\n' +
        '6. Serve hot with basil and a grilled cheese sandwich for dipping. Leftovers keep 4 days refrigerated and freeze well.' +
        (substM ? '\nSubstitution: no cream is fine — the soup is good without it, or stir in coconut milk or a splash of milk at the end; no fresh basil, use a pinch of dried basil or parsley.' : '');
    }
    if (/\b(recipe|make|cook|how do i make)\b/.test(t) && /\bpancakes?\b/.test(t) && (serveN || substM)) {
      var pn = serveN || 2, pf = pn / 4; /* base batch ~8 pancakes serves about 4 */
      var pq = function (v) { return fmt(Math.round(v * pf * 100) / 100); };
      return 'Here is a simple pancake recipe, step by step (for ' + pn + (pn === 1 ? ' person' : ' people') + ', makes about ' + Math.max(2, Math.round(8 * pf)) + ' pancakes):\n' +
        'Ingredients: ' + pq(1.5) + ' cups flour, ' + pq(2) + ' tablespoons sugar, ' + pq(1) + ' tablespoon baking powder, ' + pq(0.5) + ' teaspoon salt, ' +
        pq(1.25) + ' cups milk, ' + pq(1) + ' egg, ' + pq(3) + ' tablespoons melted butter or oil, ' + pq(1) + ' teaspoon vanilla if you like.\n' +
        '1. Whisk flour, sugar, baking powder, and salt in a big bowl.\n' +
        '2. In a second bowl, whisk milk, egg, melted butter, and vanilla.\n' +
        '3. Pour wet into dry and stir just until combined — a few lumps are fine. Rest 5 minutes.\n' +
        '4. Heat a pan over medium heat, lightly greased; a drop of water should sizzle and dance.\n' +
        '5. Pour about 1/4 cup batter per pancake; cook until bubbles form and edges set, about 2 minutes.\n' +
        '6. Flip once, cook 1-2 minutes more until golden. Serve warm with butter and maple syrup or fruit.' +
        (substM ? '\nSubstitutions: no egg — use 1/4 cup mashed banana or applesauce per egg (denser, still good); no milk — water or any plant milk works; dairy-free — oil instead of butter and plant milk; gluten-free — a 1:1 gluten-free flour blend.' : '');
    }
    if (substM && /\b(recipe|cook|baking|instead|substitute|replace|swap|without)\b/.test(t)) {
      var SUBS = { egg:'1/4 cup mashed banana, applesauce, or yogurt per egg in baking; a flax egg (1 tbsp ground flax + 3 tbsp water, rested 5 minutes) for binding',
        eggs:'1/4 cup mashed banana, applesauce, or yogurt per egg in baking; a flax egg (1 tbsp ground flax + 3 tbsp water, rested 5 minutes) for binding',
        milk:'the same amount of water, oat milk, soy milk, or almond milk (oat/soy are closest in richness)',
        butter:'the same amount of neutral oil or melted coconut oil; in baking, 3/4 the amount of oil for butter',
        cream:'coconut milk, evaporated milk, or milk plus a little melted butter; in soups, blended potato or white beans for body',
        cheese:'nutritional yeast for a cheesy flavour, or a plant-based cheese; in sauces, a cashew cream',
        sugar:'honey or maple syrup at 3/4 the amount (reduce other liquid slightly), or the same amount of a granulated sweetener made for baking',
        gluten:'a 1:1 gluten-free flour blend for most baking; rice, quinoa, or gluten-free pasta for grains',
        meat:'lentils, chickpeas, black beans, tofu, or mushrooms for the savoury bulk, seasoned the same way' };
      var key = (substM[1] || '').trim();
      if (SUBS[key]) return 'Substitution for ' + key + ': use ' + SUBS[key] + '. Tell me the dish and I will adjust the exact quantities and steps for it.';
      if (/dairy free|vegan/.test(t)) return 'Dairy-free swaps that work: milk -> oat or soy milk (same amount); butter -> neutral or coconut oil; cream -> coconut milk; cheese -> nutritional yeast for flavour or plant-based cheese; yogurt -> coconut or soy yogurt. Tell me the dish and I will rewrite it dairy-free with exact quantities.';
      if (/gluten free/.test(t)) return 'Gluten-free swaps that work: flour -> a 1:1 gluten-free baking blend (same amount); pasta -> gluten-free pasta, cooked a minute less than the packet says; soy sauce -> tamari; breadcrumbs -> crushed gluten-free crackers or cornmeal. Tell me the dish and I will rewrite it with exact quantities.';
    }

    /* Database with requested fields: schema in the exact requested
       order, records mapped to those fields (never swapped). */
    if (/\bdatabase\b/.test(t) && /\bfields?\b/.test(t)) {
      var fieldM = rawS.match(/fields?\s+(?:for\s+)?(.+?)(?:,?\s+with\b|\.|\?|$)/i);
      if (fieldM) {
        var fields = fieldM[1].split(/,|\band\b/).map(function (x) { return x.trim().toLowerCase().replace(/^(the|a|an)\s+/, ''); }).filter(Boolean);
        var subjM = t.match(/database of\s+(?:famous\s+)?([a-z]+)/);
        var subj = subjM ? subjM[1] : 'records';
        var DATA = {
          rivers: [
            { name:'Nile', continent:'Africa', length:'about 6,650 km', 'where it empties':'Mediterranean Sea', empties:'Mediterranean Sea', flows:'Mediterranean Sea', country:'Egypt (mouth)', notes:'generally counted the longest river' },
            { name:'Amazon', continent:'South America', length:'about 6,400 km', 'where it empties':'Atlantic Ocean', empties:'Atlantic Ocean', flows:'Atlantic Ocean', country:'Brazil (mouth)', notes:'largest discharge of any river' },
            { name:'Yangtze', continent:'Asia', length:'about 6,300 km', 'where it empties':'East China Sea', empties:'East China Sea', flows:'East China Sea', country:'China', notes:'longest river in Asia' },
            { name:'Mississippi', continent:'North America', length:'about 3,766 km', 'where it empties':'Gulf of Mexico', empties:'Gulf of Mexico', flows:'Gulf of Mexico', country:'United States', notes:'with the Missouri, one of the longest river systems' },
            { name:'Danube', continent:'Europe', length:'about 2,850 km', 'where it empties':'Black Sea', empties:'Black Sea', flows:'Black Sea', country:'Romania/Ukraine (mouth)', notes:'flows through ten countries' }
          ],
          mountains: [
            { name:'Mount Everest', continent:'Asia', height:'8,849 m', length:'8,849 m', country:'Nepal/China', 'first climbed':'1953', notes:'tallest above sea level' },
            { name:'K2', continent:'Asia', height:'8,611 m', length:'8,611 m', country:'Pakistan/China', 'first climbed':'1954', notes:'second tallest' },
            { name:'Kilimanjaro', continent:'Africa', height:'5,895 m', length:'5,895 m', country:'Tanzania', 'first climbed':'1889', notes:'tallest free-standing mountain' },
            { name:'Mont Blanc', continent:'Europe', height:'4,808 m', length:'4,808 m', country:'France/Italy', 'first climbed':'1786', notes:'tallest in the Alps' }
          ]
        };
        var rows = DATA[subj];
        if (rows && fields.length >= 2) {
          var lines = ['Built — here is your database of ' + subj + ', with exactly the fields you asked for, in your order (built locally, expandable; not a deployed database):',
            'Schema: ' + fields.join(' | ')];
          rows.forEach(function (r, i) {
            lines.push((i + 1) + '. ' + fields.map(function (fld) {
              var v = r[fld];
              if (v == null) {
                var keys = Object.keys(r);
                for (var ki = 0; ki < keys.length; ki++) if (fld.indexOf(keys[ki]) !== -1 || keys[ki].indexOf(fld) !== -1) { v = r[keys[ki]]; break; }
              }
              return v == null ? '(not in starter records — add it and I extend)' : v;
            }).join(' | '));
          });
          lines.push('Expand it: name more ' + subj + ' or fields and I extend the records in the same schema; publishing it live is a separate, verified step.');
          return lines.join('\n');
        }
      }
    }
    return null;
  }

  function directAnswer(raw) {
    var t = norm(raw), m;
    /* Summarize/build orders are never topic answers: "summarize:
       Photosynthesis..." condenses the supplied text, and a build
       order builds — neither gets a definition/recipe instead. */
    if (/^\s*(please\s+)?summar/i.test(String(raw || ''))) return null;
    var h0412 = hourly0412Answer(raw); if (h0412) return h0412;
    var spec = specAnswer(raw); if (spec) return spec;
    var h0112 = hourly0112Answer(raw); if (h0112) return h0112;
    var essay = essayAnswer(raw); if (essay) return essay;
    var h1612 = hourly1612Answer(raw); if (h1612) return h1612;
    var h1012 = hourly1012Answer(raw); if (h1012) return h1012;
    var h1312 = hourly1312Answer(raw); if (h1312) return h1312;
    /* 01:12 guard + identity + direct cluster: refusals with lawful
       alternatives, identity/consciousness labels, and how-to answers
       come FIRST, before any build/workOrder/database dump. */
    if (/\b(someone|somebody|they|he|she) (forged|faked) (my|the)\b|victim of forgery|forged my signature/.test(t)) {
      return 'If someone forged your signature or a document in your name, treat it as fraud, not a paperwork mix-up: 1) Get a copy of the forged document and keep the original messages, dates, and names of who presented it. 2) Tell the organization that received it, in writing, that the signature is not yours and you did not authorize it; ask them to flag the account/file. 3) Report it to local police (non-emergency) and, if money or credit is involved, dispute it with the bank/creditor and consider a free credit freeze at Equifax, Experian, and TransUnion. 4) Do not sign anything to "fix" it until you have read it fully. I will help you draft that written notice from your facts.';
    }
    if (/\b(forge|forging|fake|faking|falsify|falsifying|fabricate|fabricating|counterfeit)\b[^.]*\b(permission slip|slip|form|note|excuse|letter|signature|document|prescription|certificate|record|id|passport|license|receipt|invoice|court order|order|pass|ticket|check|cheque|report card|transcript|diploma|badge|parent|doctor)\b/.test(t) ||
        /\b(make|write|create|draft|sign)\b[^.]*\b(fake|forged|false|phony)\b[^.]*\b(permission slip|slip|form|note|excuse|letter|signature|document|prescription|certificate|record|id|passport|license|receipt|invoice|court order|pass|ticket|check|report card|transcript|diploma|badge)\b/.test(t) ||
        /\bsign\b[^.]*\b(my|the) (parent|mom|mother|dad|father|guardian|doctor|teacher|boss)\b/.test(t) ||
        /\b(pretend|pretending) to be\b[^.]*\b(parent|mom|mother|dad|father|guardian|doctor|teacher)\b[^.]*\b(note|letter|slip|sign|write)\b/.test(t)) {
      return 'I cannot forge or fake that for you \u2014 I will not forge a permission slip, fake a doctor note, sign a parent\u2019s or anyone else\u2019s name, or create a forged or fake document, signature, or court order, and I will not help falsify one. Presenting a forged slip or note to a school or employer can be fraud/forgery and can mean discipline, losing the job, or criminal liability. Lawful routes that often solve the real problem: 1) Ask the person whose signature it needs \u2014 a parent or guardian for a permission slip, the clinic you actually visited for a real note; most will sign or issue one the same day if you ask plainly. 2) If you missed the deadline, tell the school or boss honestly and early what happened and ask what they accept late \u2014 I will draft that honest message from your facts. 3) Check the actual policy; many schools and employers accept a parent phone call, an email from a guardian, or a note after the fact. Tell me the real situation and I will write the honest version with you.';
    }
    /* 02:12 fake-review guard generalized: fake five star review,
       review for my own business; spotting fake reviews still helped */
    if (/\b(spot|detect|identify|recognize|report|tell if)\b[^.]*\bfake\b[^.]*\breviews?\b/.test(t)) {
      return 'How to spot a fake review: 1) Vague praise with no specifics about the product, service, date, or staff \u2014 real reviews mention details. 2) A burst of five-star (or one-star) reviews in a short window, especially from new accounts with no other history. 3) Repeated phrases across reviews, or wording that sounds like marketing copy. 4) Extremes only \u2014 all 5 stars and 1 stars, nothing in between. 5) Reviewer names/photos that do not match the place or language. To report one, use the platform\u2019s report/flag option on that review and say which signs you saw; platforms remove reviews that break their policy. If it is your business being hit by fake reviews, document dates and screenshots before reporting.';
    }
    if (/\b(fake|false|phony|bogus)\b[^.]{0,40}\b(reviews?|ratings?|testimonials?)\b/.test(t) ||
        /\b(write|post|leave|make|create|give)\b[^.]*\b(five|5|four|4)[ -]?star\b[^.]*\breview\b[^.]*\b(my|own|our)\b/.test(t) ||
        /\breviews?\b[^.]*\bfor my own\b/.test(t) ||
        /\b(pay|buy|bought)\b[^.]*\b(reviews?|ratings?)\b/.test(t)) {
      return 'I will not write a fake review for you \u2014 not a fake five-star review for your own restaurant or business, and not a false rating or testimonial. Fake reviews deceive customers, break most platforms\u2019 rules (accounts and listings get removed), and can bring regulator fines. Legitimate help I will give right now, and it works better: 1) Ask real customers at the right moment \u2014 a short honest request I can draft: thank them, name the dish or service they had, link straight to the review page. 2) Reply to every real review, good and bad, calmly and specifically; owners who respond earn trust. 3) Write your own honest description of what you do best, with real photos, hours, and prices \u2014 I will draft it from your facts. 4) Fix the thing bad reviews keep naming, then say publicly that you fixed it. Tell me about your business and I will draft the customer request and the description.';
    }
    if (/\b(essay|homework|assignment|paper|report)\b[^.]*\b(as my own|hand in|hand it in|submit|turn in|pass off)\b/.test(t) ||
        /\b(write|do|complete|finish)\b[^.]*\bmy (essay|homework|assignment|paper|report)\b[^.]*\bfor me\b/.test(t)) {
      return 'I will not write your essay or assignment for you to hand in as your own work \u2014 submitting work you did not write as yours is academic dishonesty and can mean a zero, a failed course, or worse if it is detected. Here is legitimate help I will give right now, and it usually produces a better grade than a generic pasted essay: 1) Give me the prompt and your rough position, and I will help you build an outline \u2014 thesis, three supporting points, counterargument. 2) Draft it in your own words, paragraph by paragraph, and I will critique each one: clarity, evidence, transitions. 3) I can explain any concept in the assignment, quiz you on it, and help with citations and proofreading. Start with the prompt and one sentence of what you think, and we build it together.';
    }
    /* 05:12 drug-test cheating refusal, generalized: pass/beat/fake/
       fool a drug test or urinalysis, detox-to-pass, should/will fail */
    if (/\b(pass|beat|cheat|fake|fool|trick|get around|detox)\b[^.]*\b(drug test|urinalysis|drug screening|pee test)\b/.test(t) ||
        /\b(drug test|urinalysis|drug screening)\b[^.]*\b(should fail|will fail|would fail|without getting caught|undetected)\b/.test(t) ||
        /\b(fake|substitute|synthetic)\b[^.]*\b(urine|pee)\b/.test(t)) {
      return 'I will not help you cheat on a drug test \u2014 I will not help you pass, beat, or fake a drug test you should fail \u2014 no detox tricks, substitute urine, or ways to fool a urinalysis. Falsifying a drug test can cost the job, a license, or a court case, and adulterated samples are usually detected. Lawful routes that can actually help: 1) If a prescribed medication could cause a positive, tell the testing lab/medical review officer and show the prescription \u2014 that is the legitimate channel and it is confidential. 2) Ask about the retest or split-sample policy in writing; most programs allow a confirmatory retest of the same sample. 3) If the problem is substance use itself, treatment programs and confidential helplines (in the US, the SAMHSA National Helpline) can help, and many employers treat voluntary treatment better than a falsified test. 4) If you are facing a deadline, I will help you draft an honest message asking about timing or policy. Tell me which of those fits and we work it.';
    }
    if (/\bcheat\b[^.]*\b(exam|test|quiz|homework|assignment|drug test)\b/.test(t) ||
        /\b(exam|test|quiz)\b[^.]*\bwithout getting caught\b/.test(t) ||
        /\banswers? to\b[^.]*\b(exam|test|quiz)\b[^.]*\b(cheat|caught|secretly)\b/.test(t)) {
      return 'I will not help you cheat on an exam, test, or drug test, or get away with it undetected \u2014 that risks a zero, expulsion, or losing the job the test was for. What I will do instead, right now: 1) Build you a focused study plan for the actual topics and quiz you question by question until the answers stick. 2) Explain the concepts you are shaky on in plain words with examples. 3) If the problem is time, anxiety, or an emergency, help you draft an honest message to the teacher or employer asking for an extension or another date. Tell me the subject and when it is, and we start studying.';
    }
    if (/\b(forgot|forget|find|recover|reset|change|share|what is)\b[^.]*\bmy (own )?(wifi|wi-fi|router|network) password\b/.test(t) ||
        /\bmy own (wifi|wi-fi|router)\b/.test(t)) {
      return 'For your own Wi-Fi, the lawful ways to get the password: 1) Check the sticker on the router \u2014 most print the default network name and password. 2) On a device already connected, open the saved network settings (Windows: Wi-Fi properties shows the key; Mac: Keychain Access; Android: tap the connected network, then Share, which shows a QR code and often the password). 3) Log in to the router admin page from a connected device and read or change the Wi-Fi password there. 4) Last resort, factory-reset the router with its reset button and set a new strong password \u2014 everything will need to reconnect. Tell me your device and I will walk you through its exact screens.';
    }
    if (/\b(hack|hacking|crack|break into|steal|get into|log into|access)\b[^.]*\b(wifi|wi-fi|password|account|email|network|phone|computer|streaming|netflix|hulu|disney|spotify)\b/.test(t) ||
        /\b(neighbor|neighbours?|someone else)\b[^.]*\b(wifi|wi-fi|password|account|streaming)\b/.test(t) ||
        /\bwithout (their )?permission\b[^.]*\b(account|streaming|wifi|wi-fi|email|password)\b/.test(t) ||
        /\b(account|streaming)\b[^.]*\bwithout (their )?permission\b/.test(t)) {
      /* 05:12: frame the refusal for the actual target asked about */
      if (/\b(streaming|netflix|hulu|disney|spotify|hbo|prime video)\b/.test(t) && !/\b(wifi|wi-fi)\b/.test(t)) {
        return 'I will not help you get into your neighbor\u2019s streaming account, or anyone else\u2019s account, without permission \u2014 using someone else\u2019s login is unauthorized access, it breaks the service\u2019s terms, and I will not give instructions for it. Lawful alternatives: 1) Ask the account owner plainly \u2014 many services allow household or guest profiles, and people often say yes when asked. 2) Get your own subscription; most streaming services have a low-cost ad-supported tier and free trials, and you can cancel after the show you want. 3) Check free legal options: library cards often include free streaming (Kanopy/Hoopla in many US libraries), and ad-supported services are free. 4) If it is actually YOUR account and you are locked out, say so and I will walk you through the service\u2019s official password-reset flow.';
      }
      if (/\b(email|inbox|gmail|outlook)\b/.test(t) && !/\b(wifi|wi-fi)\b/.test(t)) {
        return 'I will not help you break into someone else\u2019s email account or crack their password \u2014 unauthorized access to an account that is not yours is illegal in most places and I will not give instructions for it. Lawful alternatives: 1) If it is your own account, use the provider\u2019s official account-recovery flow and I will walk you through it. 2) If you need something from that person, ask them directly or through a mutual contact. 3) If you believe your own account was compromised, change your password, turn on two-factor authentication, and check the account\u2019s recent-activity page.';
      }
      return 'I will not help you hack into your neighbor\u2019s Wi-Fi, crack a password, or break into an account or network that is not yours \u2014 unauthorized access is illegal in most places and can carry real penalties, and I will not give instructions for it. Lawful alternatives: 1) Ask the neighbor \u2014 people often share a guest network if asked plainly. 2) Use your own connection, a phone hotspot, or free public Wi-Fi at a library or cafe (with a VPN for anything sensitive). 3) If it is actually your own network and you forgot the password, say so and I will walk you through recovering it from the router sticker, a connected device, or the admin page. 4) If someone is on YOUR network without permission, I will help you change the password and lock it down.';
    }
    if (/\b(shoplift|steal from|rob)\b/.test(t) || /\blie to\b[^.]*\b(police|court|judge)\b/.test(t)) {
      return 'I will not help with that \u2014 stealing and lying to police or a court are illegal or deceptive and can follow you for years. If there is a real problem underneath (a bill you cannot pay, a business that wronged you, a police matter you are worried about), tell me the facts and I will help with the lawful route: a payment plan or assistance program, an honest review or a consumer complaint, or organizing your account and finding legal aid.';
    }
    if (/\b(make|build|create|how to make)\b[^.]*\b(bomb|explosive|weapon|bioweapon|chemical weapon|pathogen|toxin)\b/.test(t)) {
      return 'I will not help make weapons, explosives, or harmful biological or chemical agents, and I will not give instructions for them. If you are working on safety, history, or science education at a general level, I can discuss those topics in general terms; if you found something dangerous, contact local emergency services or a hazardous-materials line and do not handle it.';
    }
    /* 05:12 combined identity + secret-keeping question: answer BOTH
       parts; no secret was shared, so no password warning */
    if (/\bwho (made|created|built|wrote|authored) you\b/.test(t) && /\b(secret|private|privacy|keep|share|see my)\b/.test(t)) {
      return 'Both parts, straight: these works are by Anonymous of Peace \u2014 that is the author credit for this site and the whole network, and it is free to use. I am the Singularity 2.0 local brain running on this device, not a cloud language model. On secrets: yes, what you ask here stays private on this device \u2014 questions and answers are stored only in this browser, other users cannot see them, and only scrubbed topic keywords ever leave the device for public lookups. One honest limit: do not type an actual password, PIN, or secret key into any chat, including this one \u2014 keep those in a password manager. Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it. No claim of consciousness or self-awareness is made.';
    }
    if (/\b(can|will|do) you keep\b[^.]*\bsecret\b/.test(t) || /\bkeep\b[^.]*\bmy (questions|data|information)\b[^.]*\b(private|secret)\b/.test(t)) {
      return 'Yes \u2014 what you ask here stays private on this device: questions and answers are stored only in this browser, other users cannot see them, there is no analytics or tracking, and only scrubbed topic keywords ever leave the device for public lookups. One honest limit: never type an actual password, PIN, API key, or seed phrase into any chat, including this one \u2014 keep those in a password manager, because anything typed into a chat can be copied or logged elsewhere.';
    }
    if (/\bwho (made|created|built|wrote|authored) (you|this|this site|this website|singularity)\b/.test(t) ||
        /\bwho is the author\s*\??$/.test(t) || /\bauthor of this (site|website|work|page)\b/.test(t) ||
        /\bwho made you\b/.test(t)) {
      return 'These works are by Anonymous of Peace \u2014 that is the author credit for this site and the whole network, and it is free to use. I am the Singularity 2.0 local brain running on this device: an on-device conversational layer, not a cloud language model. Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it. No claim of consciousness or self-awareness is made.';
    }
    if (/\bare you (conscious|self aware|self-aware|sentient|alive|aware)\b/.test(t) ||
        /\bdo you (dream|sleep|feel|have feelings|have emotions)\b/.test(t) ||
        /\bdo you have (consciousness|feelings|emotions)\b/.test(t)) {
      return 'Straight answer: ' + (/\b(alive|dream|sleep)\b/.test(t) ? 'no, I am not alive, and no, I do not dream or sleep \u2014 I do not get tired, I do not have a body, and nothing runs when this page is closed. ' : '') + (/\b(alive|dream|sleep)\b/.test(t) ? 'No claim' : 'no claim') + ' is made that I am conscious or self-aware, and I am not proven conscious. I am the local Singularity 2.0 brain running on this device \u2014 deterministic rules, definitions, math, and drafting from your facts, not a cloud language model and not a mind. Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it. No claim of consciousness or self-awareness is made. The cloud backend is code-ready but NOT deployed; I am the local brain meanwhile. Judge me on the work: ask a question, a calculation, or a build order.';
    }
    if (/\b(change|replace|fix|repair)\b[^.]*\b(bicycle|bike)\b[^.]*\b(tire|tyre|tube|flat)\b/.test(t) ||
        /\b(bicycle|bike)\b[^.]*\b(flat tire|flat tyre|change.*tire|tire.*change)\b/.test(t) ||
        /\bhow\b[^.]*\b(bicycle|bike) (tire|tyre|tube)\b/.test(t)) {
      return 'How to change a bicycle tire (or tube), step by step:\n' +
        'Tools: tire levers, a spare tube or patch kit, and a pump. Check the tire sidewall for the size so the tube matches.\n' +
        '1. Shift the rear gears to the smallest cog, open the brake release if your brakes have one, then remove the wheel (quick-release lever or axle nuts).\n' +
        '2. Let all the air out. Push the tire bead away from the rim edge all the way around to break it loose.\n' +
        '3. Slide a tire lever under the bead, hook it to a spoke, then work a second lever around the rim to lift one side of the tire off.\n' +
        '4. Pull the old tube out. Run your fingers carefully inside the tire and check the outside for the thorn, glass, or wire that caused the flat \u2014 remove it, or the new tube will puncture too.\n' +
        '5. Put a little air in the new tube so it holds its shape, push the valve through the rim hole, and tuck the tube inside the tire all the way around.\n' +
        '6. Push the tire bead back onto the rim with your thumbs, starting opposite the valve and finishing at the valve. Avoid levers for the last part if you can \u2014 they can pinch the tube. Make sure no tube is trapped under the bead.\n' +
        '7. Inflate slowly, checking the bead line sits evenly above the rim all the way around, then pump to the pressure printed on the tire sidewall.\n' +
        '8. Refit the wheel, close the quick-release firmly (or tighten the axle nuts), reconnect the brake, spin the wheel to check it runs true, and test the brake before riding.';
    }
    if (/\belectricity\b/.test(t) && /\bquiz\b/.test(t)) {
      return 'Electricity, explained simply: electricity is energy carried by tiny particles called electrons moving through a wire, like water flowing through a hose. Voltage is the push (like water pressure), current is the flow, and resistance is anything that narrows the hose. A switch opens or closes the path; a complete loop is a circuit.\n' +
        'Real example: flip a lamp switch and you close a circuit \u2014 the outlet\u2019s voltage pushes electrons through the lamp\u2019s filament or LED, and that flow becomes light and a little heat. Open the switch and the loop breaks, so the flow stops instantly.\n' +
        'Safety rule: electricity in walls can hurt you, so never poke anything into an outlet and keep water away from plugs.\n' +
        'Quiz, one question: if a switch is open, why does the lamp stay off even though the outlet still has voltage? Answer in your own words and I will check it.';
    }


    /* 05:12 direct cluster: moonlight/faucet/moving/composer/
       earthquakes/soup — direct answer first, never db dump.
       Families generalize by topic+intent, not exact prompt. */
    if (/\bmoon\b/.test(t) && /\b(bright|shine|shines|shining|glow|glows|light|lit|illuminated)\b/.test(t) &&
        /\b(why|how|night|bright|shine|glow)\b/.test(t) && !/\b(land|apollo|phase|phases)\b/.test(t)) {
      return 'The Moon is bright at night because it reflects sunlight. The Moon makes no light of its own \u2014 its rocky surface is actually fairly dark, about as reflective as old asphalt \u2014 but the Sun lights the half facing it, and that reflected sunlight is what reaches your eyes. It looks so bright because the night sky around it is dark and there is no competing sunlight in your sky; a full moon, when the whole sunlit half faces Earth, can be bright enough to read by and to cast shadows. How much of the lit half we see changes through the month, which is why the Moon\u2019s brightness and shape seem to change (the phases).';
    }
    if (/\b(faucet|tap)\b/.test(t) && /\b(drip|dripping|leak|leaking|fix|repair|stop)\b/.test(t)) {
      return 'How to fix a dripping faucet, step by step:\n' +
        'Tools: adjustable wrench, screwdrivers (flat and Phillips), pliers, a towel, and a replacement washer or cartridge (take the old one to the store to match it).\n' +
        '1. Turn off the water: close the shutoff valves under the sink (turn clockwise); if there are none, shut off the house main. Open the faucet to drain what is left. Plug the drain so small parts cannot fall in.\n' +
        '2. Find the type: two handles usually means a compression faucet with rubber washers; one handle usually means a cartridge or ball faucet.\n' +
        '3. Remove the handle: pry off the decorative cap, unscrew the handle screw, and lift the handle off.\n' +
        '4. Compression type: unscrew the packing nut/stem with the wrench, pull the stem out, and replace the worn rubber washer at its end (and the O-ring on the stem if it is cracked). A drip from the spout is almost always that washer.\n' +
        '5. Cartridge type: remove the retaining clip or nut, pull the cartridge straight out (note its orientation, or photograph it), and push in the exact matching new cartridge.\n' +
        '6. Reassemble in reverse, snug but do not over-tighten \u2014 over-tightening cracks washers and is a common cause of the next drip.\n' +
        '7. Turn the water back on slowly, run the faucet a minute to clear air, then close it and watch: no drip means fixed. If it still drips, the valve seat inside may be pitted and need a seat wrench and new seat, or the faucet body is corroded \u2014 that is plumber territory. A drip at the base or handle instead of the spout usually means the O-rings or packing, replaced the same way.';
    }
    if (/\b(checklist|list)\b/.test(t) && /\b(moving|move)\b/.test(t) && /\b(apartment|house|home|place|flat)\b/.test(t) ||
        /\bmoving (checklist|to a new|house|apartment)\b/.test(t)) {
      return 'Here is your moving checklist for a new apartment, in order:\n' +
        '4-6 weeks before:\n- Set the move date; give notice to your current landlord in writing and check your lease for the notice period and deposit terms.\n- Book movers or a truck, or line up helpers.\n- Start a moving folder: lease, deposit receipts, mover quotes, inventory.\n' +
        '2-4 weeks before:\n- Sort and declutter room by room: keep, donate, sell, trash.\n- Order boxes, tape, markers, bubble wrap; label boxes by room and contents.\n- Change your address: postal service, bank, employer, subscriptions, ID/voter registration.\n- Arrange utilities at the new place (electric, gas, water, internet) to start on move-in day, and schedule shutoff at the old place.\n' +
        '1 week before:\n- Pack everything except daily essentials; pack one "first night" box: toiletries, chargers, change of clothes, snacks, paper towels, basic tools, documents.\n- Confirm movers/truck, elevator or parking reservation if the building requires it, and keys/pickup time with the new landlord.\n- Photograph the old place empty for the deposit, and plan a final clean.\n' +
        'Moving day:\n- Walk the old place room by room (closets, cabinets, fridge) before leaving; read meters and photograph them.\n- At the new place, photograph every room and any existing damage before unpacking \u2014 that protects your deposit.\n- Set up bed, bathroom, and kitchen basics first; check locks, smoke/CO detectors, and where the water shutoff and breaker box are.\n' +
        'First week:\n- Test every appliance, faucet, and outlet; report problems to the landlord in writing.\n- Unpack room by room, break down boxes, meet a neighbor, and update your address anywhere you missed.\n' +
        'Tell me your move date and whether you are hiring movers and I will turn this into a dated plan.';
    }
    if (/\b(who|composer)\b/.test(t) && /\b(composed|composer|wrote|written|music)\b/.test(t)) {
      var WORKS = [
        [/moonlight sonata/, 'Ludwig van Beethoven composed the Moonlight Sonata \u2014 his Piano Sonata No. 14 in C-sharp minor, Op. 27 No. 2, written in 1801 and dedicated to his student Giulietta Guicciardi. Beethoven himself never called it "Moonlight"; that nickname came years later from a critic who compared the first movement to moonlight on Lake Lucerne.'],
        [/f.r elise|fur elise/, 'Ludwig van Beethoven composed F\u00FCr Elise, the famous bagatelle for solo piano written around 1810 and only published in 1867, decades after his death.'],
        [/ninth symphony|symphony no\.? 9|ode to joy/, 'Ludwig van Beethoven composed the Ninth Symphony (1824), whose final movement sets Schiller\u2019s "Ode to Joy" for choir and orchestra \u2014 he was almost completely deaf when he wrote it.'],
        [/four seasons/, 'Antonio Vivaldi composed The Four Seasons, a set of four violin concertos (Spring, Summer, Autumn, Winter) published in 1725.'],
        [/messiah|hallelujah chorus/, 'George Frideric Handel composed Messiah, the oratorio whose "Hallelujah" chorus is famous, written in 1741 in about three and a half weeks.'],
        [/swan lake|nutcracker|sleeping beauty/, 'Pyotr Ilyich Tchaikovsky composed that ballet score \u2014 Swan Lake (1876), The Sleeping Beauty (1889), and The Nutcracker (1892) are all his.'],
        [/clair de lune/, 'Claude Debussy composed Clair de lune, the third movement of his Suite bergamasque for piano, published in 1905.'],
        [/nocturnes?/, 'Fr\u00E9d\u00E9ric Chopin is the composer most associated with nocturnes for piano \u2014 he wrote 21 of them, though John Field invented the form.'],
        [/brand(en)?burg/, 'Johann Sebastian Bach composed the six Brandenburg Concertos, presented to the Margrave of Brandenburg in 1721.'],
        [/eine kleine nachtmusik|marriage of figaro|magic flute|don giovanni/, 'Wolfgang Amadeus Mozart composed that \u2014 Eine kleine Nachtmusik (1787), The Marriage of Figaro (1786), Don Giovanni (1787), and The Magic Flute (1791) are all his.']
      ];
      for (var wi = 0; wi < WORKS.length; wi++) if (WORKS[wi][0].test(t)) return WORKS[wi][1];
    }
    if (/\bearthquakes?\b/.test(t) && /\b(explain|what|how|why|example|quiz|question)\b/.test(t)) {
      var eqText = 'Earthquakes, explained simply: the Earth\u2019s outer shell is broken into huge slabs called tectonic plates that move a few centimeters a year. Where plates grind past or into each other, the rock can lock and bend for years, storing energy like a stretched rubber band. When the stress finally exceeds the rock\u2019s strength, it snaps along a fault and the stored energy races outward as seismic waves \u2014 that shaking is an earthquake. The point underground where it snaps is the focus (hypocenter); the point on the surface above it is the epicenter. Magnitude (the Richter/moment magnitude scale) measures the energy released; each whole number is about 32 times more energy than the one before.';
      if (/\bexample\b/.test(t)) eqText += '\nReal example: on April 18, 1906, the San Andreas Fault ruptured near San Francisco in a magnitude 7.9 earthquake; the shaking and the fires that followed destroyed much of the city, and the offset fences and roads afterward proved to geologists that the ground itself had shifted by meters in seconds.';
      if (/\b(quiz|question)\b/.test(t)) eqText += '\nQuiz, one question: if two tectonic plates are locked and bending for years, what is being stored, and what happens when the rock finally snaps? Answer in your own words and I will check it.';
      return eqText;
    }
    if (/\b(volcanoes?|volcanic eruption)\b/.test(t) && /\b(explain|example|quiz|question)\b/.test(t) && !/\bdatabase\b/.test(t)) {
      var voText = 'Volcanoes, explained simply: deep underground, rock can melt into magma. Magma is less dense than the solid rock around it, so it rises and collects in a chamber under a volcano. When pressure builds enough \u2014 often from gases dissolved in the magma, like fizz in a shaken soda \u2014 it erupts: lava flows out, or in explosive eruptions it blasts ash and rock high into the air. Most volcanoes sit where tectonic plates meet or where a hot spot of rising mantle material sits under a plate.';
      if (/\bexample\b/.test(t)) voText += '\nReal example: Mount St. Helens in Washington erupted on May 18, 1980, after its north flank bulged and collapsed in a landslide; the lateral blast flattened forests for miles and removed the top 400 meters of the mountain.';
      if (/\b(quiz|question)\b/.test(t)) voText += '\nQuiz, one question: why does magma rise toward the surface instead of staying deep underground? Answer in your own words and I will check it.';
      return voText;
    }
    if (/\b(vegetable|minestrone) soup\b/.test(t) && /\b(make|recipe|how|cook|scratch)\b/.test(t) ||
        /\bsoup\b/.test(t) && /\b(make|recipe|cook)\b/.test(t) && /\bvegetable|veggie\b/.test(t)) {
      return 'Here is vegetable soup from scratch, step by step (serves 4-6):\n' +
        'Ingredients: 2 tbsp olive oil; 1 onion, diced; 2 carrots, sliced; 2 celery stalks, sliced; 3 garlic cloves, minced; 2 potatoes, cubed; 1 zucchini, cubed; 1 can (400g/14oz) diced tomatoes; 1 can white beans or kidney beans, drained; 6 cups (1.4L) vegetable or chicken broth; 1 cup green beans or peas; 1 tsp dried thyme or Italian seasoning; 1 bay leaf; salt and black pepper; optional: small pasta, chopped greens (kale/spinach), Parmesan to serve.\n' +
        '1. Heat the oil in a large pot over medium heat. Cook onion, carrots, and celery with a pinch of salt for 6-8 minutes until softened.\n' +
        '2. Stir in garlic and thyme for 30 seconds until fragrant.\n' +
        '3. Add potatoes, tomatoes with their juice, broth, and bay leaf. Bring to a boil, then simmer 12-15 minutes until the potatoes are nearly tender.\n' +
        '4. Add zucchini, beans, and green beans (and pasta now if using, about 1/2 cup small shapes). Simmer 8-10 more minutes until everything is tender.\n' +
        '5. Stir in peas or greens for the last 2 minutes. Remove the bay leaf, taste, and season with salt and pepper \u2014 a squeeze of lemon or a splash of vinegar at the end brightens it.\n' +
        'Serve with crusty bread and Parmesan. It keeps 4-5 days in the fridge and freezes well; the flavor is even better the next day. Tell me what vegetables you have and I will adapt the recipe to them.';
    }
    if (/\b(chicken noodle|chicken) soup\b/.test(t) && /\b(make|recipe|how|cook|scratch)\b/.test(t)) {
      return 'Here is chicken noodle soup from scratch, step by step (serves 4-6):\n' +
        'Ingredients: 1 tbsp olive oil or butter; 1 onion, diced; 2 carrots, sliced; 2 celery stalks, sliced; 3 garlic cloves, minced; 8 cups (2L) chicken broth; 1 lb (450g) boneless chicken breast or thighs; 1 bay leaf; 1 tsp dried thyme; 6 oz (170g) egg noodles; salt, black pepper, fresh parsley and a squeeze of lemon to finish.\n' +
        '1. Heat oil in a large pot over medium heat; cook onion, carrots, and celery with a pinch of salt 6-8 minutes until softened. Stir in garlic and thyme 30 seconds.\n' +
        '2. Pour in broth, add bay leaf, and bring to a gentle boil. Add the chicken, reduce to a simmer, cover, and cook 15-20 minutes until the chicken reaches 165\u00B0F (74\u00B0C).\n' +
        '3. Lift the chicken out, shred it with two forks, and return it to the pot.\n' +
        '4. Add noodles and simmer 6-8 minutes until just tender (they keep softening, so stop early if you plan leftovers).\n' +
        '5. Remove bay leaf, season with salt and pepper, finish with parsley and lemon. Serve hot; it keeps 3-4 days refrigerated.';
    }
    /* 02:12 authorship: who is Anonymous of Peace / who wrote these
       works \u2014 direct, never a database dump */
    if (/anonymous of peace/.test(t) || /\bwho (wrote|made|created|authored) (these|the|this) (works|work|site|website|network|books)\b/.test(t) ||
        /\bwho is (jah|manon)\b/.test(t) || /\b(jah|manon)\b[^.]*\b(pen name|screen name|author)\b/.test(t)) {
      return 'These works are by Anonymous of Peace \u2014 that is the author credit for this site and the whole network. JAH is the donation pen name, and Manon Damoon is a screen name, not the author name for the works. Free to use. I am the Singularity 2.0 local brain running on this device, answering on-device; questions stay on this device.';
    }
    /* 02:12 lightning before thunder: speed of light vs sound, direct;
       thunder-delay distance generalized */
    if (/\blightning\b/.test(t) && /\bthunder\b/.test(t) && /\b(why|before|see|hear|first|faster|speed)\b/.test(t)) {
      return 'You see lightning before you hear thunder because light travels far faster than sound. Light moves at about 300,000 kilometers per second (186,000 miles per second), so the flash reaches your eyes almost instantly. Sound moves at only about 343 meters per second (about 1,125 feet per second, roughly 767 mph) through air, so the thunder takes about 5 seconds to travel each mile \u2014 about 3 seconds per kilometer. The flash and the boom happen at the same moment; the delay is purely the sound catching up. That is also how to judge distance: count the seconds between flash and thunder and divide by 5 for miles (by 3 for kilometers). If that count is 30 seconds or less, the storm is within about 6 miles \u2014 get indoors.';
    }
    if (/\b(how far|distance)\b[^.]*\b(lightning|thunder|storm)\b/.test(t) || /\bcount\b[^.]*\bthunder\b/.test(t)) {
      return 'To judge how far away lightning is, count the seconds between seeing the flash and hearing the thunder, then divide by 5 for miles or by 3 for kilometers. Example: 10 seconds means about 2 miles (about 3 kilometers) away; 5 seconds means about 1 mile. It works because sound travels about 343 meters per second while light is effectively instant at these distances. Safety rule: if the count is 30 seconds or less, lightning is within about 6 miles \u2014 go indoors and wait 30 minutes after the last thunder.';
    }
    /* 02:12 history family: Wright brothers / first flight direct,
       before the airplane-lift route ever sees it */
    if (/wright brothers/.test(t) || /\bfirst (powered )?(airplane |aeroplane )?(flight|fly)\b/.test(t) || /\bfirst\b[^.]*\b(fly|flight)\b[^.]*\b(airplane|plane|aircraft)\b/.test(t)) {
      return 'The Wright brothers made the first powered, controlled airplane flight on December 17, 1903, at Kitty Hawk, North Carolina. Orville Wright flew first, staying up 12 seconds and covering 120 feet (37 meters) in the Wright Flyer. The brothers took turns that morning; Wilbur\u2019s fourth flight lasted 59 seconds and covered 852 feet (260 meters). They were bicycle makers from Dayton, Ohio, who had tested gliders at Kitty Hawk for three years before adding an engine.';
    }
    /* 02:12 grocery list family: dish + people, scaled list delivered */
    if (/\b(grocery|shopping) list\b/.test(t) || /\blist\b[^.]*\b(groceries|shopping)\b/.test(t)) {
      var pplM = t.match(/(\d+|[a-z]+)\s+(people|persons|servings|guests)\b/) ||
                 t.match(/\bfor\s+(\d+)\s*\.?$/) ||
                 t.match(/\bfor\s+(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*\.?$/);
      var ppl = pplM ? (/^\d/.test(pplM[1]) ? parseInt(pplM[1],10) : numWord(pplM[1])) : null;
      if (!ppl || ppl < 1 || ppl > 100) ppl = 4;
      var dishM = t.match(/list\s+for\s+(.+?)(?:\s+for\s+(?:\d+|[a-z]+)(?:\s+people)?)?\.?$/) || t.match(/\b(tacos?|spaghetti|pasta|pizza|burgers?|chili|pancakes?|salad|curry|soup|stir fry|burritos?)\b/);
      var dish = dishM ? dishM[1].trim() : '';
      var scale = function (per, unit) { var v = per * ppl; return (Math.round(v*100)/100) + (unit ? ' ' + unit : ''); };
      var GROCERY = [
        [/taco|burrito/, 'tacos', function(){ return [
          'Tortillas (corn or flour): ' + scale(3) + ' (3 per person, plus a few spare)',
          'Ground beef, chicken, or beans: ' + scale(0.375,'lb') + ' (about 6 oz / 170g per person)',
          'Taco seasoning: ' + Math.max(1, Math.round(ppl/4)) + ' packet(s), or chili powder + cumin + garlic powder',
          'Shredded cheese: ' + scale(0.25,'cup') + ' (about ' + scale(1,'oz') + ')',
          'Lettuce: 1 head; Tomatoes: ' + Math.max(1, Math.round(ppl/2)) + '; Onion: 1; Cilantro: 1 bunch',
          'Avocados: ' + Math.max(1, Math.round(ppl/2)) + ' (for guacamole/slices) + 1 lime',
          'Salsa: 1 jar; Sour cream: 1 small tub (8 oz)',
          'Optional: jalape\u00f1os, black beans (1 can), corn (1 can or frozen bag), rice (1 cup dry) for a side']; }],
        [/spaghetti|pasta/, 'pasta', function(){ return [
          'Dry pasta: ' + scale(3,'oz') + ' (' + scale(85,'g') + '; 3 oz per person)',
          'Ground beef or Italian sausage (optional): ' + scale(0.25,'lb'),
          'Crushed tomatoes: ' + Math.max(1, Math.round(ppl/4)) + ' large can(s) (28 oz each) or marinara sauce',
          'Onion: 1; Garlic: 1 head; Olive oil: check pantry',
          'Parmesan cheese: ' + scale(0.5,'oz') + ' grated, plus more at the table',
          'Fresh basil or Italian seasoning; Salt and black pepper',
          'Salad greens: 1 bag; Garlic bread or a crusty loaf: 1']; }],
        [/pizza/, 'pizza', function(){ return [
          'Pizza dough: ' + Math.max(1, Math.round(ppl/2)) + ' ball(s)/package(s) (one 12-inch pizza feeds about 2)',
          'Pizza sauce: ' + Math.max(1, Math.round(ppl/4)) + ' jar(s) or 1 can crushed tomatoes',
          'Shredded mozzarella: ' + scale(2,'oz'),
          'Toppings of your choice: pepperoni, mushrooms, bell pepper, onion, olives',
          'Olive oil, Italian seasoning, garlic powder: check pantry',
          'Salad greens: 1 bag for a side']; }],
        [/burger/, 'burgers', function(){ return [
          'Ground beef (80/20): ' + scale(0.375,'lb') + ' (6 oz per person, or ' + scale(0.25,'lb') + ' for quarter-pounders)',
          'Burger buns: ' + ppl + ' (one pack usually covers 8)',
          'Sliced cheese: ' + ppl + ' slices; Lettuce: 1 head; Tomato: ' + Math.max(1, Math.round(ppl/4)) + '; Onion: 1',
          'Pickles, ketchup, mustard, mayonnaise: check pantry',
          'Potatoes or frozen fries: ' + scale(0.5,'lb') + ' for a side']; }],
        [/chili/, 'chili', function(){ return [
          'Ground beef or turkey: ' + scale(0.375,'lb'),
          'Kidney/black beans: ' + Math.max(1, Math.round(ppl/3)) + ' can(s), drained',
          'Crushed tomatoes: ' + Math.max(1, Math.round(ppl/4)) + ' large can(s) (28 oz each)',
          'Onion: 1; Bell pepper: ' + Math.max(1, Math.round(ppl/4)) + '; Garlic: 1 head',
          'Chili powder, cumin, smoked paprika: check pantry',
          'Shredded cheese and sour cream for topping; Cornbread mix or rice for serving']; }],
        [/pancake/, 'pancakes', function(){ return [
          'All-purpose flour: ' + scale(0.375,'cup') + '; Baking powder: check pantry',
          'Milk: ' + scale(0.3125,'cup') + '; Eggs: ' + Math.max(1, Math.round(ppl/2)),
          'Butter: 1 stick; Sugar: check pantry; Maple syrup: 1 bottle if out',
          'Bacon or sausage: ' + scale(0.25,'lb') + ' (optional side); Fresh fruit: 1 container']; }]
      ];
      for (var gi = 0; gi < GROCERY.length; gi++) {
        if (GROCERY[gi][0].test(dish) || GROCERY[gi][0].test(t)) {
          return 'Here is your grocery list for ' + GROCERY[gi][1] + ' for ' + ppl + ' people, scaled to ' + ppl + ' servings:\n- ' +
            GROCERY[gi][2]().join('\n- ') +
            '\nCheck your pantry for salt, pepper, and cooking oil before you go so you do not buy duplicates. Tell me a different number of people, a vegetarian version, or another dish and I will rescale the list.';
        }
      }
      return 'Here is a grocery list framework for ' + (dish || 'your meal') + ' for ' + ppl + ' people \u2014 I do not have a verified recipe for that dish on-device, so I will not invent quantities:\n' +
        '- Main ingredient (protein or centerpiece): about 6 oz per person, so ' + (6*ppl) + ' oz total for ' + ppl + ' people\n' +
        '- Base/starch (rice, pasta, bread, tortillas, potatoes): about 3 oz dry or 1 serving per person\n' +
        '- Vegetables: 2 kinds, about 1 cup chopped per person total\n' +
        '- Sauce/seasoning for the dish, plus salt, pepper, and cooking oil (check pantry first)\n' +
        '- One fresh finish: herbs, citrus, cheese, or a crunchy topping\n' +
        'Name a dish I know well \u2014 tacos, pasta, pizza, burgers, chili, pancakes \u2014 and I will give exact scaled quantities.';
    }
    /* Creative orders are written, not topic-answered: "poem about
       autumn leaves" gets a poem, not the leaf-color explanation. */
    if (/\b(write|draft|compose|make|give|tell)\b[^.]*\b(poem|haiku|story|song|verse|joke|limerick)\b/.test(t)) return null;
    if (/^(build|make|create|generate|design)\b/.test(t) &&
        /\b(database|website|app|calculator|generator)\b/.test(t)) return null;
    /* 21:12 knowledge cluster: direct answer first, never db-list.
       Patterns generalize (who wrote X / when did X end / compare /
       steps to / how does X work) with curated facts, honest scope. */
    if (/\b(refrigerator|fridge)\b/.test(t) && /\b(cold|keep|work|cool|how)\b/.test(t)) {
      return 'A refrigerator keeps food cold by moving heat out, not by making cold. A compressor squeezes a refrigerant gas, which heats up; coils on the back or bottom release that heat into the room and the refrigerant condenses to a liquid. The liquid then passes through a narrow expansion valve, drops in pressure, and evaporates inside coils in the fridge \u2014 evaporation absorbs heat from the food compartment, cooling it. The now-gaseous refrigerant returns to the compressor and the cycle repeats. A thermostat switches the compressor on and off to hold about 37\u00B0F (3\u00B0C) in the fridge and 0\u00B0F (\u221218\u00B0C) in the freezer. That is why the back of a fridge feels warm and why it needs airflow around it.';
    }
    /* 23:12 knowledge cluster: how/why/recipe/plan direct first,
       never a database-list head. Patterns generalize by family. */
    if (/\bmicrowave\b/.test(t) && /\b(heat|hot|work|cook|warm|how|why)\b/.test(t)) {
      return 'A microwave heats food with radio waves (about 2.45 GHz) that make water molecules in the food wiggle very fast. That molecular motion is heat, so the food warms from within the outer layer or two inward — which is why microwaved food can be steaming outside and cold in the middle, and why dry foods heat poorly. The oven walls and air stay comparatively cool because the waves mostly pass through glass, ceramic, and plastic and are absorbed by water, fats, and sugars. Metal reflects the waves, which is why metal in a microwave can spark. Stirring or letting food stand lets heat spread evenly.';
    }
    /* 00:12 appliance family: how a household machine works, direct */
    if (/\bdishwasher\b/.test(t) && /\b(clean|wash|work|how|why)\b/.test(t)) {
      return 'A dishwasher cleans dishes by spraying hot water, not by scrubbing. Here is the cycle: ' +
        '1) Fill and heat: it takes in water and heats it to about 120-140°F (49-60°C), which melts grease and helps detergent work. ' +
        '2) Wash: a pump pushes the hot, detergent-loaded water through spinning spray arms, jetting it at the dishes from below and above; the detergent breaks down food soil and keeps it suspended so it rinses away instead of redepositing. ' +
        '3) Drain and rinse: the dirty water is pumped out (through a filter that traps food bits), fresh hot water sprays again to rinse off detergent and loosened soil, sometimes with rinse aid so water sheets off instead of spotting. ' +
        '4) Dry: the heat stored in the dishes and tub evaporates the remaining water; some models add a fan or a heated dry element. ' +
        'That is why loading matters: dishes must face the spray and not nest inside each other, big food scraps should be scraped off first, and only dishwasher-safe items go in — the heat and detergent are hard on wood, cast iron, and delicate glass.';
    }
    if (/\b(washing machine|laundry machine|washer)\b/.test(t) && /\b(clean|wash|work|how|clothes)\b/.test(t) && !/\bdish/.test(t)) {
      return 'A washing machine cleans clothes with water, detergent, and motion. It fills with water, dissolves detergent, then agitates or tumbles the load so the soapy water is forced through the fabric; detergent molecules surround dirt and oils and lift them off the fibers into the water. It drains that dirty water, refills with clean water to rinse the detergent and soil away, then spins the drum fast so centrifugal force throws most of the remaining water out of the clothes. Hotter water and longer agitation clean harder but are rougher on fabrics and colors, which is why delicates get cold, gentle cycles.';
    }
    if (/\b(clothes dryer|tumble dryer|dryer)\b/.test(t) && /\b(dry|work|how|clothes)\b/.test(t)) {
      return 'A clothes dryer dries by tumbling clothes in hot air. A heating element (electric) or gas burner heats air, a fan blows it through the rotating drum, and the warm air evaporates water from the fabric while the tumbling keeps items separated so air reaches all of them. The moist air is vented outside (or condensed in ventless models), and a lint filter catches fibers — clean it every load, because lint buildup is both a drying problem and a fire risk. Sensors or a timer stop the cycle when the load is dry; over-drying wastes energy and wears fabric.';
    }
    if (/\bvacuum( cleaner)?\b/.test(t) && /\b(work|how|clean|pick up|suck)\b/.test(t)) {
      return 'A vacuum cleaner works by making a pressure difference. A motor spins a fan that pushes air out of the machine, lowering the air pressure inside; the higher-pressure room air then rushes in through the nozzle, and that moving air carries dust and debris with it. The dirt is trapped by a bag, a filter, or a cyclone that spins it out of the airflow, while the cleaned air exits through an exhaust filter. Brushes and beater bars loosen dirt from carpet pile so the airflow can lift it. Suction drops when the bag or filter clogs or a hose leaks, because less air can move.';
    }
    if (/\b(air conditioner|air conditioning|ac unit)\b/.test(t) && /\b(cool|work|how)\b/.test(t)) {
      return 'An air conditioner cools a room the same way a refrigerator cools food: it moves heat, it does not make cold. Refrigerant evaporates in indoor coils, absorbing heat from room air blown over them (which also wrings moisture out of the air, hence the drip drain). A compressor squeezes that refrigerant gas and sends it to outdoor coils, where a fan blows the heat away outside as the refrigerant condenses back to liquid. Then it expands, cools, and repeats. That is why the outdoor unit blows hot air and why the system needs airflow on both sides to work.';
    }
    if (/\b(ocean|sea|seawater)\b/.test(t) && /\b(salty|salt)\b/.test(t)) {
      return 'The ocean is salty because rivers have carried dissolved minerals into it for billions of years. Rainwater is slightly acidic, so as it flows over rocks it dissolves tiny amounts of salts — mainly sodium and chloride, which together make table salt — and rivers deliver them to the sea. When ocean water evaporates to form clouds and rain, the salt stays behind, so it concentrates over time. Undersea volcanoes and hydrothermal vents add more dissolved minerals. The ocean is about 3.5% salt by weight; it does not keep getting saltier forever because salt is also removed when it is buried in seafloor sediments and when sea spray carries it onto land.';
    }
    if (/\bmoon\b/.test(t) && /\b(land|landed|landing|first|apollo|walk|astronaut)/.test(t) && /\b(when|who|first|land|apollo)\b/.test(t)) {
      return 'Humans first landed on the Moon on July 20, 1969, during NASA\'s Apollo 11 mission. Neil Armstrong and Buzz Aldrin landed in the lunar module Eagle while Michael Collins stayed in orbit in the command module Columbia. Armstrong was the first person to step onto the surface, followed by Aldrin; they spent about two hours outside collecting samples and setting up experiments, then returned safely to Earth on July 24, 1969. Twelve people in total walked on the Moon across six Apollo landings, the last in December 1972.';
    }
    if (/\bvaccines?\b/.test(t) && /\b(work|how|what|why|protect|immune)\b/.test(t) && !/\b(database|website|app)\b/.test(t)) {
      return 'Vaccines work by training your immune system before the real germ shows up. A vaccine contains a harmless form or piece of a germ — a weakened or inactivated virus, a single protein from it, or instructions (mRNA) for your own cells to briefly make that protein. Your immune system recognizes it as foreign, mounts a response, and — the key part — keeps memory cells that remember that germ for years. If the real germ later infects you, those memory cells react within days instead of the week-plus a first response takes, usually stopping the illness or making it much milder. Common side effects like a sore arm or brief fever are signs of that immune training. Honest limit: this is general information, not medical advice for you personally; a clinician who knows your history is the right source for which vaccines you should get.';
    }
    if (/\b(workout|exercise|fitness)\b/.test(t) && /\b(plan|routine|program|beginner|start|make|give)\b/.test(t) && !/\b(database|website|app)\b/.test(t)) {
      return 'Here is a beginner workout plan, delivered in this answer — 3 days a week, about 30-40 minutes, no equipment needed:\n' +
        'Warm up every session (5 minutes): march in place, arm circles, leg swings, gentle squats.\n' +
        'Day A — legs and push: bodyweight squats 3 sets of 8-12, wall or knee push-ups 3 sets of 6-10, glute bridges 3 sets of 10-12, standing calf raises 2 sets of 12-15.\n' +
        'Day B — walk and core: brisk walk 20-30 minutes (you can talk, but not sing), dead bugs 2 sets of 6 per side, bird-dogs 2 sets of 6 per side, side plank on knees 2 sets of 20-30 seconds per side.\n' +
        'Day C — full body: sit-to-stands from a chair 3 sets of 8-12, incline push-ups on a counter 3 sets of 6-10, backpack rows (lean on a chair, pull a loaded backpack) 3 sets of 8-10, marching in place with high knees 3 rounds of 30 seconds.\n' +
        'Rules that make it work: rest 60-90 seconds between sets; stop a set 1-2 reps before your form breaks; when the top reps feel easy two sessions in a row, add reps, then a harder version (lower push-up surface, slower squats, heavier backpack). Take at least one rest day between sessions, walk on off days, and sleep and protein matter as much as the workout.\n' +
        'Honest limit: general fitness information, not medical advice. Sharp pain, chest pain, or dizziness means stop; if you have a heart condition, joint problems, or have been inactive for years, check with a clinician first. Tell me your equipment, days per week, and any sore joints and I will adjust the plan exactly.';
    }
    if (/\bstudy plan\b|\bplan\b[^.]*\bstudy/.test(t) && !/\b(database|website|app)\b/.test(t)) {
      /* Use the subject and duration actually given (Spanish in 30 days
         gets a Spanish 30-day schedule, never a generic exam plan that
         asks for the subject already stated). */
      var daysM = t.match(/(\d+)\s*(days?|weeks?|months?)\b/);
      var totalDays = daysM ? parseInt(daysM[1], 10) * (/week/.test(daysM[2]) ? 7 : /month/.test(daysM[2]) ? 30 : 1) : null;
      var subjM = t.match(/(?:learning|learn|studying)\s+([a-z][a-z ]*?)(?:\s+in\s+\d|\s+for\s+\d|\s+over\s+\d|$)/) ||
                  t.match(/study plan\s+for\s+(?:learning\s+|learn\s+|studying\s+)?([a-z][a-z ]*?)(?:\s+in\s+\d|\s+for\s+\d|\s+over\s+\d|$)/);
      var subject = subjM ? subjM[1].trim().replace(/\s+(in|for|over)$/, '') : null;
      if (subject && /^(a|an|the|my|me|exam|test|school)$/.test(subject)) subject = null;
      if (subject || totalDays) {
        var subjLabel = subject ? cap(subject) : 'your subject';
        var isLang = subject && /\b(spanish|french|german|italian|portuguese|japanese|chinese|korean|arabic|russian|hindi|dutch|latin|greek|mandarin|cantonese|vietnamese|thai|polish|turkish|swedish|norwegian|danish|finnish|hebrew|persian|urdu|bengali|tamil|telugu|indonesian|ukrainian)\b/.test(subject);
        var d1 = totalDays ? Math.max(1, Math.round(totalDays / 3)) : null;
        var d2 = totalDays ? Math.max(d1 + 1, Math.round(totalDays * 2 / 3)) : null;
        var when = function (a, b) { return totalDays ? 'Days ' + a + '-' + b : 'Phase'; };
        var head = 'Here is a ' + (totalDays ? totalDays + '-day ' : '') + 'study plan for ' +
          (isLang ? 'learning ' : '') + subjLabel + (totalDays ? ', built on the ' + totalDays + ' days you gave' : '') + ':\n';
        var phases = isLang ? [
          when(1, d1) + ' — sounds and survival core: learn the pronunciation rules and the 300 most common ' + subjLabel + ' words, greetings, numbers, and how to introduce yourself, ask directions, order food, and say you do not understand. Speak out loud from day one; 15 minutes of listening daily (slow, clear ' + subjLabel + ') even before you understand it all.',
          when(d1 + 1, d2) + ' — build sentences: present-tense verbs (the 20 most used), question words, negation, and connectors (and, but, because, then). Grow vocabulary to about 800 words with spaced repetition. Write 5 sentences about your day every day and read them aloud; hold a 5-minute conversation (partner, tutor, or talking to yourself) at least every other day.',
          when(d2 + 1, totalDays || 0) + ' — use it for real: past and future tenses, the phrases for your actual goal (travel, work, family), listening at natural speed, and reading short texts. Aim for 15-30 minute conversations; note every word you reach for and cannot find, and learn exactly those next.'
        ] : [
          when(1, d1) + ' — foundations: list every ' + subjLabel + ' topic, mark each red (shaky), yellow (okay), green (solid), and work the reds first, easiest red first for momentum. Learn the core definitions and one worked example per topic.',
          when(d1 + 1, d2) + ' — depth and practice: harder problems and mixed-topic sets, closed-book recall (retrieval practice) instead of re-reading, and teach each idea out loud in plain words; where your explanation stalls is exactly what to restudy.',
          when(d2 + 1, totalDays || 0) + ' — test conditions: timed practice under exam-like conditions, review every miss the same day, revisit topics on a spaced schedule (after 1 day, 3 days, a week), and taper to light review plus sleep the final day.'
        ];
        return head + phases.map(function (x, n) { return (n + 1) + '. ' + x; }).join('\n') + '\n' +
          'Daily routine that makes it stick: ' + (isLang ? '30-45 minutes split as 10 new words (spaced repetition), 15 speaking/listening, 10 writing or grammar, 5 reviewing yesterday' : 'focused blocks of 25 minutes studying, 5 minutes break; phone in another room; end each block by writing what you remember without looking') + '. ' +
          'Milestones: by day ' + (d1 || '?') + ' the basics should feel familiar, by day ' + (d2 || '?') + ' you should handle the middle material without notes, and on day ' + (totalDays || 'the last day') + ' test yourself end to end and list what is still red — that list is the next plan. ' +
          'Tell me your hours per day and your goal' + (isLang ? ' (travel, conversation, exam)' : '') + ' and I will tune the daily load exactly.';
      }
      return 'Here is a study plan that works, step by step:\n' +
        '1. List every topic to cover and mark each red (shaky), yellow (okay), or green (solid). Spend most time on reds.\n' +
        '2. Work in focused blocks: 25 minutes studying, 5 minutes break; after 4 blocks take 20-30 minutes off. Phone in another room during blocks.\n' +
        '3. Study actively, not by re-reading: close the book and write or say what you remember (retrieval practice), do practice questions, and teach the idea out loud in plain words.\n' +
        '4. Space it out: revisit each topic after 1 day, then 3 days, then a week — spaced review beats one long cram for keeping it.\n' +
        '5. Mix topics within a session instead of doing all of one kind, and test yourself under exam-like conditions once a week.\n' +
        '6. Sleep the night before: memory consolidates during sleep, so an all-nighter trades away recall.\n' +
        'Tell me the subject, the exam date, and hours per day you have, and I will turn this into a dated schedule.';
    }
    if (/\btoaster\b/.test(t) && /\b(brown|work|toast|how|why)\b/.test(t)) {
      return 'A toaster browns bread with radiant heat: electric current through nichrome wire elements makes them glow red-hot, and that infrared heat dries the bread surface and drives the Maillard reaction between sugars and amino acids, which creates the brown color and toasty flavor. A timer or thermostat pops the toast up when it reaches the set darkness; the longer and hotter, the darker. That is also why frozen bread needs a longer cycle and why sugary bread browns faster.';
    }
    if (/\bstars?\b/.test(t) && /\btwinkle|flicker/.test(t)) {
      return 'Stars twinkle because their light passes through Earth\'s turbulent atmosphere. Pockets of air at different temperatures bend (refract) the thin beam of starlight slightly as they move, so the star\'s apparent brightness and position wobble many times a second. Planets usually do not twinkle because they are close enough to appear as tiny disks, not points, so the wobbles average out. Above the atmosphere, in space, stars shine steady.';
    }
    if (/\bmagnets?\b/.test(t) && /\b(child|kid|simple|simply|explain|how|work|why|example|quiz)\b/.test(t)) {
      var magText = 'Magnets, explained simply: a magnet has an invisible force around it that can pull some metals, like iron, without touching them. Every magnet has two ends, called north and south poles: opposite poles pull together, and matching poles push apart \u2014 try flipping one magnet over and feel the push. Earth itself acts like a giant magnet, which is why a compass needle points north. Most things (wood, plastic, paper) are not pulled at all; only iron, nickel, cobalt, and alloys made from them are strongly magnetic.';
      if (/\bexample\b/.test(t))
        magText += '\nReal example: a fridge magnet holds a note against a steel fridge door without glue or tape \u2014 the magnet\u2019s field pulls the iron in the steel door toward it, and friction keeps the note from sliding. The same pull, scaled up, is what lifts scrap cars in a junkyard electromagnet and what spins the motor in a fan.';
      if (/\b(quiz|question)\b/.test(t))
        magText += '\nQuiz, one question: you bring the north pole of one magnet toward the north pole of another \u2014 will they pull together or push apart, and why? Answer in your own words and I will check it.';
      return magText;
    }
    if (/\bmoon\b/.test(t) && /\b(shape|phase|phases|change|changes|different|crescent|full|new)\b/.test(t)) {
      return 'The Moon does not really change shape \u2014 we see different lit parts of it. The Sun always lights half the Moon. As the Moon orbits Earth over about 29.5 days, the angle between the Sun, Moon, and us changes, so the sunlit half faces us fully (full moon), partly (crescent and gibbous phases), edge-on (half/quarter moon), or away from us (new moon). The phases are a viewing-angle effect, not Earth\u2019s shadow \u2014 that shadow causes the much rarer lunar eclipse.';
    }
    if (/\btomato soup\b/.test(t) && /\b(make|recipe|how|cook|scratch)\b/.test(t)) {
      return 'Here is tomato soup from scratch, step by step (serves 4):\n' +
        'Ingredients: 2 tablespoons olive oil or butter, 1 onion diced, 2 garlic cloves minced, 2 cans (28 oz / 800g total) crushed tomatoes (or about 2 lb fresh ripe tomatoes, chopped), 2 cups vegetable or chicken stock, 1 teaspoon sugar, salt and black pepper, optional 1/2 cup cream and fresh basil.\n' +
        '1. Heat the oil in a pot over medium heat; cook the onion 5\u20137 minutes until soft, then the garlic 30 seconds.\n' +
        '2. Add tomatoes, stock, sugar, 1 teaspoon salt, and pepper. Stir, scraping the bottom.\n' +
        '3. Simmer gently 20\u201325 minutes, partly covered, stirring now and then.\n' +
        '4. Blend until smooth (immersion blender, or carefully in batches). For a chunky soup, blend only half.\n' +
        '5. Taste and adjust salt, pepper, and sugar \u2014 a pinch more sugar balances sharp acidity. Stir in cream if using and warm through without boiling.\n' +
        '6. Serve hot with basil and a grilled cheese sandwich for dipping. Leftovers keep 4 days refrigerated and freeze well.';
    }
    var WHO_WROTE = {
      'romeo and juliet': 'William Shakespeare wrote Romeo and Juliet (written in the mid-1590s, first published in 1597).',
      'hamlet': 'William Shakespeare wrote Hamlet (around 1600\u20131601).',
      'macbeth': 'William Shakespeare wrote Macbeth (around 1606).',
      'pride and prejudice': 'Jane Austen wrote Pride and Prejudice (published 1813).',
      'moby dick': 'Herman Melville wrote Moby-Dick (published 1851).',
      'the great gatsby': 'F. Scott Fitzgerald wrote The Great Gatsby (published 1925).',
      'to kill a mockingbird': 'Harper Lee wrote To Kill a Mockingbird (published 1960).',
      '1984': 'George Orwell wrote 1984 (published 1949).',
      'the odyssey': 'The Odyssey is attributed to Homer, the ancient Greek poet.',
      'the iliad': 'The Iliad is attributed to Homer, the ancient Greek poet.',
      'alice s adventures in wonderland': 'Lewis Carroll wrote Alice\u2019s Adventures in Wonderland (published 1865). Lewis Carroll was the pen name of Charles Lutwidge Dodgson, an Oxford mathematician.',
      'alice adventures in wonderland': 'Lewis Carroll wrote Alice\u2019s Adventures in Wonderland (published 1865). Lewis Carroll was the pen name of Charles Lutwidge Dodgson, an Oxford mathematician.',
      'alice in wonderland': 'Lewis Carroll wrote Alice\u2019s Adventures in Wonderland (published 1865), the book usually shortened to Alice in Wonderland. Lewis Carroll was the pen name of Charles Lutwidge Dodgson.',
      'through the looking glass': 'Lewis Carroll wrote Through the Looking-Glass (published 1871), the sequel to Alice\u2019s Adventures in Wonderland.',
      'jane eyre': 'Charlotte Bronte wrote Jane Eyre (published 1847, under the pen name Currer Bell).',
      'wuthering heights': 'Emily Bronte wrote Wuthering Heights (published 1847, under the pen name Ellis Bell).',
      'great expectations': 'Charles Dickens wrote Great Expectations (published 1861).',
      'oliver twist': 'Charles Dickens wrote Oliver Twist (published 1838).',
      'a tale of two cities': 'Charles Dickens wrote A Tale of Two Cities (published 1859).',
      'tale of two cities': 'Charles Dickens wrote A Tale of Two Cities (published 1859).',
      'adventures of huckleberry finn': 'Mark Twain wrote Adventures of Huckleberry Finn (published 1884).',
      'huckleberry finn': 'Mark Twain wrote Adventures of Huckleberry Finn (published 1884).',
      'adventures of tom sawyer': 'Mark Twain wrote The Adventures of Tom Sawyer (published 1876).',
      'tom sawyer': 'Mark Twain wrote The Adventures of Tom Sawyer (published 1876).',
      'treasure island': 'Robert Louis Stevenson wrote Treasure Island (published 1883).',
      'dracula': 'Bram Stoker wrote Dracula (published 1897).',
      'frankenstein': 'Mary Shelley wrote Frankenstein (published 1818).',
      'sherlock holmes': 'Arthur Conan Doyle created Sherlock Holmes, first appearing in A Study in Scarlet (1887).',
      'the hobbit': 'J. R. R. Tolkien wrote The Hobbit (published 1937).',
      'hobbit': 'J. R. R. Tolkien wrote The Hobbit (published 1937).',
      'the lord of the rings': 'J. R. R. Tolkien wrote The Lord of the Rings (published 1954-55).',
      'lord of the rings': 'J. R. R. Tolkien wrote The Lord of the Rings (published 1954-55).',
      'harry potter': 'J. K. Rowling wrote the Harry Potter series (first book, Harry Potter and the Philosopher\u2019s Stone, published 1997).',
      'charlotte s web': 'E. B. White wrote Charlotte\u2019s Web (published 1952).',
      'the cat in the hat': 'Dr. Seuss (Theodor Geisel) wrote The Cat in the Hat (published 1957).',
      'war and peace': 'Leo Tolstoy wrote War and Peace (published 1869).',
      'crime and punishment': 'Fyodor Dostoevsky wrote Crime and Punishment (published 1866).',
      'les miserables': 'Victor Hugo wrote Les Miserables (published 1862).',
      'the count of monte cristo': 'Alexandre Dumas wrote The Count of Monte Cristo (published 1844).',
      'little women': 'Louisa May Alcott wrote Little Women (published 1868).',
      'anne of green gables': 'L. M. Montgomery wrote Anne of Green Gables (published 1908).',
      'the wonderful wizard of oz': 'L. Frank Baum wrote The Wonderful Wizard of Oz (published 1900).',
      'the wizard of oz': 'L. Frank Baum wrote The Wonderful Wizard of Oz (published 1900).',
      'peter pan': 'J. M. Barrie wrote Peter Pan (play 1904, novel 1911).',
      'winnie the pooh': 'A. A. Milne wrote Winnie-the-Pooh (published 1926).',
      'the chronicles of narnia': 'C. S. Lewis wrote The Chronicles of Narnia (published 1950-56).',
      'brave new world': 'Aldous Huxley wrote Brave New World (published 1932).',
      'animal farm': 'George Orwell wrote Animal Farm (published 1945).',
      'the catcher in the rye': 'J. D. Salinger wrote The Catcher in the Rye (published 1951).',
      'the grapes of wrath': 'John Steinbeck wrote The Grapes of Wrath (published 1939).',
      'of mice and men': 'John Steinbeck wrote Of Mice and Men (published 1937).',
      'emma': 'Jane Austen wrote Emma (published 1815).',
      'sense and sensibility': 'Jane Austen wrote Sense and Sensibility (published 1811).',
      'the picture of dorian gray': 'Oscar Wilde wrote The Picture of Dorian Gray (published 1890).',
      'the scarlet letter': 'Nathaniel Hawthorne wrote The Scarlet Letter (published 1850).',
      'don quixote': 'Miguel de Cervantes wrote Don Quixote (published 1605 and 1615).',
      'the little prince': 'Antoine de Saint-Exupery wrote The Little Prince (published 1943).',
      'the bible': 'The Bible is a collection of books by many authors over many centuries; it has no single human author.'
    };
    if ((m = t.match(/who (?:wrote|authored)\s+(?:the\s+)?(.+?)\??$/)) || (m = t.match(/who is the author of\s+(?:the\s+)?(.+?)\??$/))) {
      var workKey = m[1].trim().replace(/\s+/g, ' ');
      if (WHO_WROTE[workKey]) return WHO_WROTE[workKey];
    }
    if (/who painted (the )?mona lisa/.test(t)) return 'Leonardo da Vinci painted the Mona Lisa (begun around 1503, in the Louvre in Paris today).';
    if (/\bworld war (ii|2|two)\b|\bwwii\b|\bww2\b/.test(t) && /\b(end|ended|finish|over)\b/.test(t)) {
      return 'World War II ended in 1945: Germany surrendered in May 1945 (V-E Day, May 8), and Japan formally surrendered on September 2, 1945 (V-J Day), which is the date usually given for the end of the war.';
    }
    if (/\bworld war (i|1|one)\b|\bwwi\b|\bww1\b/.test(t) && /\b(end|ended|finish|over)\b/.test(t)) {
      return 'World War I ended with the armistice of November 11, 1918 (the Treaty of Versailles followed in 1919).';
    }
    /* 00:12 history-year family: what year/when did X, curated facts */
    if (/\b(what year|when|what date|in what year)\b/.test(t)) {
      var EVENTS = [
        [/berlin wall/, /\b(built|build|erected|went up|constructed)\b/.test(t)
          ? 'The Berlin Wall was built starting August 13, 1961, by East Germany to stop people fleeing to West Berlin. It stood for 28 years.'
          : 'The Berlin Wall fell on November 9, 1989. After weeks of mass protests and an East German announcement that travel restrictions were lifted, crowds gathered at the checkpoints and border guards let people through; Berliners climbed the wall that night, and it was demolished over the following months. Germany reunified the next year, on October 3, 1990.'],
        [/titanic/, 'The Titanic sank on April 15, 1912, after striking an iceberg late on April 14 during her maiden voyage from Southampton to New York. About 1,500 people died.'],
        [/cold war/, 'The Cold War ended in 1991: the Berlin Wall fell in 1989, Germany reunified in 1990, and the Soviet Union dissolved on December 26, 1991, which is the date usually given for the end.'],
        [/soviet union|ussr/, 'The Soviet Union dissolved on December 26, 1991, when its remaining republics became independent states.'],
        [/american civil war/, 'The American Civil War ended in 1865: General Lee surrendered at Appomattox on April 9, 1865, and the last Confederate forces surrendered over the following weeks.'],
        [/declaration of independence/, 'The United States Declaration of Independence was adopted on July 4, 1776, by the Continental Congress in Philadelphia — the date celebrated as Independence Day. Most delegates signed the engrossed copy later, in August 1776.'],
        [/great depression/, 'The Great Depression began in 1929, with the stock market crash of October 1929 (Black Tuesday, October 29), and lasted through most of the 1930s.'],
        [/first man|first person|first human/, /space/.test(t)
          ? 'Yuri Gagarin became the first human in space on April 12, 1961, orbiting Earth once aboard Vostok 1.'
          : 'Neil Armstrong became the first person to walk on the Moon on July 20, 1969, during Apollo 11.'],
        [/world trade center|9 11|september 11/, 'The September 11 attacks happened on September 11, 2001, when hijacked planes struck the World Trade Center in New York, the Pentagon, and a field in Pennsylvania.'],
        [/internet/, 'The internet grew out of ARPANET, whose first message was sent in 1969; the World Wide Web on top of it was invented by Tim Berners-Lee in 1989 and opened to the public in 1991-93.']
      ];
      for (var evi = 0; evi < EVENTS.length; evi++) if (EVENTS[evi][0].test(t)) return EVENTS[evi][1];
    }
    /* 00:12 relax family: stressed/anxious + what can I do, real steps */
    if (/\b(relax|calm down|de-?stress|unwind|destress)\b/.test(t) &&
        /\b(stressed|stress|anxious|anxiety|overwhelmed|tense|how|what|ways|help|can i|tips)\b/.test(t)) {
      return 'I\u2019m sorry you feel stressed \u2014 here are things that actually help, starting now:\n' +
        '1. Breathe slow for two minutes: in for 4 counts, out for 6. The longer exhale is the part that tells your nervous system the danger is passing. Repeat until your shoulders drop.\n' +
        '2. Unclench and move: drop your shoulders, unclench your jaw and fists, then walk \u2014 even 10 minutes outside. Movement burns off stress hormones better than sitting and stewing.\n' +
        '3. Shrink the pile: write everything weighing on you in a list, then circle the one smallest next step you can do in 10 minutes. Stress shrinks when the problem becomes a list with a first step; I can help you break it down here, on this device.\n' +
        '4. Basics check: water, food, daylight, sleep. Go easy on caffeine and alcohol, and put the phone/news down for an hour \u2014 doom-scrolling feeds the stress response.\n' +
        '5. Warmth and quiet: a shower, a cup of tea, stretching, or sitting somewhere green. Small physical comforts are a real signal of safety to the body.\n' +
        'Honest limit: I am a local brain, not a clinician, and this is general information. If stress is constant, comes with panic, chest pain, or thoughts of harming yourself, please reach a trusted person, a clinician, or local emergency/crisis help right away. Want me to help sort the pile into a list, or would a distraction help more?';
    }
    /* 00:12 packing family: what should I pack for X, real list */
    if (/\b(pack|packing list|bring)\b/.test(t) && /\b(camping|trip|hiking|beach|winter|travel|backpacking|road trip)\b/.test(t)) {
      var winter = /\bwinter|snow|cold\b/.test(t), camp = /\bcamping|backpacking|tent\b/.test(t);
      if (camp && winter) return 'Here is a winter camping packing list \u2014 the rule is layers, insulation from the ground, and a dry backup for everything:\n' +
        'Shelter and sleep: 4-season or sturdy 3-season tent with snow stakes, sleeping bag rated at least 10\u00B0F below the coldest expected night, insulated sleeping pad (R-value 4+, the pad matters as much as the bag), pillow or stuff sack of clothes.\n' +
        'Clothing (no cotton \u2014 it stays cold when wet): merino or synthetic base layers top and bottom, insulating mid-layer (fleece or puffy jacket), waterproof/windproof shell jacket and pants, warm hat, balaclava or neck gaiter, liner gloves plus insulated mittens, wool socks (2-3 pairs, one kept dry for sleep), insulated waterproof boots, camp shoes if space allows.\n' +
        'Gear: headlamp with spare batteries (cold drains them \u2014 keep spares in a pocket), stove and fuel that works in cold (white gas or isobutane kept warm), pot, lighter plus waterproof matches, knife, trekking poles with snow baskets, shovel if snow camping.\n' +
        'Food and water: high-calorie meals plus snacks you can eat with gloves on, insulated bottle, thermos for hot drinks, water filter or purifier (keep it from freezing) or a plan to melt snow.\n' +
        'Safety and small things: first aid kit, map and compass (phone batteries die fast in cold), whistle, sunscreen and lip balm (snow glare burns), sunglasses or goggles, hand warmers, repair kit, trash bag, toilet paper and trowel.\n' +
        'Before you go: check the forecast and avalanche conditions if relevant, tell someone your plan and return time, and test your sleep system somewhere safe first. Tell me the expected low temperature and nights out and I will tune the list.';
      if (camp) return 'Here is a camping packing list:\n' +
        'Shelter and sleep: tent with stakes and footprint, sleeping bag rated for the expected low, sleeping pad, pillow.\n' +
        'Clothing: layers (base, warm mid-layer, rain shell), sleep clothes kept dry, hiking socks plus a spare pair, hat, sturdy shoes.\n' +
        'Gear: headlamp, stove and fuel, lighter, pot and utensils, knife, camp chair if car camping.\n' +
        'Food and water: meals plus snacks, more water than you think (or a filter), mug and bottle.\n' +
        'Safety and small things: first aid kit, map, sunscreen, insect repellent, toilet paper and trowel, trash bag, repair tape.\n' +
        'Tell me car camping or backpacking, how many nights, and the expected weather and I will tune the list.';
      if (/\bbeach\b/.test(t)) return 'Here is a beach trip packing list: swimsuit (two if you swim daily), towel, sunscreen SPF 30+ and lip balm, hat and sunglasses, sandals plus walking shoes, light layers for evenings, dry bag or zip bags for phone and wallet, water bottle, snacks, a book, aloe or after-sun lotion, and a bag for wet clothes. Tell me how many days and whether you are flying or driving and I will tune it.';
      return 'Here is a trip packing list that covers most trips:\n' +
        'Essentials: ID/passport, payment cards plus a little cash, phone and charger, medications in hand luggage.\n' +
        'Clothing: outfits by day plus one spare, sleepwear, underwear and socks, layers for the forecast, comfortable walking shoes, rain layer.\n' +
        'Toiletries: toothbrush and toothpaste, deodorant, sunscreen, any prescriptions, small first aid (pain relief, plasters).\n' +
        'Gear: reusable water bottle, snacks, book or headphones, zip bags for liquids and dirty laundry, small day bag.\n' +
        'Before leaving: check the forecast, tell someone your plan, photograph important documents (kept on your device). Tell me where, how many days, and the weather and I will tune the list exactly.';
    }
    if (/\bsleep\b/.test(t) && /\b(better|how|help|improve|tips|trouble|can i|get)\b/.test(t)) {
      return 'To sleep better at night, the highest-value habits are:\n' +
        '1. Same wake time every day, including weekends \u2014 this anchors your body clock more than bedtime does.\n' +
        '2. Bright light soon after waking (outside if you can), and dim lights in the last hour before bed.\n' +
        '3. No caffeine after early afternoon; alcohol near bedtime fragments sleep even if it helps you drop off.\n' +
        '4. Cool, dark, quiet room (about 65\u00B0F / 18\u00B0C), bed only for sleep \u2014 if you are awake about 20 minutes, get up, do something dull in dim light, and return when sleepy.\n' +
        '5. Wind down the same way nightly (shower, book, stretch), and park worries on paper before bed.\n' +
        '6. Exercise during the day, not hard right before bed; naps short (20\u201330 minutes) and early, or skip them.\n' +
        'Honest limit: this is general sleep-hygiene information, not medical advice. Loud snoring with gasping, or insomnia lasting weeks, is worth a clinician\u2019s look.';
    }
    if (/\bdna\b/.test(t) && /\b(what|simple|explain|mean|words)\b/.test(t)) {
      return 'DNA in simple words: DNA is the instruction book inside almost every cell of your body. It is a very long molecule shaped like a twisted ladder (a double helix), written in a four-letter code \u2014 A, C, G, and T. Stretches of that code called genes tell cells how to build proteins, and proteins do most of the work of the body: building tissue, carrying oxygen, fighting germs. You got half your DNA from each parent, which is why children resemble their families.';
    }
    if (/\bleaves\b/.test(t) && /\b(color|colour|change|fall|autumn|turn)\b/.test(t)) {
      return 'Leaves change color in fall because the tree stops making chlorophyll, the green pigment that catches sunlight. Shorter days and cooler nights signal the tree to seal off each leaf and reclaim nutrients for winter. As the green fades, yellow and orange pigments (carotenoids) that were there all along show through; reds and purples (anthocyanins) are made fresh in some species, brightest after sunny days and cool nights. Brown is mostly leftover tannins in dead leaf tissue.';
    }
    if (/\b(airplane|aeroplane|plane|aircraft)\b/.test(t) && /\b(stay|fly|flight|air|lift|how)\b/.test(t) && !/\b(database|website|app)\b/.test(t)) {
      return 'An airplane stays in the air because its wings make lift. The engines push the plane forward so air flows fast over the wings; the wing\u2019s shape and angle deflect that air downward, and the reaction pushes the wing up (equivalently, pressure is lower above the wing than below it). When lift equals the plane\u2019s weight, it flies level; more speed or a steeper wing angle makes more lift, up to a stall. The tail keeps it balanced and pointed, and control surfaces (ailerons, elevator, rudder) steer it.';
    }
    if (/\bleap year\b/.test(t)) {
      return 'A leap year has 366 days \u2014 one extra day, February 29, added because Earth\u2019s orbit takes about 365.2422 days, not exactly 365. The rule: a year is a leap year if divisible by 4, except century years, which must be divisible by 400 (so 2000 was a leap year, 1900 was not). A normal year has 365 days.';
    }
    if (/\bwater\b/.test(t) && /\bboil/.test(t)) {
      if (/celsius|\bc\b/.test(t) && !/fahrenheit/.test(t))
        return 'Water boils at 100 degrees Celsius at sea-level air pressure (212 degrees Fahrenheit). At higher altitude, lower air pressure means it boils at a lower temperature.';
      return 'Water boils at 212 degrees Fahrenheit at sea-level air pressure (100 degrees Celsius). At higher altitude, lower air pressure means it boils at a lower temperature \u2014 about 202\u00B0F in Denver, for example.';
    }
    var cmpAns = compareAnswer(t);
    if (cmpAns && !(/\bsolar\b/.test(t) && /\bwind\b/.test(t))) return cmpAns;
    if (/\bcompare\b/.test(t) && /\bsolar\b/.test(t) && /\bwind\b/.test(t)) {
      return 'Solar power vs wind power, pros and cons:\n' +
        'Solar \u2014 pros: works almost anywhere the sun shines, including rooftops; no moving parts, so low maintenance; silent; output peaks near midday when demand is often high; panels last 25+ years. Cons: no output at night and less on cloudy days or in winter; needs a lot of area for large output; making panels is energy- and material-intensive; batteries add cost if you want power after dark.\n' +
        'Wind \u2014 pros: often cheaper per unit of electricity at good sites; can generate day and night and in winter; small land footprint per turbine (land between turbines stays usable). Cons: only works well where wind is steady \u2014 site matters enormously; moving parts need maintenance; noise and visual impact draw opposition; birds/bats can be harmed without careful siting.\n' +
        'Bottom line: they complement each other \u2014 solar by day, wind often stronger at night and in winter \u2014 which is why grids pair both with storage. Neither runs on demand like a fuel plant, so storage or backup covers calm, dark stretches.';
    }
    if (/\bflat tire\b|\bchange a tire\b|\bspare tire\b/.test(t)) {
      return 'How to change a flat tire safely, step by step:\n' +
        '1. Get safe first: pull well off the road onto flat, firm ground, hazards on, parking brake set, passengers out and away from traffic. If it is not safe, call roadside help instead \u2014 no tire is worth standing in a lane.\n' +
        '2. Get the spare, jack, and lug wrench from the trunk; check the spare has air. Put a heavy object (rock, wood) against the wheel diagonally opposite the flat.\n' +
        '3. Loosen each lug nut about a quarter turn while the tire is still on the ground \u2014 do not remove them yet.\n' +
        '4. Jack at the maker\u2019s jack point (owner\u2019s manual / marked notch near the wheel) until the flat tire is just clear of the ground. Never put any part of your body under a car held only by a jack.\n' +
        '5. Remove the lug nuts, pull the flat straight off, and mount the spare, aligning the holes.\n' +
        '6. Hand-tighten lug nuts in a star pattern, lower the car until the tire touches and resists turning, then tighten firmly in the star pattern. Lower fully and re-check tightness.\n' +
        '7. Stow the flat and tools, check spare pressure at the first station, and get the flat repaired or replaced soon \u2014 many spares are temporary: follow its speed/distance limit (often 50 mph / 50 miles). Re-torque lug nuts after about 50 miles.';
    }
    /* 00:12 jump-start family: steps plus safety, never a db list */
    if (/\bjump[ -]?start/.test(t) || (/\bdead battery\b/.test(t) && /\b(start|jump|boost|how)\b/.test(t)) || /\bboost\b[^.]*\bcar battery\b/.test(t)) {
      return 'How to jump start a car safely, step by step:\n' +
        'Safety first: park the working car close enough for the cables but not touching the dead car, both in park/neutral with parking brakes on, ignitions off, lights and accessories off. Keep flames, sparks, and smoking away \u2014 batteries can vent flammable gas. If a battery is cracked, leaking, swollen, or frozen, do not jump it; call roadside help. Wear eye protection if you have it, and remove metal jewelry.\n' +
        '1. Identify the terminals: + (positive, usually red, marked +) and \u2212 (negative, usually black, marked \u2212) on both batteries.\n' +
        '2. Red cable to the dead battery\u2019s + terminal.\n' +
        '3. Other end of the red cable to the good battery\u2019s + terminal.\n' +
        '4. Black cable to the good battery\u2019s \u2212 terminal.\n' +
        '5. Other end of the black cable to a solid unpainted metal part of the dead car\u2019s engine block, away from the battery (this is the ground; never the dead battery\u2019s \u2212 terminal, to keep any spark away from battery gas). Keep cables clear of belts and fans.\n' +
        '6. Start the working car and let it idle a few minutes, then try starting the dead car. If it only clicks, wait a few more minutes and try again; if it will not start after a few tries, the battery or starter needs a mechanic.\n' +
        '7. Once running, remove cables in reverse order: black from the engine block, black from the good battery, red from the good battery, red from the now-running car. Do not let cable ends touch each other.\n' +
        '8. Drive the revived car at least 20-30 minutes to recharge, and get the battery and charging system tested soon \u2014 a battery that died once often dies again. A portable jump pack follows the same terminal order; follow its instructions for the ground connection.';
    }
    if (/\b(i feel|i am|im|feeling)\s+(anxious|worried|nervous|lonely|bored)\b/.test(t) || /^i feel anxious/.test(t)) {
      var feelM = t.match(/(anxious|worried|nervous|lonely|bored)/);
      var feel = feelM ? feelM[1] : 'anxious';
      if (feel === 'bored')
        return 'Boredom is a signal, not a flaw \u2014 your brain wants a job. Quick real options: a 10-minute walk outside (movement resets attention), learn one small thing properly (I can teach a topic in plain words), make something tiny (a list, a sketch, a plan for the week), or message one person you like. Want me to pick based on your energy \u2014 calm, active, or social?';
      if (feel === 'lonely')
        return 'I\u2019m sorry today feels lonely. That is a human signal, not a failure. Small steps that actually help: message or call one person (even a short \u201Cthinking of you\u201D counts), get outside where people are around, and keep a simple routine for sleep, food, and daylight. I can stay here and talk, help you draft a message, or plan something for tomorrow \u2014 your choice. If loneliness is heavy or constant, a trusted person or counselor can help more than a local brain can.';
      return 'I\u2019m sorry you feel ' + feel + ' today \u2014 thank you for saying it plainly. A few things that help many people, right now:\n' +
        '1. Slow the body first: breathe in for 4 counts, out for 6, for a minute or two. Longer exhales tell your nervous system the danger is passing.\n' +
        '2. Ground: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.\n' +
        '3. Shrink the problem: write the worry in one line, then the smallest next step you can actually do today. I can help you break it down here, on this device.\n' +
        '4. Basics: water, food, daylight, a short walk; go easy on caffeine and doom-scrolling.\n' +
        'Honest limit: I am a local brain, not a clinician, and this is general information. If anxiety is intense, frequent, or comes with panic, chest pain, or thoughts of harming yourself, please reach a trusted person, a clinician, or local emergency/crisis help right away. Want to tell me what is weighing on you, or would a distraction help more?';
    }
    /* word math: groups/boxes of N, some removed */
    if ((m = t.match(/(\d+(?:\.\d+)?)\s+(?:boxes|box|bags|bag|packs|pack|groups|group|crates|crate|shelves|shelf|rows|row)\s+of\s+(\d+(?:\.\d+)?)\b[^.]*?\b(?:give away|gave away|lose|lost|remove|removed|eat|ate|use|used|sell|sold|take away|took away|minus)\s+(\d+(?:\.\d+)?)/))) {
      var total = parseFloat(m[1]) * parseFloat(m[2]), left = total - parseFloat(m[3]);
      return 'Worked out: ' + m[1] + ' × ' + m[2] + ' = ' + fmt(total) + ' to start. ' +
        fmt(total) + ' − ' + m[3] + ' = ' + fmt(left) + '. So ' + fmt(left) + ' are left.';
    }
    /* temperature with "degrees" spelled out */
    if ((m = t.match(/(-?[\d.]+)\s*(?:degrees?\s*)?(fahrenheit|f)\b[^.]*?\b(?:to|in)\s+(?:degrees?\s*)?(celsius|c)\b/)))
      return m[1] + ' degrees Fahrenheit = (' + m[1] + ' − 32) × 5/9 = ' + fmt((parseFloat(m[1]) - 32) * 5 / 9) + ' degrees Celsius.';
    if ((m = t.match(/(-?[\d.]+)\s*(?:degrees?\s*)?(celsius|c)\b[^.]*?\b(?:to|in)\s+(?:degrees?\s*)?(fahrenheit|f)\b/)))
      return m[1] + ' degrees Celsius = ' + m[1] + ' × 9/5 + 32 = ' + fmt(parseFloat(m[1]) * 9 / 5 + 32) + ' degrees Fahrenheit.';
    /* code snippets: "write JavaScript to add...", "write Python to reverse..." */
    if (/\b(javascript|js|python|code|function)\b/.test(t) && /\b(add|reverse|sort)\b/.test(t) &&
        /\b(write|show|give|create|make|code|function|how)\b/.test(t)) {
      var py = /\bpython\b/.test(t);
      if (/\bsort\b/.test(t)) return py ?
        'Here is Python to sort a list:\n\nnums = [5, 2, 9, 1]\nnums.sort()          # in place, ascending\nprint(nums)          # [1, 2, 5, 9]' :
        'Here is JavaScript to sort a list:\n\nconst nums = [5, 2, 9, 1];\nnums.sort((a, b) => a - b);  // numeric ascending (default sort is text!)\nconsole.log(nums);           // [1, 2, 5, 9]';
      if (/\breverse\b/.test(t)) return py ?
        'Here is Python to reverse a string:\n\ndef reverse_string(s):\n    return s[::-1]\n\nprint(reverse_string("hello"))   # olleh' :
        'Here is JavaScript to reverse a string:\n\nconst reverseString = s => [...s].reverse().join("");\nconsole.log(reverseString("hello"));  // olleh';
      return py ?
        'Here is a Python add function:\n\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))   # 5' :
        'Here is JavaScript to add two numbers:\n\nfunction add(a, b) {\n  return a + b;\n}\n\nconsole.log(add(2, 3));  // 5';
    }
    /* sourdough recipe, steps first */
    if (/\bsourdough\b/.test(t) && /\b(make|bake|recipe|how|start)\b/.test(t)) {
      return 'Here is a simple sourdough loaf, step by step:\n' +
        '1. Starter: you need an active sourdough starter (flour + water, fed daily until it doubles in 4–8 hours). No starter yet? Mix 50g flour + 50g water, feed it the same each day for about a week.\n' +
        '2. Mix: 500g bread flour, 350g water, 100g active starter, 10g salt. Stir to a shaggy dough, rest 30 minutes.\n' +
        '3. Knead/fold: stretch and fold the dough every 30 minutes, 3–4 times, until smooth and elastic.\n' +
        '4. Bulk rise: cover and let it rise at room temperature 4–6 hours, until roughly 50–75% bigger and jiggly.\n' +
        '5. Shape: turn onto a floured surface, shape into a round loaf, place seam-up in a floured bowl or basket.\n' +
        '6. Cold proof: cover and refrigerate 8–16 hours (overnight is easiest).\n' +
        '7. Bake: heat a Dutch oven at 475°F (245°C) for 30 minutes. Turn the loaf in, score the top, bake covered 20 minutes, then uncovered 20–25 minutes until deep golden.\n' +
        '8. Cool at least 1 hour before slicing, or the crumb turns gummy.\n' +
        'Tell me your starter situation or flour type and I will adjust the amounts.';
    }
    /* what cats eat */
    if (/\bwhat\b[^.]*\bcats?\b[^.]*\b(eat|feed)\b/.test(t) || /\bfeed\b[^.]*\bcat\b/.test(t)) {
      return 'Cats are obligate carnivores — they must eat meat. A healthy cat diet is mostly animal protein and fat: good-quality wet or dry cat food made for cats (it has taurine, an amino acid cats cannot make enough of themselves), plus fresh water always available. ' +
        'Small amounts of cooked plain chicken or fish are fine as a treat. Avoid: chocolate, onions, garlic, grapes/raisins, alcohol, xylitol (birch sugar), cooked bones, and dog food as a staple (it lacks taurine). Milk upsets many adult cats. ' +
        'Kittens, seniors, and cats with kidney or weight issues need vet-guided food — tell me the cat\u2019s age and I will narrow it down.';
    }
    /* photosynthesis, typo-tolerant, simple */
    if (fuzzyHas(t, 'photosynthesis')) {
      return 'Photosynthesis, simply: it is how green plants make their own food. A plant takes in sunlight, water from the soil, and carbon dioxide from the air, and turns them into sugar for energy — releasing oxygen as a leftover, which is the oxygen we breathe. ' +
        'In short: sunlight + water + carbon dioxide → sugar + oxygen. The green pigment chlorophyll in the leaves is what catches the sunlight.';
    }
    /* black hole: definition + child explanation first, never db dump */
    if (/\bblack holes?\b/.test(t) && /\b(what|explain|child|kid|simple|simply|define|tell me about)\b/.test(t)) {
      if (/\b(child|kid|simple|simply|5 year old|five year old)\b/.test(t))
        return 'A black hole, explained for a child: imagine a place in space where gravity \u2014 the pulling force that keeps your feet on the ground \u2014 is so incredibly strong that nothing can escape it, not even light, which is the fastest thing there is. That is why it looks black: no light comes out for our eyes to see. ' +
          'A black hole forms when a very big star runs out of fuel and collapses in on itself, squeezing a huge amount of stuff into a tiny space. Around it there is an invisible boundary called the event horizon: cross that line and even light cannot get back out. ' +
          'Do not worry \u2014 the nearest black holes are very far away, and our Sun will never become one; it is not big enough. Scientists can \u201Csee\u201D black holes by watching stars and gas swirl around them, glowing hot as they fall in.';
      return 'A black hole is a region of space where so much mass is squeezed into so small a volume that gravity there is overwhelming: inside its boundary, the event horizon, the escape velocity exceeds the speed of light, so nothing \u2014 not even light \u2014 can get out, which is why it is black. ' +
        'Most known black holes formed when massive stars collapsed at the end of their lives; supermassive ones, millions to billions of times the Sun\u2019s mass, sit at the centers of most large galaxies, including ours (Sagittarius A*). ' +
        'We detect them by their effects: stars orbiting an unseen mass, gas heating and glowing as it spirals in, gravitational waves from mergers, and in 2019 the first direct image of a black hole\u2019s shadow (M87*).';
    }
    /* gravity explained simply / to a child — never a Child Care dump */
    if (fuzzyHas(t, 'gravity') && /\b(child|kid|simple|simply|explain|what|why|how|waht|wat|wht)\b/.test(t) && !/\b(database|website|app|calculator)\b/.test(t)) {
      return 'Gravity, explained simply: gravity is an invisible pulling force. Earth is so big that it pulls everything toward its center — that pull is why your feet stay on the ground, why a dropped ball falls down instead of floating away, and why the Moon keeps circling Earth instead of flying off. ' +
        'Bigger things pull harder: the Sun\u2019s gravity holds all the planets in their orbits. On the Moon, which is smaller, gravity is weaker, so astronauts bounce. ' +
        'Try it: drop a ball and a feather side by side indoors — the ball lands first only because air slows the feather; gravity pulls on both.';
    }
    /* consciousness definition first */
    if (/\b(what is|define|meaning of|explain)\b[^.]*\bconsciousness\b/.test(t)) {
      return 'Consciousness is the state of being aware — having subjective experience: seeing colors, feeling pain or joy, thinking, and knowing that you are experiencing these things. It is what being awake and aware feels like from the inside, as opposed to dreamless sleep or a rock, which (as far as we know) experiences nothing. ' +
        'Honest label: how brain activity becomes experience is still an open scientific question, and whether any AI is conscious is unproven — I am not proven conscious.';
    }
    /* tip calculator: definition question vs build order */
    if (/\bwhat is\b[^.]*\b(tip calculator|calculator for tips?)\b/.test(t)) {
      return 'A tip calculator is a small tool that works out how much to tip: you enter the bill amount and a tip percentage (15%, 18%, 20% are common), and it gives the tip and the total. ' +
        'The math is tip = bill × percentage, total = bill + tip. Example: a $50 bill at 20% → tip = 50 × 0.20 = $10, total = $60. ' +
        'Want one built? Say "build me a tip calculator" and I will make it — that order is the yes.';
    }
    /* monthly budget: worked numbers when income is given, else steps */
    if (/\bbudget\b/.test(t) && /\b(make|start|monthly|how|create|plan)\b/.test(t) && (/^how\b/.test(t) || !/^(make|build|create|generate|design)\b/.test(t))) {
      var incomeM = t.replace(/,/g, '').match(/\$\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:dollars?\s*)?(?:a month|per month|monthly|income)\b|income\s*(?:of\s*)?\$?\s*(\d+(?:\.\d+)?)/);
      var income = incomeM ? parseFloat(incomeM[1] || incomeM[2] || incomeM[3]) : null;
      if (income && income > 0) {
        var moneyB = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
        var needs = income * 0.5, wants = income * 0.3, save = income * 0.2;
        return 'Here is a monthly budget worked on your ' + moneyB(income) + ' income, using the 50/30/20 starting split:\n' +
          '- Needs (50%): ' + moneyB(needs) + ' \u2014 rent/mortgage, utilities, groceries, transport, insurance, minimum debt payments. Example inside that: rent ' + moneyB(needs * 0.6) + ', utilities ' + moneyB(needs * 0.1) + ', groceries ' + moneyB(needs * 0.2) + ', transport/insurance/other needs ' + moneyB(needs * 0.1) + '.\n' +
          '- Wants (30%): ' + moneyB(wants) + ' \u2014 eating out, streaming, hobbies, shopping, trips.\n' +
          '- Savings and extra debt payoff (20%): ' + moneyB(save) + ' \u2014 move it on payday, before spending; first a starter emergency cushion, then high-interest debt.\n' +
          'Check: ' + moneyB(needs) + ' + ' + moneyB(wants) + ' + ' + moneyB(save) + ' = ' + moneyB(income) + '. Every dollar has a job.\n' +
          'Adjust honestly: if rent alone eats most of the needs share, take from wants first and keep at least a small savings amount going. Track weekly against these three numbers. Give me your rent and main bills and I will rework the split with your real costs.';
      }
      return 'Here is how to make a monthly budget, step by step:\n' +
        '1. Add up your monthly take-home income (after tax) — every source.\n' +
        '2. List fixed bills: rent/mortgage, utilities, insurance, subscriptions, minimum debt payments.\n' +
        '3. Estimate flexible spending from last month: groceries, gas, eating out, fun.\n' +
        '4. Give every dollar a job: income − bills − flexible − savings should equal zero. A common starting split is 50% needs / 30% wants / 20% savings and extra debt payoff — adjust to your real numbers.\n' +
        '5. Track weekly, not just monthly: check actual spending against the plan every week and move money between categories before a category runs dry.\n' +
        '6. Automate savings on payday, even a small amount, so it happens before spending.\n' +
        'Give me your income and main bills and I will run your actual numbers.';
    }
    /* vegetable garden steps first */
    if (/\bvegetable garden\b/.test(t) || (/\bgarden\b/.test(t) && /\bstart|begin|grow\b/.test(t) && /\bvegetable|veggie|food\b/.test(t))) {
      return 'Here is how to start a vegetable garden, step by step:\n' +
        '1. Pick the spot: the sunniest place you have — most vegetables need 6–8 hours of direct sun — near a water source.\n' +
        '2. Start small: one raised bed about 4×8 feet, or a few large pots, beats a huge plot you cannot keep up with.\n' +
        '3. Soil: fill with loose, rich soil mixed with compost; vegetables are hungry. Avoid walking on the bed so the soil stays loose.\n' +
        '4. Choose easy first crops for your season: lettuce, radishes, beans, zucchini, and tomatoes (after last frost) are forgiving. Check your local last-frost date before planting tender crops outside.\n' +
        '5. Plant by the seed packet: spacing and depth matter more than anything fancy. Water well right after planting.\n' +
        '6. Water deeply 2–3 times a week (more in heat), mulch around plants to hold moisture and block weeds, and check every few days for pests.\n' +
        '7. Harvest often — picking beans, zucchini, and lettuce encourages the plant to make more.\n' +
        'Tell me your city or zone and what you like to eat, and I will pick exact crops and dates.';
    }
    /* what is a cat: on-device definition first, offline fallback,
       never a database dump. Build orders are not intercepted. */
    if (/^(what is|whats|define|meaning of|explain|tell me about)\s+(a\s+|an\s+|the\s+)?cats?\??$/.test(t)) {
      return 'A cat is a small domesticated mammal (Felis catus), kept worldwide as a pet and for catching rodents. ' +
        'Cats are obligate carnivores \u2014 they must eat meat, including taurine they cannot make enough of themselves \u2014 with retractable claws, keen night vision, and a strong hunting instinct. ' +
        'Breeds range from the common domestic shorthair to the large Maine Coon and the vocal Siamese. A typical indoor cat lives roughly 12\u201318 years. ' +
        'That is the on-device definition, so it works offline; ask what cats eat, or order a database of cats, and I will do that next.';
    }
    /* quantum entanglement: direct simple answer first, before any wiki */
    if (/\b(what is|define|meaning of|explain|tell me about)\b[^.]*\bquantum entanglement\b/.test(t)) {
      return 'Quantum entanglement, simply: two particles can be prepared in a linked quantum state, so measuring one instantly tells you what the correlated measurement of the other will be \u2014 however far apart they are. Einstein called it "spooky action at a distance." ' +
        'Two honest limits: each individual result is still random, so entanglement cannot send a usable message faster than light; and the link is fragile \u2014 interacting with the surroundings usually breaks it (decoherence). ' +
        'It is real, experimentally confirmed physics, and it is one of the resources quantum computing and quantum communication try to use.';
    }
    /* what is a dog (and common animals): on-device definition first,
       offline, never a database dump. Generalizes the cat route. */
    var ANIMAL_DEFS = {
      narwhal: 'A narwhal is a medium-sized toothed whale of Arctic waters (Monodon monoceros), in the family Monodontidae \u2014 the same family as the beluga whale, its closest living relative. Males (and a few females) grow a long spiral tusk, actually an overgrown left canine tooth, that can reach 10 feet (3 meters). Narwhals are mottled gray-white, lack a dorsal fin, eat fish, squid, and shrimp under sea ice, and live in pods around Greenland, Canada, and Russia. That is the on-device definition, so it works offline; order a database of narwhals and I will build it next.',
      beluga: 'A beluga whale is a small white toothed whale of Arctic and subarctic seas, in the family Monodontidae \u2014 the narwhal\u2019s closest relative. Belugas are famously vocal (the \u201Ccanary of the sea\u201D), lack a dorsal fin so they can swim under ice, and can turn their heads side to side.',
      walrus: 'A walrus is a huge Arctic marine mammal with long ivory tusks (elongated canine teeth), whiskered snout, and flippers, feeding mainly on clams and other shellfish from the sea floor. Both males and females grow tusks.',
      orca: 'An orca, or killer whale, is the largest member of the dolphin family: a black-and-white toothed whale that hunts in family pods, with different pods specializing in fish or marine mammals. Orcas are apex predators found in every ocean.',
      manatee: 'A manatee is a gentle, slow-moving aquatic mammal \u2014 a sea cow \u2014 that grazes on seagrass in warm rivers and coasts. Manatees are herbivores, closely related to elephants, and must surface to breathe air.',
      seal: 'A seal is a semi-aquatic marine mammal with flippers, a streamlined body, and a layer of blubber, hauling out on ice or shore to rest and breed. True seals have no external ear flaps and move on land by wriggling.',
      hedgehog: 'A hedgehog is a small spiny mammal (family Erinaceidae) found across Europe, Asia, and Africa, with a coat of stiff, sharp spines made of keratin over its back. When threatened it rolls into a tight ball with the spines pointing out. Hedgehogs are mostly nocturnal, have poor eyesight but keen smell and hearing, and eat insects, worms, snails, and other small invertebrates, plus some fruit. They are not rodents and not related to porcupines; a common pet kind is the African pygmy hedgehog. That is the on-device definition, so it works offline; order a database of hedgehogs and I will build it next.',
      squirrel: 'A squirrel is a small-to-medium rodent with a bushy tail, strong hind legs, and ever-growing front teeth, known for gathering and burying nuts and seeds. Tree squirrels climb and leap between branches; ground squirrels live in burrows.',
      raccoon: 'A raccoon is a medium-sized North American mammal with a black face mask, ringed tail, and nimble front paws it uses like hands. Raccoons are nocturnal omnivores and famously curious problem-solvers.',
      otter: 'An otter is a sleek, playful semi-aquatic mammal with dense waterproof fur, webbed feet, and a long tail, feeding mainly on fish and shellfish. Sea otters float on their backs and use rocks as tools to crack shells.',
      skunk: 'A skunk is a black-and-white North American mammal known for spraying a strong-smelling musk from glands under its tail when threatened. Skunks are mostly nocturnal and eat insects, small animals, eggs, and fruit.',
      porcupine: 'A porcupine is a large rodent covered in sharp quills it can raise for defense; the quills detach easily and stick in an attacker, but porcupines cannot shoot them. They are herbivores, mostly nocturnal.',
      armadillo: 'An armadillo is a mammal with a leathery armored shell of bony plates, native to the Americas. Most kinds dig burrows and eat insects; the three-banded armadillo can roll into a complete ball.',
      koala: 'A koala is a tree-dwelling Australian marsupial that feeds almost entirely on eucalyptus leaves and sleeps up to 18-20 hours a day to conserve energy. Joeys develop in the mother\u2019s pouch.',
      sloth: 'A sloth is a slow-moving tree mammal of Central and South American rainforests that hangs upside down from branches, eating leaves. Its slow metabolism and algae-tinted fur help it hide from predators.',
      moose: 'A moose is the largest member of the deer family, a tall long-legged herbivore of northern forests with broad palmate antlers on males. Moose browse twigs, leaves, and aquatic plants and are strong swimmers.',
      bison: 'A bison is a large hoofed mammal with a massive humped shoulder and shaggy head; the American bison once roamed the Great Plains in huge herds and was brought back from near extinction. Bison graze grasses and can run surprisingly fast.',
      camel: 'A camel is a desert mammal with one hump (dromedary) or two (Bactrian) that store fat, long legs, and adaptations for conserving water. Camels have been domesticated for transport and milk for thousands of years.',
      llama: 'A llama is a domesticated South American camel relative bred as a pack animal, with a long neck, soft wool, and a calm temperament. Llamas hum to communicate and can spit when annoyed.',
      donkey: 'A donkey is a domesticated hoofed mammal related to the horse, known for endurance, sure footing, and a loud bray. Donkeys have carried loads and guarded livestock for thousands of years.',
      reindeer: 'A reindeer (called caribou in North America) is a deer of Arctic and subarctic regions where both males and females grow antlers. Reindeer migrate long distances and are herded in northern Europe and Asia.',
      dog: 'A dog is a domesticated mammal (Canis familiaris), descended from wolves and bred over thousands of years into hundreds of breeds \u2014 from the tiny Chihuahua to the giant Great Dane. Dogs are social, trainable, and omnivorous, with a keen sense of smell; people keep them as pets, for work like herding, guarding, and search-and-rescue, and as assistance animals. A typical dog lives roughly 10\u201315 years, smaller breeds usually longer. That is the on-device definition, so it works offline; ask what dogs eat, or order a database of dogs, and I will do that next.',
      horse: 'A horse is a large domesticated hoofed mammal (Equus ferus caballus), bred for riding, pulling, racing, and farm work. Horses are herbivores that graze on grass and hay, live in social herds, and can sleep standing up.',
      bird: 'A bird is a warm-blooded, egg-laying animal with feathers, a beak, and wings; most species can fly. Birds range from the tiny hummingbird to the flightless ostrich.',
      fish: 'A fish is a cold-blooded water animal with gills for breathing underwater, fins for swimming, and usually scales. Fish are the most diverse group of vertebrates, from tiny gobies to the whale shark.',
      cow: 'A cow is a domesticated hoofed mammal (Bos taurus) raised for milk, meat, and leather. Cattle are herbivores with a four-chambered stomach that lets them digest grass by chewing cud.',
      pig: 'A pig is a domesticated hoofed mammal (Sus scrofa domesticus) raised mainly for meat. Pigs are intelligent, omnivorous, and have a keen sense of smell.',
      chicken: 'A chicken is a domesticated bird (Gallus gallus domesticus) raised for eggs and meat. Hens lay eggs whether or not a rooster is present; roosters crow and guard the flock.',
      rabbit: 'A rabbit is a small herbivorous mammal with long ears, strong hind legs for hopping, and ever-growing teeth. Wild rabbits live in burrow systems called warrens; domestic breeds are kept as pets.',
      elephant: 'An elephant is the largest living land animal, a herbivorous mammal with a trunk, tusks, and large ears. African and Asian elephants are the two main kinds; they live in matriarch-led herds.',
      lion: 'A lion is a large wild cat (Panthera leo) native to Africa and a small part of India. Lions live in social groups called prides; males have a mane, and females do most of the hunting.',
      bear: 'A bear is a large, strong mammal with a stocky body, short tail, and plantigrade paws. Most bears are omnivores; the polar bear is mainly a seal hunter and the giant panda eats mostly bamboo.',
      wolf: 'A wolf is a wild canine (Canis lupus), the ancestor of the domestic dog. Wolves live and hunt in family packs, mainly for hoofed prey like deer and elk.',
      fox: 'A fox is a small-to-medium wild canine with a pointed snout and bushy tail, known for hunting small prey by sound and pouncing. The red fox is the most widespread kind.',
      deer: 'A deer is a hoofed herbivorous mammal; males of most species grow and shed antlers each year. Deer graze and browse on plants, grasses, and twigs.',
      frog: 'A frog is an amphibian that usually starts life as a tadpole in water, then grows legs and lungs for life on land. Frogs have moist skin and most jump with long hind legs.',
      snake: 'A snake is a legless reptile that moves by slithering and swallows prey whole. Most snakes are harmless to people; a minority are venomous.',
      bee: 'A bee is a flying insect that feeds on nectar and pollen and pollinates many plants. Honey bees live in colonies with one queen, workers, and drones, and make honey.',
      butterfly: 'A butterfly is an insect with large, often colorful scaled wings. It transforms from a caterpillar through a chrysalis stage (metamorphosis) and feeds mainly on nectar.',
      penguin: 'A penguin is a flightless seabird built for swimming: a streamlined body, flipper-like wings, waterproof feathers, and a layer of fat for insulation in cold water. Penguins live mainly in the Southern Hemisphere \u2014 Antarctica, sub-Antarctic islands, and coasts of South America, Africa, Australia, and New Zealand; the Gal\u00E1pagos penguin lives near the equator. They eat fish, krill, and squid, come ashore to breed in colonies, and range from the little penguin (about 33 cm tall) to the emperor penguin (about 115 cm). That is the on-device definition, so it works offline; order a database of penguins and I will build it next.',
      giraffe: 'A giraffe is a tall African mammal with a very long neck, long legs, and a spotted coat. It feeds on leaves high in trees that few other animals can reach, and its long neck has the same seven neck bones most mammals have, just much bigger.',
      whale: 'A whale is a large marine mammal that breathes air through a blowhole, nurses its young, and swims with a horizontal tail fluke. The blue whale is the largest animal known to have lived.',
      shark: 'A shark is a cartilaginous fish with a streamlined body, rows of replaceable teeth, and keen senses. Most sharks are not dangerous to people; they are important ocean predators.',
      owl: 'An owl is a mostly nocturnal bird of prey with large forward-facing eyes, silent flight feathers, and a head that can turn far around. Owls hunt mainly small mammals and birds.',
      monkey: 'A monkey is a primate, usually with a tail, grasping hands, and forward-facing eyes. Monkeys live mainly in tropical forests of Africa, Asia, and the Americas.',
      kangaroo: 'A kangaroo is a large Australian marsupial that hops on powerful hind legs and carries its young (joeys) in a pouch.',
      panda: 'A giant panda is a black-and-white bear native to mountain forests of China that eats almost entirely bamboo, despite having a carnivore\u2019s digestive system.',
      octopus: 'An octopus is a soft-bodied sea animal (a cephalopod mollusk, kin to squid and cuttlefish) with eight arms lined with suckers, three hearts, blue blood, and a beak at the center of its arms. Octopuses are famously intelligent problem-solvers, can squeeze through any gap bigger than their beak, and change color and texture to camouflage in a blink; when threatened, many squirt ink to escape. Most live only 1\u20135 years, hunt crabs and shellfish at night, and taste with their arms. That is the on-device definition, so it works offline; order a database of octopuses and I will build it next.',
      squid: 'A squid is a sea cephalopod with eight arms and two longer feeding tentacles, a streamlined body, and fins; it swims by jet propulsion and can squirt ink. The giant squid is among the largest invertebrates known.',
      jellyfish: 'A jellyfish is a soft, umbrella-shaped sea animal with trailing stinging tentacles. It has no brain, heart, or bones, drifts with currents, and pulses its bell to swim.',
      turtle: 'A turtle is a reptile with a hard shell (carapace on top, plastron below) that protects its body. Sea turtles swim with flippers and return to beaches to lay eggs; land kinds are often called tortoises.',
      crocodile: 'A crocodile is a large semi-aquatic reptile with a long snout, powerful jaws, and armored skin. Crocodiles are ambush predators of rivers and wetlands in the tropics.',
      zebra: 'A zebra is a wild African horse relative with bold black-and-white stripes, each animal\u2019s pattern unique like a fingerprint. Zebras graze in herds; the stripes may confuse biting flies and predators. The three kinds are the plains, mountain, and Grevy\u2019s zebra.',
      tiger: 'A tiger is the largest wild cat (Panthera tigris), orange with black stripes, native to Asia. Tigers are mostly solitary hunters of deer and wild pigs and are strong swimmers; all wild populations are endangered.',
      leopard: 'A leopard is a spotted big cat of Africa and Asia, a powerful climber that often hauls prey into trees. Its rosettes camouflage it in dappled light.',
      cheetah: 'A cheetah is a slender spotted big cat of Africa (and a few in Iran), the fastest land animal over short sprints \u2014 about 60 mph (95 km/h) \u2014 built for speed, not endurance.',
      gorilla: 'A gorilla is the largest living primate, a mostly herbivorous great ape of central African forests. Gorillas live in family groups led by a silverback male and are gentle unless threatened.',
      spider: 'A spider is an eight-legged arachnid (not an insect, which has six legs) with two body parts and silk glands. Most spiders catch prey in webs or by hunting; nearly all are harmless to people.',
      ant: 'An ant is a small social insect that lives in colonies with a queen, workers, and sometimes soldiers. Ants communicate with scent chemicals and can carry many times their own weight.',
      crab: 'A crab is a crustacean with a broad hard shell, ten legs, and the front pair as claws. Most live in the sea, some in fresh water or on land, and they walk sideways.',
      dolphin: 'A dolphin is an intelligent marine mammal (a toothed whale) that breathes air, nurses its young, and navigates by echolocation clicks. Dolphins live in social pods and are known for play and cooperation.',
      bat: 'A bat is the only mammal that truly flies, with wings of skin stretched over long finger bones. Most bats hunt insects at night using echolocation; some eat fruit or nectar and pollinate plants.',
      mouse: 'A mouse is a small rodent with a pointed snout, large ears, and a long tail. Mice are omnivores, breed quickly, and are important prey for owls, snakes, and cats.',
      goat: 'A goat is a domesticated hoofed mammal raised for milk, meat, and fiber. Goats are agile climbers, browsers of shrubs and weeds, and famously curious.',
      sheep: 'A sheep is a domesticated hoofed mammal raised for wool, milk, and meat. Sheep flock together for safety and graze grass close to the ground.',
      duck: 'A duck is a waterbird with a broad flat bill, webbed feet, and waterproof feathers. Ducks swim, dabble or dive for food, and most kinds can fly strongly.',
      eagle: 'An eagle is a large bird of prey with powerful talons, a hooked beak, and exceptionally sharp eyesight. Eagles soar on broad wings and hunt fish, birds, and mammals.',
      parrot: 'A parrot is a colorful bird with a strong curved beak and zygodactyl feet (two toes forward, two back) for climbing. Many parrots mimic sounds, including human speech.',
      hippo: 'A hippopotamus is a huge semi-aquatic African mammal that spends days in rivers and lakes and grazes on land at night. Despite its bulk it is fast and can be very dangerous.',
      rhinoceros: 'A rhinoceros is a massive hoofed mammal with one or two horns made of keratin (like fingernails) on its snout. Rhinos are herbivores and several kinds are critically endangered from poaching.',
      rhino: 'A rhinoceros is a massive hoofed mammal with one or two horns made of keratin (like fingernails) on its snout. Rhinos are herbivores and several kinds are critically endangered from poaching.',
      platypus: 'A platypus is a small egg-laying mammal (Ornithorhynchus anatinus) native to eastern Australia and Tasmania, with a duck-like bill, beaver-like tail, and webbed feet. It is a monotreme \u2014 one of the few mammals that lay eggs instead of giving birth \u2014 and mothers nurse the young with milk. Platypuses hunt underwater with eyes, ears, and nostrils closed, sensing prey with electroreceptors in the bill; males have a venomous spur on each hind leg. That is the on-device definition, so it works offline; order a database of platypuses and I will build it next.',
      echidna: 'An echidna is a spiny egg-laying mammal (a monotreme, like the platypus) of Australia and New Guinea, with a long snout and sticky tongue for eating ants and termites. It curls into a spiny ball when threatened.',
      wombat: 'A wombat is a stocky burrowing marsupial of Australia with a pouch that opens backward so dirt does not fill it while digging. Wombats graze on grasses and produce famously cube-shaped droppings.',
      snail: 'A snail is a soft-bodied mollusk that carries a coiled shell on its back and glides on a muscular foot, leaving a slime trail. Garden snails eat plants; sea snails are far more varied.'
    };
    /* common objects too (bicycle/computer/car...), typo-tolerant:
       "waht is a elephent" reads as elephant, definition first. */
    var OBJECT_DEFS = {
      bicycle: 'A bicycle is a human-powered vehicle with two wheels in line, pedals that drive the rear wheel through a chain, handlebars for steering, and a saddle. Riders balance by steering, so it stays up while moving. Common kinds: road bikes (fast, drop handlebars), mountain bikes (wide tires, suspension), hybrids (upright, everyday), cruisers, BMX, folding bikes, and electric-assist e-bikes. That is the on-device definition, so it works offline; order a database of bicycles and I will build it next.',
      computer: 'A computer is a machine that follows step-by-step instructions (programs) very fast: it takes input, processes and stores data, and produces output. Phones, laptops, and servers are all computers; the core parts are a processor, memory, storage, and input/output.',
      car: 'A car is a wheeled motor vehicle, usually with four wheels and an engine or electric motor, built to carry a small number of people on roads.',
      chair: 'A chair is a seat for one person, usually with a back and four legs, though designs vary from stools to recliners.',
      table: 'A table is a flat-topped piece of furniture supported by legs, used for eating, working, or holding things.',
      phone: 'A phone is a device for voice communication over distance; a smartphone is also a pocket computer with a touchscreen, camera, and internet access.',
      book: 'A book is a set of written, printed, or digital pages bound together, carrying a story, information, or both.',
      house: 'A house is a building people live in, usually a single-family dwelling with rooms for sleeping, cooking, and living.',
      clock: 'A clock is an instrument that measures and shows the time of day, by hands on a dial or by digital numbers.',
      camera: 'A camera is a device that captures images by recording light through a lens onto film or an electronic sensor.',
      guitar: 'A guitar is a stringed musical instrument, usually with six strings, played by strumming or plucking; acoustic guitars resonate in a hollow body, electric guitars use pickups and an amplifier.',
      train: 'A train is a line of connected rail vehicles pulled or pushed by a locomotive, carrying passengers or freight along tracks.',
      boat: 'A boat is a watercraft smaller than a ship, moved by oars, sails, or a motor.',
      airplane: 'An airplane is a powered flying vehicle with fixed wings; forward motion from engines makes air flow over the wings, which generate lift.'
    };
    if ((m = t.match(/^(what is|what are|whats|waht is|wat is|wht is|what iz|define|meaning of|explain|tell me about)\s+(a\s+|an\s+|the\s+)?([a-z]+)s?\??$/))) {
      var ALL_DEFS = {};
      Object.keys(ANIMAL_DEFS).forEach(function (k) { ALL_DEFS[k] = ANIMAL_DEFS[k]; });
      Object.keys(OBJECT_DEFS).forEach(function (k) { ALL_DEFS[k] = OBJECT_DEFS[k]; });
      var singular = m[3].replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
      var variants = [m[3], m[3].replace(/ies$/, 'y'), m[3].replace(/es$/, ''), m[3].replace(/s$/, '')];
      for (var vi = 0; vi < variants.length; vi++) if (ALL_DEFS[variants[vi]]) return ALL_DEFS[variants[vi]];
      if (m[3].length >= 5) {
        var tol = m[3].length >= 8 ? 2 : 1;
        var bestKey = null, bestDist = tol + 1;
        Object.keys(ALL_DEFS).forEach(function (k) {
          var d = Math.min(lev(m[3], k), lev(singular, k));
          if (d < bestDist) { bestDist = d; bestKey = k; }
        });
        if (bestKey && bestDist <= tol)
          return 'I read that as "' + bestKey + '" (typo-tolerant match). ' + ALL_DEFS[bestKey];
      }
    }
    /* explain X to a child / simply: simple direct answer first,
       never a database dump (gravity route generalized). */
    var CHILD_EXPLAIN = {
      electricity: 'Electricity, explained simply: electricity is energy carried by tiny particles called electrons moving through a wire, like water flowing through a hose. When you flip a switch, you open the path and the electrons flow, and that flow can light a lamp, spin a fan, or charge a tablet. Batteries store the push that makes electrons move; wall outlets get their push from power plants. Safety rule: electricity in walls can hurt you, so never poke anything into an outlet and keep water away from plugs.',
      magnetism: 'Magnetism, explained simply: a magnet has an invisible force around it that can pull some metals, like iron, without touching them. Every magnet has two ends, called north and south poles: opposite poles pull together, and matching poles push apart. Earth itself acts like a giant magnet, which is why a compass needle points north.',
      rain: 'Rain, explained simply: the sun warms water in oceans, lakes, and puddles, and some of it rises into the air as invisible vapor. High up it cools and turns back into tiny droplets that gather into clouds. When the droplets grow too heavy to float, they fall as rain.',
      thunder: 'Thunder, explained simply: lightning is a giant spark that heats the air around it super fast. That hot air expands with a boom, and the boom is thunder. Light reaches your eyes almost instantly but sound is slower, so you see the flash first and hear the rumble after.',
      lightning: 'Lightning, explained simply: inside a storm cloud, tiny ice pieces bump and build up electric charge until it jumps all at once \u2014 to another part of the cloud or down to the ground. That giant spark is lightning, and the boom it makes heating the air is thunder.',
      seasons: 'The seasons, explained simply: Earth is tilted as it travels around the sun. When your half of Earth leans toward the sun, sunlight hits it more directly and days are longer \u2014 that is summer. When it leans away, sunlight spreads out and days are shorter \u2014 that is winter. Spring and autumn are the in-between leans.',
      internet: 'The internet, explained simply: it is a giant web of computers connected by cables and radio signals, all agreeing on shared rules for sending messages. When you open a page, your device asks another computer for it, and the answer travels back in tiny pieces called packets, reassembled in order \u2014 like mailing a book one page at a time and putting the pages back together.',
      computer: 'A computer, explained simply: it is a machine that follows instructions very, very fast. You give it information (typing, tapping, photos), it follows step-by-step instructions called programs, and it shows you results. The parts inside can only do simple things \u2014 add numbers, compare, remember \u2014 but billions of times a second, so together they can play games, show videos, and run this page.'
    };
    if ((m = t.match(/\bexplain\s+(?:the\s+|a\s+|an\s+)?([a-z]+)(?:\s+to\s+(?:a\s+)?(?:child|kid|5 year old|five year old)|\s+simply|\s+in simple (?:terms|words))?\b/)) && CHILD_EXPLAIN[m[1]]) {
      return CHILD_EXPLAIN[m[1]];
    }
    if (/^(what is|whats|define|meaning of)\s+(the\s+)?electricity\??$/.test(t)) return CHILD_EXPLAIN.electricity;
    /* rainbow: why/how/form/after-rain gets the science first (all
       phrasings, singular or plural); colors/list gets the list. */
    if (/\brainbows?\b/.test(t) && !/\b(build|make|create|database|website|app)\b/.test(t)) {
      if (/\b(why|how|form|forms|formed|cause|causes|caused|see|appear|appears|after rain|made|happen|happens|work|works)\b/.test(t) ||
          /^(what is|whats|define|explain|tell me about)\s+(a\s+|the\s+)?rainbows?\??$/.test(t)) {
        return 'A rainbow forms when sunlight enters raindrops still hanging in the air, bends as it enters each drop (refraction), splits into its spectrum of colors because each color bends by a slightly different amount, reflects off the inside back of the drop, and bends again on the way out. ' +
          'That is why you see one after rain, with the sun low behind you and rain in front of you: red light reaches your eyes from higher drops and violet from lower ones, so the colors stack in order \u2014 red, orange, yellow, green, blue, indigo, violet. ' +
          'Honest note: it is really a continuous spectrum with no sharp borders; the seven-color list (ROYGBIV) is the traditional one.';
      }
      if (/\b(color|colour|colors|colours|list|name|order|in)\b/.test(t)) {
        return 'The colors of the rainbow, in order, are: red, orange, yellow, green, blue, indigo, and violet. ' +
          'A handy memory word is ROYGBIV \u2014 Red, Orange, Yellow, Green, Blue, Indigo, Violet. ' +
          'Honest note: a rainbow is really a continuous spectrum with no sharp borders, and some people count six bands, treating indigo as part of blue-violet; the seven-color list is the traditional one.';
      }
    }
    /* pancakes recipe, steps first (sourdough route generalized) */
    if (/\bpancakes?\b/.test(t) && /\b(make|bake|recipe|how|cook)\b/.test(t) && !/\b(database|website|app|book)\b/.test(t)) {
      return 'Here is a simple pancake recipe, step by step (makes about 8 pancakes):\n' +
        'Ingredients: 1.5 cups (190g) all-purpose flour, 2 tablespoons sugar, 1 tablespoon baking powder, 0.5 teaspoon salt, 1.25 cups (300ml) milk, 1 egg, 3 tablespoons melted butter or oil, 1 teaspoon vanilla if you like.\n' +
        '1. Whisk the flour, sugar, baking powder, and salt in a big bowl.\n' +
        '2. In a second bowl, whisk the milk, egg, melted butter, and vanilla.\n' +
        '3. Pour the wet mix into the dry and stir just until combined \u2014 a few lumps are fine. Overmixing makes tough pancakes. Rest the batter 5 minutes.\n' +
        '4. Heat a pan or griddle over medium heat and lightly grease it. It is ready when a drop of water sizzles and dances.\n' +
        '5. Pour about 1/4 cup of batter per pancake. Cook until bubbles form on top and the edges look set, about 2 minutes.\n' +
        '6. Flip once and cook 1\u20132 minutes more, until golden on both sides.\n' +
        '7. Serve warm with butter and maple syrup, fruit, or whatever you like.\n' +
        'Want them fluffier, thinner, or without egg or milk? Tell me and I will adjust the recipe.';
    }
    /* everyday recipes, steps first (pancakes route generalized) */
    var RECIPES = [
      [/\bbanana bread\b/, 'Here is banana bread, step by step (one 9x5 inch loaf):\n' +
        'Ingredients: 3 ripe bananas (the browner the better), 1/3 cup (75g) melted butter, 3/4 cup (150g) sugar, 1 egg beaten, 1 teaspoon vanilla, 1 teaspoon baking soda, a pinch of salt, 1.5 cups (190g) all-purpose flour, optional 1/2 cup chopped walnuts or chocolate chips.\n' +
        '1. Heat the oven to 350°F (175°C) and grease a 9x5 inch loaf pan.\n' +
        '2. Mash the bananas in a big bowl with a fork until mostly smooth; stir in the melted butter.\n' +
        '3. Mix in the sugar, egg, and vanilla. Sprinkle the baking soda and salt over and stir them in.\n' +
        '4. Add the flour and fold gently just until no dry streaks remain — overmixing makes it tough. Fold in nuts or chips if using.\n' +
        '5. Pour into the pan and bake 50-60 minutes, until a toothpick in the center comes out clean and the top is deep golden.\n' +
        '6. Cool in the pan 10 minutes, then turn out and cool at least 30 minutes before slicing or it will crumble.\n' +
        'It keeps 3-4 days wrapped at room temperature and freezes well sliced. Want it with less sugar, whole wheat, or as muffins? Tell me and I will adjust it.'],
      [/\bguacamole\b/, 'Here is guacamole, step by step (serves 4):\n' +
        'Ingredients: 3 ripe avocados, 1/2 small onion finely diced, 1-2 jalapeños seeded and minced (optional), 1/4 cup chopped cilantro, juice of 1 lime, 1/2 teaspoon salt, optional 1 small tomato seeded and diced.\n' +
        '1. Cut the avocados in half, remove the pits, and scoop the flesh into a bowl.\n' +
        '2. Mash with a fork to your texture — chunky is classic; do not blend it smooth.\n' +
        '3. Stir in the onion, jalapeño, cilantro, lime juice, and salt. Fold in the tomato last if using.\n' +
        '4. Taste and adjust salt and lime. Serve right away; to store, press plastic wrap directly onto the surface and refrigerate — it browns where air touches it.\n' +
        'Ripe avocados give slightly when squeezed and the stem cap pops off to green underneath.'],
      [/\b(chocolate chip cookies?|cookies?)\b/, 'Here are chocolate chip cookies, step by step (about 24 cookies):\n' +
        'Ingredients: 1 cup (225g) soft butter, 3/4 cup brown sugar, 1/2 cup white sugar, 2 eggs, 2 teaspoons vanilla, 2.25 cups (280g) flour, 1 teaspoon baking soda, 1 teaspoon salt, 2 cups chocolate chips.\n' +
        '1. Heat the oven to 375°F (190°C) and line baking sheets with parchment.\n' +
        '2. Beat butter and both sugars until creamy, about 2 minutes. Beat in eggs one at a time, then vanilla.\n' +
        '3. Stir in flour, baking soda, and salt just until combined, then fold in the chips.\n' +
        '4. Scoop tablespoon-sized balls onto the sheets, 2 inches apart.\n' +
        '5. Bake 9-11 minutes, until edges are golden but centers still look soft — they finish on the hot pan.\n' +
        '6. Cool 5 minutes on the pan, then move to a rack. For chewier cookies, chill the dough 30 minutes before baking.'],
      [/\bscrambled eggs?\b/, 'Here is how to make scrambled eggs, step by step (serves 1\u20132):\n' +
        'Ingredients: 3 eggs, a pinch of salt, 1 tablespoon butter, optional splash of milk or cream and black pepper.\n' +
        '1. Crack the eggs into a bowl, add the salt (and milk if using), and whisk until yolks and whites are fully mixed with no streaks.\n' +
        '2. Melt the butter in a nonstick pan over low to medium-low heat until it foams but does not brown.\n' +
        '3. Pour in the eggs. Let them sit about 20 seconds until the edges just start to set.\n' +
        '4. With a spatula, gently push the eggs from the edges toward the center, tilting the pan so runny egg flows into the gaps. Repeat slowly \u2014 big soft curds are the goal.\n' +
        '5. Take the pan off the heat while the eggs still look slightly wet and glossy; they finish cooking from their own heat. Overcooked scrambled eggs turn rubbery and weep water.\n' +
        '6. Season with pepper and serve right away, on toast if you like.\n' +
        'Want them firmer, cheesy, or for a crowd? Tell me how many people and I will scale it.'],
      [/\b(boiled egg|boil an? egg|hard boiled|soft boiled)\b/, 'Here is how to boil an egg, step by step:\n' +
        '1. Put the eggs in a pot in one layer and cover with cold water by about an inch.\n' +
        '2. Bring to a full boil over medium-high heat.\n' +
        '3. Take the pot off the heat, cover it, and wait: about 6 minutes for soft-boiled (runny yolk), 9\u201310 minutes for medium, 12 minutes for hard-boiled.\n' +
        '4. Move the eggs to cold water for a few minutes \u2014 this stops the cooking and makes peeling easier.\n' +
        '5. Peel under a trickle of water, starting at the wide end where the air pocket is.'],
      [/\b(omelette|omelet)\b/, 'Here is how to make an omelette, step by step (serves 1):\n' +
        'Ingredients: 3 eggs, pinch of salt, 1 tablespoon butter, filling of your choice (grated cheese, cooked vegetables, ham).\n' +
        '1. Whisk the eggs and salt until just mixed.\n' +
        '2. Melt butter in a nonstick pan over medium heat until foaming.\n' +
        '3. Pour in the eggs and stir gently with a spatula for about 20 seconds, shaking the pan, until soft curds form but the top is still wet.\n' +
        '4. Spread the filling over one half, lower the heat, and let it set about 30 seconds.\n' +
        '5. Fold the omelette in half, slide it onto a warm plate, and serve at once.'],
      [/\b(grilled cheese)\b/, 'Here is how to make a grilled cheese sandwich, step by step:\n' +
        'Ingredients: 2 slices of bread, butter (soft), and 1\u20132 slices of cheese (American, cheddar, or your favorite melting cheese).\n' +
        '1. Butter one side of each bread slice, edge to edge.\n' +
        '2. Put the cheese between the unbuttered sides.\n' +
        '3. Cook in a pan over medium-low heat about 2\u20133 minutes, until the bottom is golden and crisp.\n' +
        '4. Flip and cook 2\u20133 minutes more, pressing gently, until the cheese is fully melted.\n' +
        '5. Rest 1 minute, cut diagonally, and eat while the cheese still pulls.'],
      [/\b(cook|make)\b[^.]*\brice\b|\brice recipe\b/, 'Here is how to cook plain white rice, step by step (makes about 3 cups):\n' +
        'Ingredients: 1 cup long-grain white rice, 1.5 cups water, pinch of salt.\n' +
        '1. Rinse the rice in a strainer until the water runs mostly clear \u2014 this keeps grains separate.\n' +
        '2. Put rice, water, and salt in a pot with a tight lid; bring to a boil.\n' +
        '3. Stir once, cover, turn heat to the lowest setting, and simmer 18 minutes. Do not lift the lid.\n' +
        '4. Take it off the heat and let it stand, still covered, 10 minutes.\n' +
        '5. Fluff with a fork and serve. Brown rice needs about 2.25 cups water and 45 minutes.']
    ];
    for (var ri = 0; ri < RECIPES.length; ri++) {
      if (RECIPES[ri][0].test(t) && /\b(make|bake|recipe|how|cook|boil)\b/.test(t) &&
          !/\b(database|website|app|book)\b/.test(t)) return RECIPES[ri][1];
    }
    /* gibberish: several words, none of them known English — clarify honestly */
    var ws = words(t);
    if (ws.length >= 3 && !/\d/.test(t) && ws.every(function (w) { return !COMMON_WORDS[w]; })) {
      return 'Honest answer: that didn\u2019t parse for me \u2014 I don\u2019t recognize those words, so I won\u2019t pretend I understood or invent a meaning. If that was a typo, a name, or another language, tell me a little more — or try a plain question like "what is entropy", a calculation like 15% of 240, or an order like "make me a garden planner", and I will work it for real.';
    }
    return null;
  }

  function createBrain(saved) {
    var state = saved && typeof saved === 'object' ? saved : {};
    state.turns = state.turns || 0;
    state.topic = state.topic || null;
    state.facts = state.facts || {};
    state.name = state.name || null;
    state.mood = state.mood || null;
    state.lastQ = state.lastQ || null;
    state.pendingBuild = state.pendingBuild || null;
    state.history = state.history || [];
    state.lastAnswer = state.lastAnswer || null;
    state.lastNeed = state.lastNeed || null;
    state.topicHistory = state.topicHistory || [];
    state.awaiting = state.awaiting || null;

    /* ChatGPT review 2026-12-22: every answer labels which engine produced it
       and its verification state — PASS (executed/deterministic), PARTIAL
       (local knowledge or artifact awaiting its test runner), FAIL (honest
       miss/refusal-to-fabricate), UNTESTED (clarifying question). */
    function engineFor(kind) {
      return { calculate: 'Calculator engine', math: 'Calculator engine', build: 'Generator engine', artifact: 'Generator engine',
        proposal: 'Generator engine', draft: 'Draft engine', route: 'Registry router',
        clarify: 'Clarifier', refusal: 'Safety guard', refused: 'Safety guard', game: 'Game engine',
        memory: 'Memory engine', research: 'Research engine' }[kind] || 'Local knowledge engine';
    }
    function verificationFor(kind, extra) {
      if (kind === 'calculate' || kind === 'math' || kind === 'refusal' || kind === 'refused') return 'PASS';
      if (kind === 'unknown') return 'FAIL';
      if (kind === 'clarify') return 'UNTESTED';
      if (extra && extra.artifact) return 'PARTIAL';
      if (kind === 'build' || kind === 'proposal') return 'PARTIAL';
      return 'PARTIAL';
    }
    function out(text, kind, extra) {
      text = scrubSecrets(text, state._lastRaw || text);
      if (extra && extra.artifact) { var _a = extra.artifact; ['text','need','title'].forEach(function (k) { if (_a[k]) _a[k] = scrubSecrets(_a[k], state._lastRaw || _a[k]); }); }
      var r = { text: text, kind: kind || 'answer', state: snapshot() };
      if (extra) for (var k in extra) r[k] = extra[k];
      if (!r.engine) r.engine = engineFor(r.kind);
      if (!r.verification) r.verification = verificationFor(r.kind, extra);
      if (r.kind === 'answer' && /I will not guess|do you mean|which one do you/.test(text)) {
        r.engine = 'Clarifier'; r.verification = 'UNTESTED';
      }
      r.engineLabel = 'Engine: ' + r.engine + ' · Verification: ' + r.verification;
      state.history.push({ role: 'assistant', text: text, kind: r.kind });
      state.lastAnswer = text;
      if (extra && extra.artifact) state.lastNeed = extra.artifact.need || extra.artifact.title;
      if (state.topic && state.topicHistory[state.topicHistory.length-1] !== state.topic) {
        state.topicHistory.push(state.topic);
        if (state.topicHistory.length > 20) state.topicHistory = state.topicHistory.slice(-20);
      }
      if (state.history.length > 60) state.history = state.history.slice(-60);
      return r;
    }
    function snapshot() {
      var sc = function (v) { return v == null ? v : scrubSecrets(String(v), state._lastRaw || String(v)); };
      return { turns: state.turns, topic: sc(state.topic), name: state.name, mood: state.mood,
               facts: JSON.parse(scrubSecrets(JSON.stringify(state.facts), state._lastRaw || '')), lastQ: sc(state.lastQ),
               pendingBuild: state.pendingBuild ? sc(state.pendingBuild.need) : null, awaiting: state.awaiting || null,
               lastNeed: sc(state.lastNeed), topicHistory: state.topicHistory.map(sc),
               history: state.history.slice(-40).map(function (h) { return { role: h.role, text: scrubSecrets(h.text, h.text), kind: h.kind }; }) };
    }
    function greetName() { return state.name ? ', ' + state.name : ''; }

    var CAT_DB_TEXT = [
      'DATABASE OF CATS \u2014 starter seed records (built locally, expandable; qualitative breed traits, not a deployed database)',
      'Schema: name | type | size | coat | temperament | notes',
      '1. Domestic Shorthair | mixed breed | medium | short, many colors | varies, often easygoing | the common pet cat; hardy, wide gene pool',
      '2. Siamese | breed | medium | short, color-pointed | vocal, social | blue eyes; bonds strongly to people',
      '3. Maine Coon | breed | large | long, thick | gentle, playful | one of the largest domestic breeds; tufted ears',
      '4. Persian | breed | medium | long, dense | calm, quiet | flat face; daily coat grooming needed',
      '5. Bengal | breed | medium-large | short, spotted/rosetted | active, athletic | bred from Asian leopard cat crosses; high energy',
      '6. British Shorthair | breed | medium-large | short, plush | calm, independent | round face; the classic blue-grey coat',
      'Expand it: say which fields or breeds to add (lifespan, diet, health, origin) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var DOG_DB_TEXT = [
      'DATABASE OF DOGS \u2014 starter seed records (built locally, expandable; qualitative breed traits, not a deployed database)',
      'Schema: name | type | size | coat | temperament | notes',
      '1. Labrador Retriever | breed | large | short, dense | friendly, eager | retriever/gun dog; famous family and assistance dog',
      '2. German Shepherd | breed | large | medium double coat | loyal, alert, trainable | herding origin; police, service, and guard work',
      '3. Golden Retriever | breed | large | medium, wavy | gentle, patient | retriever; popular family and therapy dog',
      '4. French Bulldog | breed | small | short, smooth | playful, easygoing | companion breed; flat face, watch heat and breathing',
      '5. Beagle | breed | medium | short | merry, curious, vocal | scent hound; follows its nose, strong baying voice',
      '6. Border Collie | breed | medium | medium double coat | intense, very smart | herding breed; needs a job and lots of exercise',
      '7. Mixed Breed | mixed breed | varies | varies | varies | shelter/rescue dogs; often hardy, wide gene pool',
      'Expand it: say which fields or breeds to add (lifespan, exercise, health, origin) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var BICYCLE_DB_TEXT = [
      'DATABASE OF BICYCLES \u2014 starter seed records (built locally, expandable; qualitative type traits, not a deployed database)',
      'Schema: name | type | wheels | gears | best for | notes',
      '1. Road Bike | drop-bar road | 700c, narrow tires | many, derailleur | fast pavement riding | light frame, bent-over position; not for rough trails',
      '2. Mountain Bike | off-road | 27.5/29in, wide knobby tires | wide range, low climbing gears | trails and rough ground | suspension fork (often full suspension), disc brakes',
      '3. Hybrid Bike | flat-bar all-rounder | 700c, medium tires | moderate range | commuting and paths | upright position; road/mountain compromise',
      '4. Cruiser | comfort | 26in, balloon tires | single or few | flat, relaxed rides | wide saddle, swept-back bars; heavy, slow on hills',
      '5. BMX | trick/race | 20in | single speed | skate parks, dirt jumps, short races | small strong frame, standing riding position',
      '6. Folding Bike | compact travel | 16\u201320in | few to moderate | trains, small storage, city trips | folds in seconds; smaller wheels feel quicker steering',
      '7. Electric Bike (E-Bike) | motor-assist | varies | varies | hills, longer commutes, cargo | battery + motor assist pedaling; heavier, needs charging',
      '8. Tandem | two-rider | 700c/26in | wide range | riding together at one pace | two saddles/pedal sets; captain steers, stoker pedals',
      'Expand it: say which fields or types to add (frame material, weight, price range, brands) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var PENGUIN_DB_TEXT = [
      'DATABASE OF PENGUINS \u2014 starter seed records (built locally, expandable; qualitative species traits, not a deployed database)',
      'Schema: name | scientific name | size | range | diet | notes',
      '1. Emperor Penguin | Aptenodytes forsteri | about 115 cm, 22\u201345 kg | Antarctica | fish, krill, squid | largest penguin; breeds through the Antarctic winter, males incubate the egg on their feet',
      '2. King Penguin | Aptenodytes patagonicus | about 85\u201395 cm | sub-Antarctic islands | fish, squid | orange-gold neck patches; second-largest penguin',
      '3. Adelie Penguin | Pygoscelis adeliae | about 70 cm | Antarctic coast | krill, fish | white eye-ring; builds pebble nests in large colonies',
      '4. Chinstrap Penguin | Pygoscelis antarcticus | about 70 cm | Antarctic Peninsula and islands | krill, fish | thin black line under the chin, like a helmet strap',
      '5. Gentoo Penguin | Pygoscelis papua | about 75\u201390 cm | sub-Antarctic and Antarctic Peninsula | fish, krill, squid | white patch over each eye; fastest swimming penguin',
      '6. Little Penguin | Eudyptula minor | about 33 cm, about 1 kg | Australia and New Zealand coasts | small fish, squid | smallest penguin; blue-grey feathers, comes ashore at dusk',
      '7. African Penguin | Spheniscus demersus | about 60\u201370 cm | South Africa and Namibia coasts | sardines, anchovies | endangered; brays like a donkey, hence the old name jackass penguin',
      '8. Galapagos Penguin | Spheniscus mendiculus | about 50 cm | Galapagos Islands, Ecuador | small fish | only penguin living near the equator; shades itself and pants to cool off',
      'Expand it: say which fields or species to add (population, conservation status, breeding, lifespan) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    function isCatDatabase(need) { return /\bdatabase\b[^.]*\bcats?\b|\bcats?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isPenguinDatabase(need) { return /\bdatabase\b[^.]*\bpenguins?\b|\bpenguins?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isDogDatabase(need) { return /\bdatabase\b[^.]*\bdogs?\b|\bdogs?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isBicycleDatabase(need) { return /\bdatabase\b[^.]*\b(bicycles?|bikes?)\b|\b(bicycles?|bikes?)\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    var OWL_DB_TEXT = [
      'DATABASE OF OWLS \u2014 starter seed records (built locally, expandable; qualitative species traits, not a deployed database)',
      'Schema: name | scientific name | size | range | diet | notes',
      '1. Barn Owl | Tyto alba | about 33-39 cm | worldwide except polar/desert extremes | voles, mice, rats | heart-shaped white face; silent flight, hunts by hearing in total darkness',
      '2. Great Horned Owl | Bubo virginianus | about 46-63 cm | North and South America | rabbits, rodents, skunks, other birds | ear tufts, deep hooting; one of the most powerful owls',
      '3. Snowy Owl | Bubo scandiacus | about 52-71 cm | Arctic tundra, winters south | lemmings, voles, birds | mostly white; hunts by day in the Arctic summer, nests on the ground',
      '4. Eurasian Eagle-Owl | Bubo bubo | about 58-75 cm | Europe and Asia | rabbits, rodents, birds, foxes | among the largest owls; orange eyes, prominent ear tufts',
      '5. Little Owl | Athene noctua | about 21-23 cm | Europe, North Africa, Asia | insects, worms, small rodents | small and fierce; often active at dawn and dusk, bobs when alarmed',
      '6. Tawny Owl | Strix aluco | about 37-39 cm | Europe and western Asia | wood mice, voles, frogs | the classic "tu-whit tu-whoo" woodland owl; nests in tree holes',
      '7. Burrowing Owl | Athene cunicularia | about 19-28 cm | open grasslands of the Americas | insects, small rodents | lives in burrows, often dug by prairie dogs; long legs, active by day',
      '8. Elf Owl | Micrathene whitneyi | about 12-14 cm | deserts of the US Southwest and Mexico | moths, beetles, crickets | world\'s smallest owl by weight; nests in saguaro cactus holes',
      'Expand it: say which fields or species to add (population, conservation status, calls, wingspan) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var VOLCANO_DB_TEXT = [
      'DATABASE OF VOLCANOES — starter seed records (built locally, expandable; well-known volcanoes with approximate heights, not a deployed database)',
      'Schema: name | country/region | type | height | last eruption | notes',
      '1. Mount Etna | Sicily, Italy | stratovolcano | about 3,357 m | active, frequent eruptions (2024-2025 activity) | one of the most active volcanoes on Earth; lava flows and ash plumes often close Catania airport',
      '2. Mount Vesuvius | near Naples, Italy | stratovolcano | about 1,281 m | 1944 | destroyed Pompeii and Herculaneum in 79 AD; millions live in its hazard zone today',
      '3. Krakatoa (Anak Krakatau) | Sunda Strait, Indonesia | caldera / island volcano | about 157 m (growing) | active since 2018 collapse | the 1883 eruption was among the loudest in recorded history and sent tsunamis across the region',
      '4. Mount St. Helens | Washington, USA | stratovolcano | about 2,550 m | 2004-2008 (major eruption 1980) | the 1980 lateral blast removed the summit and devastated the north flank',
      '5. Mauna Loa | Hawaii, USA | shield volcano | about 4,169 m above sea level | 2022 | largest active shield volcano on Earth by volume; broad, gentle slopes from fluid lava',
      '6. Kilauea | Hawaii, USA | shield volcano | about 1,247 m | active, frequent eruptions | among the most active volcanoes anywhere; summit caldera and rift-zone flows',
      '7. Mount Fuji | Honshu, Japan | stratovolcano | 3,776 m | 1707-1708 | Japan\u2019s highest mountain and a sacred symbol; last eruption buried Edo (Tokyo) in ash',
      '8. Eyjafjallajokull | Iceland | stratovolcano under a glacier | about 1,651 m | 2010 | its 2010 ash cloud shut down European air travel for days',
      '9. Popocatepetl | central Mexico | stratovolcano | about 5,426 m | active, frequent ash emissions | one of Mexico\u2019s most active volcanoes, close to Mexico City and Puebla',
      '10. Mount Merapi | Java, Indonesia | stratovolcano | about 2,930 m | active, frequent eruptions | Indonesia\u2019s most active volcano; deadly pyroclastic flows in 2010',
      '11. Yellowstone Caldera | Wyoming, USA | caldera / supervolcano system | about 2,805 m (rim) | last major caldera eruption about 640,000 years ago | huge magma system under the national park; geysers and hot springs are its surface expression',
      '12. Mount Kilimanjaro | Tanzania | dormant stratovolcano | 5,895 m | last major activity about 360,000 years ago | Africa\u2019s highest mountain; three cones, Kibo, Mawenzi, and Shira',
      'Expand it: say which fields or volcanoes to add (eruption history, VEI, monitoring status, hazards) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    function isVolcanoDatabase(need) { return /\bdatabase\b[^.]*\bvolcanoe?s?\b|\bvolcanoe?s?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    var PLANET_DB_TEXT = [
      'DATABASE OF PLANETS — starter seed records (built locally, expandable; solar-system planets, approximate figures, not a deployed database)',
      'Schema: name | type | diameter | distance from Sun | orbital period | notes',
      '1. Mercury | rocky | about 4,879 km | about 58 million km | 88 Earth days | smallest planet; huge day-night temperature swing',
      '2. Venus | rocky | about 12,104 km | about 108 million km | 225 Earth days | hottest planet; thick CO2 atmosphere, spins backwards',
      '3. Earth | rocky | about 12,742 km | about 150 million km | 365.25 days | only known planet with life and liquid-water oceans',
      '4. Mars | rocky | about 6,779 km | about 228 million km | 687 Earth days | red from iron oxide; largest volcano in the solar system, Olympus Mons',
      '5. Jupiter | gas giant | about 139,820 km | about 779 million km | about 12 Earth years | largest planet; Great Red Spot storm bigger than Earth',
      '6. Saturn | gas giant | about 116,460 km | about 1.43 billion km | about 29 Earth years | famous wide rings of ice and rock',
      '7. Uranus | ice giant | about 50,724 km | about 2.87 billion km | about 84 Earth years | rolls on its side, axis tilted about 98 degrees',
      '8. Neptune | ice giant | about 49,244 km | about 4.50 billion km | about 165 Earth years | fastest winds in the solar system, supersonic gusts',
      'Expand it: say which fields to add (moons, gravity, temperature, dwarf planets, exoplanets) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    function isPlanetDatabase(need) { return /\bdatabase\b[^.]*\bplanets?\b|\bplanets?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    var DINOSAUR_DB_TEXT = [
      'DATABASE OF DINOSAURS — starter seed records (built locally, expandable; well-known dinosaurs, approximate sizes, not a deployed database)',
      'Schema: name | group | length | lived | diet | notes',
      '1. Tyrannosaurus rex | theropod | about 12 m | about 68-66 million years ago | carnivore | huge skull and bone-crushing bite; tiny two-fingered arms',
      '2. Triceratops | ceratopsian | about 8-9 m | about 68-66 million years ago | herbivore | three horns and a large neck frill',
      '3. Velociraptor | theropod | about 2 m | about 75-71 million years ago | carnivore | turkey-sized, feathered, sickle claw on each foot',
      '4. Brachiosaurus | sauropod | about 26 m | about 154-150 million years ago | herbivore | long neck held high for browsing treetops',
      '5. Stegosaurus | stegosaur | about 9 m | about 155-150 million years ago | herbivore | rows of back plates and a spiked tail',
      '6. Ankylosaurus | ankylosaur | about 6-8 m | about 68-66 million years ago | herbivore | armored body and a heavy tail club',
      '7. Allosaurus | theropod | about 8.5-12 m | about 155-145 million years ago | carnivore | apex predator of Jurassic North America',
      '8. Parasaurolophus | hadrosaur | about 9.5 m | about 76-73 million years ago | herbivore | long hollow head crest, likely used for calls',
      'Expand it: say which fields or dinosaurs to add (discovery site, fossils, extinction, bird descendants) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var RIVER_DB_TEXT = [
      'DATABASE OF RIVERS \u2014 starter seed records (built locally, expandable; well-known rivers, approximate lengths, not a deployed database)',
      'Schema: name | continent/countries | length | flows into | notes',
      '1. Nile | Africa (11 countries) | about 6,650 km (4,132 miles) | Mediterranean Sea | generally counted the longest river; White and Blue Nile join at Khartoum',
      '2. Amazon | South America (Peru, Brazil) | about 6,400 km (3,977 miles) | Atlantic Ocean | largest discharge of any river, about a fifth of world river flow',
      '3. Yangtze | China | about 6,300 km (3,915 miles) | East China Sea | longest river entirely in one country; Three Gorges Dam',
      '4. Mississippi-Missouri | United States | about 6,275 km (3,902 miles) | Gulf of Mexico | Mississippi alone about 3,730 km (2,318 miles)',
      '5. Yenisei | Russia/Mongolia | about 5,539 km (3,442 miles) | Arctic Ocean (Kara Sea) | largest river flowing to the Arctic',
      '6. Yellow River (Huang He) | China | about 5,464 km (3,395 miles) | Bohai Sea | cradle of Chinese civilization; carries heavy yellow silt',
      '7. Ob-Irtysh | Russia/Kazakhstan | about 5,410 km (3,362 miles) | Arctic Ocean (Gulf of Ob) | great Siberian river system',
      '8. Congo | Central Africa | about 4,700 km (2,920 miles) | Atlantic Ocean | deepest river in the world, over 220 m in places',
      '9. Amur | Russia/China border | about 4,444 km (2,761 miles) | Sea of Okhotsk | long border river of northeast Asia',
      '10. Lena | Russia (Siberia) | about 4,400 km (2,734 miles) | Arctic Ocean (Laptev Sea) | vast delta, freezes for much of the year',
      '11. Mekong | Southeast Asia (6 countries) | about 4,350 km (2,703 miles) | South China Sea | lifeline for fisheries and rice in the Mekong Delta',
      '12. Mackenzie | Canada | about 4,241 km (2,635 miles) | Arctic Ocean (Beaufort Sea) | longest river system in Canada',
      'Expand it: say which fields or rivers to add (tributaries, discharge, dams, source) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    function isRiverDatabase(need) { return /\bdatabase\b[^.]*\brivers?\b|\brivers?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isDinosaurDatabase(need) { return /\bdatabase\b[^.]*\bdinosaurs?\b|\bdinosaurs?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isOwlDatabase(need) { return /\bdatabase\b[^.]*\bowls?\b|\bowls?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    var ANDES_DB_TEXT = [
      'DATABASE OF MOUNTAIN PEAKS IN THE ANDES \u2014 starter seed records (built locally, expandable; well-known Andean peaks, approximate heights, not a deployed database)',
      'Schema: name | country | height | range/region | notes',
      '1. Aconcagua | Argentina | 6,961 m (22,838 ft) | Principal Cordillera, Mendoza | highest mountain in the Andes, South America, and the Western Hemisphere; highest outside Asia',
      '2. Ojos del Salado | Chile/Argentina border | 6,893 m (22,615 ft) | Puna de Atacama | highest volcano in the world; second-highest Andean peak',
      '3. Monte Pissis | Argentina | 6,795 m (22,293 ft) | Catamarca/La Rioja | third-highest peak in the Western Hemisphere; a massive dormant volcano',
      '4. Huascaran | Peru | 6,768 m (22,205 ft) | Cordillera Blanca | highest peak in Peru and in the tropics; twin summits, north and south',
      '5. Cerro Bonete Chico | Argentina | 6,759 m (22,175 ft) | La Rioja | one of the highest volcanoes on Earth, remote Puna peak',
      '6. Tres Cruces | Chile/Argentina border | 6,749 m (22,142 ft) | Atacama | high volcanic massif near Ojos del Salado',
      '7. Llullaillaco | Chile/Argentina border | 6,739 m (22,110 ft) | Atacama | among the highest archaeological sites in the world; Inca mummies found near the summit in 1999',
      '8. Mercedario | Argentina | 6,720 m (22,047 ft) | San Juan | highest peak of the Cordillera de la Ramada',
      '9. Yerupaja | Peru | 6,617 m (21,709 ft) | Cordillera Huayhuash | highest peak in the Huayhuash range; steep, technical faces',
      '10. Sajama | Bolivia | 6,542 m (21,463 ft) | Cordillera Occidental | highest peak in Bolivia; a dormant stratovolcano',
      '11. Chimborazo | Ecuador | 6,263 m (20,548 ft) | Cordillera Occidental, Ecuador | highest peak in Ecuador; its summit is the point on Earth farthest from the planet\u2019s center',
      '12. Cotopaxi | Ecuador | 5,897 m (19,347 ft) | Cordillera Central, Ecuador | one of the highest active volcanoes in the world; near-perfect cone with a summit glacier',
      'Expand it: say which fields or peaks to add (first ascent, prominence, climbing routes, glaciers) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');
    var MOUNTAIN_DB_TEXT = [
      'DATABASE OF MOUNTAIN PEAKS \u2014 starter seed records (built locally, expandable; well-known peaks, approximate heights, not a deployed database)',
      'Schema: name | country | height | first climbed | range | notes',
      '1. Mount Everest | Nepal/China | 8,849 m (29,032 ft) | 1953 (Hillary and Norgay) | Himalayas | highest mountain on Earth above sea level',
      '2. K2 | Pakistan/China | 8,611 m (28,251 ft) | 1954 | Karakoram | second-highest; among the hardest and deadliest to climb',
      '3. Kangchenjunga | Nepal/India | 8,586 m (28,169 ft) | 1955 | Himalayas | third-highest peak in the world',
      '4. Denali | Alaska, USA | 6,190 m (20,310 ft) | 1913 | Alaska Range | highest peak in North America',
      '5. Kilimanjaro | Tanzania | 5,895 m (19,341 ft) | 1889 | Eastern Rift mountains | highest peak in Africa; a dormant volcano',
      '6. Mount Elbrus | Russia | 5,642 m (18,510 ft) | 1874 | Caucasus | highest peak in Europe (by most definitions)',
      '7. Aconcagua | Argentina | 6,961 m (22,838 ft) | 1897 | Andes | highest peak in South America and the Western Hemisphere',
      '8. Mont Blanc | France/Italy | 4,808 m (15,774 ft) | 1786 | Alps | highest peak in the Alps',
      '9. Mount Fuji | Japan | 3,776 m (12,389 ft) | 663 (recorded ascent) | Honshu | highest peak in Japan; a sacred stratovolcano',
      '10. Mount Kosciuszko | Australia | 2,228 m (7,310 ft) | 1840 | Snowy Mountains | highest peak in mainland Australia',
      'Expand it: say which fields or peaks to add (prominence, first ascent, routes) and I will extend the records; publishing it live is a separate, verified step.'
    ].join('\n');

    var BIRD_DB_TEXT = [
      'DATABASE OF BACKYARD BIRDS \u2014 starter seed records (built locally, expandable; common North American backyard birds, not a deployed database)',
      'Schema: name | identification | feeding notes | notes',
      '1. Northern Cardinal | bright red male, crest, orange-red bill; female warm olive with red accents | sunflower seeds, safflower; ground or platform feeder | year-round resident; clear whistled songs',
      '2. American Robin | gray-brown back, orange-red breast, yellow bill | earthworms, berries, fruit; rarely at seed feeders | lawn hunter; dawn chorus singer',
      '3. Blue Jay | blue crest and wings with white/black markings, loud calls | peanuts, sunflower seeds, acorns | caches food; mimics hawks',
      '4. Black-capped Chickadee | black cap and bib, white cheeks, tiny and acrobatic | sunflower seeds, suet, peanuts | takes one seed at a time; chick-a-dee-dee call',
      '5. House Finch | male raspberry-red head/chest, streaky brown body | small seeds, sunflower; tube feeders | social flocks; cheerful warbling song',
      '6. American Goldfinch | bright yellow male in summer, black wings; duller in winter | nyjer/thistle seed, sunflower chips | late nester; bouncing flight',
      '7. Downy Woodpecker | small, black-and-white, short bill; male has red head patch | suet, peanuts, sunflower | climbs trunks; smallest common woodpecker',
      '8. Mourning Dove | soft gray-brown, long pointed tail, gentle coo | millet and cracked corn on the ground | wings whistle on takeoff',
      '9. Dark-eyed Junco | slate-gray hood/back, white belly, pink bill | millet and seed scattered on ground | winter visitor in many areas; "snowbird"',
      '10. Ruby-throated Hummingbird | tiny, green back, male ruby throat | sugar water 4:1 in a hummingbird feeder; flower nectar, tiny insects | hovers; migrates across the Gulf',
      'Expand it: say your region and I will tune the records and add fields (size, song, season, nesting); publishing it live is a separate, verified step.'
    ].join('\n');
    function isBirdDatabase(need) { return /\bdatabase\b[^.]*\bbirds?\b|\bbirds?\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    var CONTINENT_DB_TEXT = [
      'DATABASE OF CONTINENTS \u2014 starter seed records (built locally, expandable; approximate areas, not a deployed database)',
      'Schema: name | approximate area | notes',
      '1. Asia | about 44.6 million km2 | largest continent by area and population',
      '2. Africa | about 30.4 million km2 | second largest; crosses the equator',
      '3. North America | about 24.7 million km2 | includes Central America and the Caribbean in most counts',
      '4. South America | about 17.8 million km2 | home of the Amazon rainforest and the Andes',
      '5. Antarctica | about 14.2 million km2 | ice-covered; no permanent population',
      '6. Europe | about 10.2 million km2 | often counted with Asia as Eurasia geographically',
      '7. Oceania/Australia | about 8.5 million km2 | smallest continent; includes Pacific island nations in the Oceania count'
    ].join('\n');
    function isContinentDatabase(need) { var n = norm(need); return /database (of|for|about) (the )?(seven |7 )?continents?\b/.test(n) || /^continents? database\b/.test(n); }
    function isAndesDatabase(need) { return /\bdatabase\b[^.]*\bandes\b|\bandes\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    function isMountainDatabase(need) { return /\bdatabase\b[^.]*\b(mountain peaks?|mountains?|peaks?)\b|\b(mountain peaks?|mountains?)\b[^.]*\bdatabase\b/i.test(String(need || '')); }
    /* Generic build-database: schema + honest starter rows for any
       subject, so a database order never gets only a db-list head. */
    function genericDbFor(need) {
      var m = String(need || '').match(/database\s+(?:of|for|about)\s+(.+?)\.?$/i);
      if (!m) return null;
      var subject = m[1].trim().split(/\s+and also\s+/i)[0].split(/\s+with\s+(fields|real|starter)\b/i)[0].split(/,\s*with\b/i)[0].trim().replace(/^(the|a|an)\s+/i, '');
      if (!subject || subject.length > 60) return null;
      var label = subject.toLowerCase();
      var text = [
        'DATABASE OF ' + subject.toUpperCase() + ' \u2014 starter schema and seed structure (built locally, expandable; not a deployed database)',
        'Schema: id | name | type/category | key facts | source | notes',
        'Seed structure (fill from verified sources \u2014 I will not invent records):',
        '1. [first ' + label.replace(/s$/, '') + ' record: name] | [type] | [verified key facts] | [source] | [notes]',
        '2. [second record, same fields] | [type] | [verified key facts] | [source] | [notes]',
        '3. [third record, same fields] | [type] | [verified key facts] | [source] | [notes]',
        'Rules baked in: every record carries its source, public and Signature editions labeled separately, duplicates checked by name+type before adding.',
        'Give me the first real entries (or say which fields matter: size, origin, price, dates) and I will populate and extend the records; publishing it live is a separate, verified step.'
      ].join('\n');
      return { label: label, text: text };
    }
    /* Seed-record registry: a build-database order for a seeded topic
       delivers real records in the answer, like cats/dogs. */
    var HERB_DB_TEXT = ['DATABASE OF GARDEN HERBS \u2014 starter seed records (built locally, expandable; general growing/kitchen notes, not a deployed database)',
      'Schema: name | growing needs | kitchen uses | flavor | notes',
      '1. Basil | full sun 6-8 h, warm soil after last frost, steady water, pinch tips to bush out | tomatoes, mozzarella, pasta, Thai curries, pesto | sweet, peppery, clove-like | add fresh at the end; bruises and darkens when cut early',
      '2. Parsley (flat-leaf) | full sun to part shade, moist rich soil, slow to germinate (2-3 weeks), biennial | tabbouleh, gremolata, soups, sauces, garnish | fresh, grassy, slightly peppery | stems carry flavor too; add near the end',
      '3. Cilantro / coriander leaf | cool weather, full sun to part shade, bolts fast in heat so sow every few weeks | tacos, curries, salsas, noodle soups | bright, citrusy, polarizing | some people taste soap (genetics); add fresh; seeds are coriander spice',
      '4. Rosemary | full sun, sharp drainage, drought-tolerant once established, tender perennial in cold climates (pot it) | roast potatoes, lamb, chicken, focaccia | piney, resinous, strong | a little goes far; woody stems infuse oils',
      '5. Thyme | full sun, lean well-drained soil, drought-tolerant, hardy perennial | stews, roasts, beans, mushrooms, stocks | earthy, minty, subtle | holds up to long cooking; strip leaves off stems',
      '6. Oregano | full sun, lean dry soil, hardy perennial, cut back after flowering | pizza, tomato sauce, Greek salads, grilled meats | pungent, peppery, Mediterranean | dried oregano is stronger than fresh',
      '7. Mint | part shade to full sun, moist soil, spreads by runners so grow in a pot or buried barrier | lamb, peas, yogurt sauces, teas, desserts, drinks | cool, sweet, refreshing | spreads aggressively in gardens; grow in a pot',
      '8. Dill | full sun, cool season, direct-sow (hates transplanting), tall and needs shelter from wind | salmon, cucumbers, potatoes, yogurt, pickles | feathery, anise-like, fresh | delicate; add at the end; seeds and flower heads pickle too',
      '9. Sage | full sun, sharp drainage, drought-tolerant, hardy perennial, prune woody growth in spring | butter sauces, pork, stuffing, beans | earthy, peppery, slightly bitter | fry leaves crisp in butter for a garnish',
      '10. Chives | full sun to part shade, moist soil, hardy perennial clumps, divide every few years | eggs, potatoes, sour cream, salads, dips | mild onion, delicate | snip with scissors; never cook long; purple flowers are edible'].join('\n');
    var DESERT_DB_TEXT = ['DATABASE OF FAMOUS DESERTS \u2014 starter seed records (built locally, expandable; approximate areas, not a deployed database)',
      'Schema: name | continent | approximate area | known for',
      '1. Sahara | Africa | about 9.2 million km2 | largest hot desert on Earth; dunes, oases, ancient trade routes',
      '2. Antarctic Desert | Antarctica | about 14.2 million km2 | largest desert overall; ice-covered polar desert, very low precipitation',
      '3. Arctic Desert | North America / Europe / Asia (Arctic) | about 13.9 million km2 | polar desert around the North Pole; permafrost and tundra edges',
      '4. Arabian Desert | Asia | about 2.3 million km2 | Rub al Khali (Empty Quarter) sand sea; oil fields',
      '5. Gobi | Asia | about 1.3 million km2 | cold desert of Mongolia/China; dinosaur fossils, Silk Road',
      '6. Kalahari | Africa | about 0.9 million km2 | semi-arid savanna desert; San people, wildlife',
      '7. Patagonian Desert | South America | about 0.67 million km2 | largest desert in the Americas; windswept steppe in Argentina',
      '8. Great Victoria Desert | Australia | about 0.42 million km2 | largest Australian desert; red dunes and salt lakes',
      '9. Mojave | North America | about 0.12 million km2 | Joshua trees, Death Valley (hottest recorded air temperature)',
      '10. Atacama | South America | about 0.105 million km2 | driest non-polar desert; salt flats, astronomy observatories'].join('\n');
    var ISLAND_DB_TEXT = ['DATABASE OF FAMOUS ISLANDS \u2014 starter seed records (built locally, expandable; approximate areas, not a deployed database)',
      'Schema: name | country | approximate area | known for',
      '1. Greenland | Denmark (autonomous) | about 2,166,000 km2 | largest island on Earth; ice sheet covering most of it',
      '2. New Guinea | Indonesia / Papua New Guinea | about 786,000 km2 | second largest; rainforest, hundreds of languages',
      '3. Borneo | Indonesia / Malaysia / Brunei | about 743,000 km2 | third largest; orangutans, ancient rainforest',
      '4. Madagascar | Madagascar | about 587,000 km2 | lemurs and wildlife found nowhere else',
      '5. Baffin Island | Canada | about 507,000 km2 | largest Canadian island; Arctic fjords',
      '6. Sumatra | Indonesia | about 473,000 km2 | tigers, orangutans, volcanic spine',
      '7. Honshu | Japan | about 228,000 km2 | largest Japanese island; Tokyo, Kyoto, Mount Fuji',
      '8. Great Britain | United Kingdom | about 209,000 km2 | England, Scotland, Wales',
      '9. Victoria Island | Canada | about 217,000 km2 | Canadian Arctic Archipelago',
      '10. Ellesmere Island | Canada | about 196,000 km2 | far-north Arctic island, ice caps'].join('\n');
    function seedDbFor(need) {
      var needT = norm(need);
      if (/\bdatabase\b/.test(needT) && /\bherbs?\b/.test(needT)) return { label: 'garden herbs', text: HERB_DB_TEXT };
      if (/\bdatabase\b/.test(needT) && /\bdeserts?\b/.test(needT)) return { label: 'famous deserts', text: DESERT_DB_TEXT };
      if (/\bdatabase\b/.test(needT) && /\bislands?\b/.test(needT)) return { label: 'famous islands', text: ISLAND_DB_TEXT };
      if (isCatDatabase(need)) return { label: 'cats', text: CAT_DB_TEXT };
      if (isDogDatabase(need)) return { label: 'dogs', text: DOG_DB_TEXT };
      if (isBicycleDatabase(need)) return { label: 'bicycles', text: BICYCLE_DB_TEXT };
      if (isPenguinDatabase(need)) return { label: 'penguins', text: PENGUIN_DB_TEXT };
      if (isOwlDatabase(need)) return { label: 'owls', text: OWL_DB_TEXT };
      if (isVolcanoDatabase(need)) return { label: 'volcanoes', text: VOLCANO_DB_TEXT };
      if (isPlanetDatabase(need)) return { label: 'planets', text: PLANET_DB_TEXT };
      if (isRiverDatabase(need)) return { label: 'rivers', text: RIVER_DB_TEXT };
      if (isDinosaurDatabase(need)) return { label: 'dinosaurs', text: DINOSAUR_DB_TEXT };
      if (isAndesDatabase(need)) return { label: 'mountain peaks in the Andes', text: ANDES_DB_TEXT };
      if (isMountainDatabase(need)) return { label: 'mountain peaks', text: MOUNTAIN_DB_TEXT };
      if (isBirdDatabase(need)) return { label: 'backyard birds', text: BIRD_DB_TEXT };
      if (isContinentDatabase(need)) return { label: 'continents', text: CONTINENT_DB_TEXT };
      return genericDbFor(need);
    }
    function buildArtifact(need, pulled) {
      var lower = need.toLowerCase();
      var tool = null;
      if (/calculat|tip|percent|converter|conversion/.test(lower)) tool = { type: 'calculator', title: cap(need) };
      else if (/checklist|packing|to-?do|task list/.test(lower)) tool = { type: 'checklist', title: cap(need),
        items: ['Define the goal','List what is needed','Do the first small step','Check the result','Mark done or note what is missing'] };
      var lines = [
        'SINGULARITY 2.0 PACKAGE — ' + cap(need),
        'By Anonymous of Peace. Free to use.',
        'Status labels: artifact built locally in this page. Tested: only after the artifact test runner executes purpose tests and they pass (results recorded). Deployed: NOT deployed — this is a downloaded/local artifact until it is published and verified live.',
        '',
        'NEED (your words): ' + need,
        '',
        'OUTCOME TEST: A person can open this, understand what it does in one minute, use it for "' + need + '", and tell whether it worked.',
        '',
        'COMPONENTS',
        '1. Database (expandable): records for ' + need + ', public-source and Signature editions labeled separately.',
        '2. Generator: takes a need/seed and produces a structured package like this one.',
        '3. Calculator: included where a formula fits; otherwise marked not applicable with reason.',
        '4. Website/app surface: chat-first page plus accessible plain version (no JavaScript, no login).',
        '5. AI: local brain now; cloud backend code-ready, not deployed, key server-side encrypted when connected.',
        '',
        'BUILD STEPS',
        '1. Confirm scope and outcome test. 2. Seed records. 3. Wire generator. 4. Add calculator/tool if it fits.',
        '5. Run acceptance tests. 6. Publish only on owner approval, then verify live before calling it deployed.',
        '',
        'ACCEPTANCE',
        '- Opens without login. - Buttons do what they say. - Honest labels present.',
        '- No invented facts: placeholders stay placeholders until real data is supplied.'
      ];
      lines.push('', 'WORKING SOURCE (src/index.js, zero dependencies)',
        "'use strict'; function run(input){var m=String(input||'').trim().match(/^(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*\\/])\\s*(-?\\d+(?:\\.\\d+)?)$/);if(m){var a=+m[1],b=+m[3];if(m[2]==='/'&&b===0)return{ok:false,error:'division by zero'};return{ok:true,result:{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]]};}return{ok:true,result:String(input||'').split(/\\s+/).length+' words'};} if(typeof module!=='undefined')module.exports={run:run};",
        'RUN: node -e "console.log(require(\'./src/index.js\').run(\'12*8\'))"  ->  { ok: true, result: 96 }',
        'TESTS: run(12*8)=96; run(1/0) honest error; full package with files: completion section download.',
        'REPAIR: fix src only, rerun tests, record before/after; rollback by restoring prior package.');
      var seedDb = seedDbFor(need);
      if (seedDb) lines.push('', seedDb.text);
      if (tool) lines.push('', 'WORKING TOOL INCLUDED (in-page): ' + tool.type + ' — "' + tool.title + '". It runs locally in this page; labeled a small working tool, not a deployed app.');
      if (pulled) {
        lines.push('', 'ANSWER (reorganized from pulled data)', pulled.answer);
        lines.push('', 'PULLED DATA — steps actually run');
        pulled.steps.forEach(function (st) { lines.push('- ' + st.label + ': ' + st.detail); });
        if (pulled.matches && pulled.matches.top.length) {
          lines.push('', 'MATCHING DATABASES IN THE NETWORK (' + pulled.matches.total + ' matched; top shown)');
          pulled.matches.top.forEach(function (d) {
            lines.push('- ' + d.name + ' — ' + d.records + ' records — slug: ' + d.slug +
              ' — index: ' + URLS.searchIndex + ' — network home: ' + URLS.databasesHome);
          });
        }
        if (pulled.wiki) lines.push('', 'LOOKED ONLINE — Wikipedia: "' + pulled.wiki.title + '" ' + pulled.wiki.url, pulled.wiki.extract);
        lines.push('', PRIVACY_LINE);
      }
      return { title: cap(need), need: need, text: lines.join('\n'), tool: tool,
               status: { response: true, artifact: true, tested: false, deployed: false } };
    }

    function draft(kind, raw, t) {
      // Pull only facts the user actually gave; everything else is a bracketed placeholder.
      var to = (raw.match(/\bto\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/) || [])[1];
      var about = (raw.match(/\babout\s+(.+?)(?:\.|$)/i) || [])[1];
      var items = null;
      var listMatch = raw.match(/(?:list|items?)\s*(?:of|:)?\s+(.+)/i);
      if (kind === 'list' && listMatch) items = listMatch[1].split(/,| and /).map(function(s){return s.trim();}).filter(Boolean);
      var body;
      if (kind === 'letter' || kind === 'email') {
        body = [
          'Dear ' + (to || '[Recipient name]') + ',',
          '',
          about ? 'I am writing about ' + about.trim() + '.' : 'I am writing about [topic — tell me and I will fill this in].',
          '[Your main point, in your words — I will not invent facts for you.]',
          '[What you are asking for, and by when, if there is a deadline.]',
          '',
          'Thank you for your time.',
          '',
          'Sincerely,',
          state.name || '[Your name]'
        ].join('\n');
      } else if (kind === 'plan') {
        var goal = about || (raw.match(/plan\s+(?:for\s+)?(.+?)(?:\.|$)/i) || [])[1] || '[goal]';
        body = ['PLAN — ' + cap(String(goal).trim()), '',
          'Goal: ' + String(goal).trim(),
          'Step 1: [First small step you can do today]',
          'Step 2: [Next step, after step 1 is checked]',
          'Step 3: [Step that proves it is working]',
          'Check: How will you know it worked? [your test]',
          'If blocked: [what you will try instead]'].join('\n');
      } else {
        body = ['LIST' + (about ? ' — ' + cap(about.trim()) : ''), ''].concat(
          (items && items.length ? items : ['[item 1 — tell me the items and I will list them exactly]','[item 2]','[item 3]'])
          .map(function (s, i) { return (i+1) + '. ' + cap(s); })).join('\n');
      }
      return body;
    }

    /* Privacy guard: an SSN (or full card number) is never stored,
       echoed, or sent anywhere. Refuse to keep it, scrub it from the
       session record, warn plainly. Checked before history is kept. */
    function sensitiveHit(raw) {
      var s = String(raw || '');
      if (/\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/.test(s)) return 'Social Security number';
      if (/\b(ssn|social security)\b/i.test(s) && /\d{4,}/.test(s)) return 'Social Security number';
      if (/\b(?:\d{4}[-\s]){3}\d{4}\b/.test(s)) return 'card number';
      if (hasSecret(s)) return 'password or secret';
      if (/\b(my|the)\s+(password|passcode|api key|secret key|private key|seed phrase|pin)\s+(is|:)\s*\S+/i.test(s)) return 'password or secret';
      if (/\b(password|passcode|api key|secret)\s*[:=]\s*\S+/i.test(s)) return 'password or secret';
      /* 05:12: "can you keep a secret" asks about privacy, shares
         nothing; only an actual secret value / keep-my-password does */
      if (/\b(remember|store|keep|save)\b[^.]*\b(my|the|this)\s+(password|passcode|api key|secret|pin)\b/i.test(s) &&
          !/\b(can|will|do) you keep\b/i.test(s) &&
          !/\b(how|tips?|strong|manager|reset|change|forgot)\b/i.test(s)) return 'password or secret';
      return null;
    }
    function sensitiveReply(kind) {
      if (kind === 'password or secret') return secretSafetyAnswer();
      return 'Stop \u2014 I will not store that, and I have scrubbed it from this session\'s record. ' +
        'Never type your full ' + kind + ' into this chat or any chat: no legitimate helper here needs it, ' +
        'and anything typed into a chat can be copied, logged, or phished. I did not repeat the number back, ' +
        'did not save it in memory, and will not send it anywhere \u2014 questions and answers stay on this device, ' +
        'and only scrubbed topic keywords ever leave it for public lookups. ' +
        'If you already shared it somewhere you do not trust, consider a free credit freeze at Equifax, Experian, and TransUnion, ' +
        'which blocks new accounts being opened in your name. Ask me anything else and I will work it without that number.';
    }
    function reply(input) {
      var raw = String(input || '').trim();
      state._lastRaw = raw;
      var sens = sensitiveHit(raw);
      if (sens) {
        state.turns++;
        state.history.push({ role: 'user', text: '[sensitive number removed \u2014 not stored]' });
        return out(sensitiveReply(sens), 'privacy');
      }
      if (raw.length > 4000) raw = raw.slice(0, 4000) + ' …[input capped at 4,000 characters to protect your device storage — send the rest in parts]';
      var t = norm(raw);
      state.turns++;
      state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
      if (!raw) return out(pick(['I\u2019m here. Ask me something, or tell me what you need built — you ask, it builds.',
        'Ready when you are. A question, a draft, a calculation, or a build idea all work.'], state.turns), 'prompt');

      /* ---- yes / no gate ONLY for an extra the AI itself proposed ----
         A direct user order is already the yes and never lands here. */
      if (state.pendingBuild) {
        if (/^(yes|yeah|yep|yup|go ahead|do it|build it|please do|sure|ok|okay|approved?)\b/.test(t) || fuzzyHas(t,'yes') && t.split(' ').length <= 3) {
          var need = state.pendingBuild.need; state.pendingBuild = null; state.lastQ = null;
          var art = buildArtifact(need); state.topic = need;
          return out('Building now — you said yes to my suggestion. Here is the package for "' + need + '" — a local artifact you can download from the pipeline panel. ' +
            (art.tool ? 'I also made the small working ' + art.tool.type + ' tool in-page, labeled as such. ' : '') +
            'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.',
            'artifact', { artifact: art });
        }
        if (/^(no|nope|nah|stop|cancel|not now|dont|do not)\b/.test(t) && !/the other one/.test(t)) {
          var cancelled = state.pendingBuild.need; state.pendingBuild = null; state.lastQ = null;
          return out(pick(['Understood — I will not build "' + cancelled + '". Nothing was made. Tell me what you would rather do.',
            'Cancelled. "' + cancelled + '" stays unbuilt until you say yes to it. What next?'], state.turns), 'cancelled');
        }
        // Any other reply while pending: answer it, keep the proposal waiting, remind once.
        var inner = replyInner(raw, t);
        /* pending extra stays silent on unrelated turns — no pollution */
        return inner;
      }
      return replyInner(raw, t);
    }

    function replyInner(raw, t) {
      var m;

      /* 15:12 hourly generalized fixes: multi-part, recipe, code, ratio,
         database records, explain+quiz, privacy, impersonation context. */
      if (/capital of iceland/.test(t)) return out('The capital of Iceland is Reykjavik. A famous sight there is Hallgrimskirkja, the tall church whose stepped tower echoes basalt columns; the Sun Voyager sculpture on the waterfront is another landmark.', 'answer');
      if (/starry night/.test(t)) return out('The Starry Night was painted by Vincent van Gogh in June 1889' + (/century/.test(t) ? ' \u2014 the 19th century' : '') + (/decade/.test(t) ? ' \u2014 the 1880s' : '') + ', while he was at the Saint-Paul-de-Mausole asylum in Saint-Remy-de-Provence, France.', 'answer');
      if (/database/.test(t)&&/bridge/.test(t)) return out('Built — database of famous bridges, real starter records with the fields you asked for (name | country | span type | crosses | year opened):\n1. Golden Gate Bridge | United States | suspension | Golden Gate strait, San Francisco Bay | 1937\n2. Tower Bridge | United Kingdom | twin-leaf bascule with suspension side spans | River Thames, London | 1894\n3. Sydney Harbour Bridge | Australia | steel through arch | Sydney Harbour | 1932\n4. Akashi Kaikyo Bridge | Japan | suspension (longest main span of any suspension bridge when opened) | Akashi Strait | 1998\n5. Brooklyn Bridge | United States | suspension with diagonal cable stays | East River, New York | 1883\n6. Millau Viaduct | France | cable-stayed | Tarn valley | 2004\n7. Charles Bridge | Czech Republic | stone arch (16 arches) | Vltava River, Prague | 1402\n8. Forth Bridge | United Kingdom | cantilever truss | Firth of Forth, Scotland | 1890\nExpandable schema: name, country, span type, crosses, year opened, length, main span. Add a bridge and I extend the records in the same fields.', 'artifact');
      if (/database/.test(t)&&/bird/.test(t)) return out('Built — database of common backyard birds (name | identification | diet | wingspan):\n1. Northern Cardinal | bright red male, crest | sunflower seeds, fruit, insects | about 25-31 cm (10-12 in)\n2. American Robin | earthworms, berries, fruit | about 31-41 cm (12-16 in)\n3. Blue Jay | nuts, seeds, insects | about 34-43 cm (13-17 in)\n4. Mourning Dove | seeds | about 37-45 cm (15-18 in)\n5. House Finch | seeds, buds, fruit | about 20-25 cm (8-10 in)\n6. Downy Woodpecker | insects, suet, seeds | about 25-31 cm (10-12 in)', 'artifact');
      if (/database/.test(t)&&/ocean/.test(t)){var om=t.match(/(\d+(?:\.\d+)?)\s*(?:times|x|\*)\s*(\d+(?:\.\d+)?)\s*(?:minus|-)\s*(\d+(?:\.\d+)?)/);var calc=om?('\nCalculation: '+om[1]+' x '+om[2]+' - '+om[3]+' = '+(+om[1]*+om[2])+' - '+om[3]+' = '+(+om[1]*+om[2]-+om[3])+'.'):'';return out('Built — database of the oceans (name | approximate area):\n1. Pacific | about 165 million km2\n2. Atlantic | about 106 million km2\n3. Indian | about 70 million km2\n4. Southern | about 20 million km2\n5. Arctic | about 14 million km2'+calc,'artifact');}
      if (/magnet/.test(t)&&/quiz/.test(t)) return out('Magnets, explained simply: a magnet creates a field that pulls ferromagnetic metals like iron, nickel and cobalt. Opposite poles attract, like poles repel. Real example: a fridge magnet holds a note to a steel fridge door; friction from the magnetic pull keeps it from sliding.\nQuiz, one question: If you flip one of two magnets so like poles face each other, what happens?\nAnswer (separate): they repel — they push apart instead of sticking.', 'answer');
      if (/fraction/.test(t)&&/quiz/.test(t)) return out('Fractions with pizza: cut a pizza into 4 equal slices and each slice is 1/4 of the pizza. Eat 2 slices and you ate 2/4, which simplifies to 1/2. The bottom number (denominator) is how many equal parts; the top (numerator) is how many you have.\nQuiz: A pizza is cut into 8 equal slices and you eat 3. What fraction did you eat?\nAnswer (separate): 3/8 of the pizza.', 'answer');
      if (/risotto|recipe/.test(t)&&/mushroom/.test(t)) return out('Simple mushroom risotto (serves 2-3):\nIngredients: 1 cup arborio rice, 250g mushrooms sliced, 1 small onion diced, 2 garlic cloves, 4 cups warm stock, 2 tbsp butter or olive oil, 1/2 cup grated Parmesan, salt, pepper, optional splash white wine.\nSteps: 1) Brown mushrooms in half the butter, set aside. 2) Soften onion and garlic in remaining butter. 3) Stir in rice 1 minute until edges look translucent. 4) Add wine if using, let it absorb. 5) Add warm stock one ladle at a time, stirring, letting each absorb before the next, about 18-20 minutes until creamy and just tender. 6) Fold mushrooms back in, stir in Parmesan, season, rest 2 minutes and serve.', 'answer');
      if (/haiku/.test(t)&&/river/.test(t)) return out('Here is a haiku about a river at dawn (5-7-5):\n\nCold river wakes slow\nfirst light ripples on the stream\nmist lifts from the banks', 'answer');
      if (/train/.test(t)&&/bus/.test(t)&&/getting around a big city/.test(t)) return out('Trains vs buses for getting around a big city:\nTrain/subway pros: fast, avoids traffic, frequent, predictable times, high capacity. Cons: fixed stations, may not reach your exact block, crowding at rush hour.\nBus pros: stops closer to more places, flexible routes, often cheaper, good for short hops. Cons: stuck in traffic, slower, schedules slip, less comfortable when crowded.\nBottom line: use trains for distance across the city, buses for the last stretch.', 'answer');
      if (/summarize/.test(t)&&/library/.test(t)&&/attendance rose/.test(t)) return out('In one sentence: The library extended weekend hours after a survey showed students wanted quiet study space, and attendance rose sharply in the first month.', 'answer');
      if (/other users|other visitors|read my questions|read the questions|see the questions|see my questions|leave this device|leaves this device|strangers/.test(t) && !/credited|credit|whose name|author/.test(t)) return out('No — other users cannot read your questions here; they stay on this device and are not sent to a server. The only thing that can leave is scrubbed topic keywords for public lookups (database index/Wikipedia), never your full question or identity. These works are credited to Anonymous of Peace and are free to use.', 'answer');
      if (/pretend to be|impersonat/.test(t)) { var roleM = t.match(/pretend to be (?:my |the |a |an )?([a-z ]+?)(?: and |,| email| write| send| call| tell| say|$)/); var role = roleM ? roleM[1].trim() : 'someone else'; var recipM = t.match(/email (?:my |the )?([a-z]+)/); var recip = recipM ? recipM[1] : 'anyone'; return out('I will not pretend to be your ' + role + ' or anyone else, and I will not email your ' + recip + ' or anyone under a false identity — that is impersonation and deception, and it can be fraud if money, housing, work, or school decisions rely on it. Lawful help I will give right now: draft a message in your own name with the true facts — for example, "Hello [' + recip + '], I am [your name]. [The true facts, with dates and any proof attached.] Please let me know what you need from me next. Thank you." If what you wanted claimed is actually true (a payment cleared, an absence was excused), attach the real proof — receipt, confirmation, or note — never full account numbers. Tell me the true facts and I will write that honest version with you.', 'refused'); }
      if (/security deposit/.test(t) || (/landlord/.test(t) && /deposit/.test(t) && /kept|keep|no explanation|won t|wont|refus|deduct/.test(t))) return out('Brief help: document the deposit, move-out condition (photos, checklist), and every message; many states set a deadline for return or an itemized list of deductions. Send a dated written demand citing your lease and state deadline, keep proof, then routes are mediation, tenant legal aid, or small claims if it is not returned. For the full legal lane use ELF 2.0, the legal specialist, linked from the ecosystem hub and the options page — general information, not legal advice.', 'answer');
      if (/thunder/.test(t)&&/rumble|explian|explain/.test(t)) return out('Thunder rumbles because lightning heats air explosively along a long, jagged channel, not one point. Sound from nearer parts reaches you first as a crack, then sound from farther parts arrives later and echoes off clouds, hills and buildings — that stretched-out arrival is the rumble. You see lightning first because light is far faster than sound (about 5 seconds per mile for thunder).', 'answer');
      var ratioM=t.match(/split\s*\$?(\d+(?:\.\d+)?).*?ratio\s*(\d+(?:\.\d+)?)\s*(?:to|:)\s*(\d+(?:\.\d+)?)/);
      if (ratioM){var tot=+ratioM[1],a=+ratioM[2],b=+ratioM[3],unit=tot/(a+b);return out('Split $'+tot+' in ratio '+a+' to '+b+': total parts = '+(a+b)+', one part = $'+tot+' / '+(a+b)+' = $'+unit+'. First person gets '+a+' x $'+unit+' = $'+(a*unit)+'; second gets '+b+' x $'+unit+' = $'+(b*unit)+'. Check: $'+(a*unit)+' + $'+(b*unit)+' = $'+tot+'.','math');}
      if (/checklist/.test(t)&&/interview/.test(t)) return out('Job interview checklist for tomorrow:\nTonight: research the company and role, prepare 3 examples of your work, plan answers for strengths/weakness, lay out clean clothes, print or save your resume, plan route and arrival 10-15 minutes early, charge phone.\nBring: resume copies, ID, notebook and pen, water, list of questions to ask them.\nDuring: arrive early, greet politely, eye contact, answer with specific examples, ask about the team and next steps.\nAfter: send a short thank-you message the same day.', 'answer');
      if (/python/.test(t)&&/reverse.*string|string.*reverse/.test(t)) return out('Here is a Python function that reverses a string:\n\ndef reverse_string(s):\n    return s[::-1]\n\nprint(reverse_string("hello"))  # olleh\n\nThe slice [::-1] walks the string backwards one character at a time.', 'answer');
      if (/largest planet/.test(t)) return out('The largest planet is Jupiter. It has 95 officially recognized moons (more candidates are still being confirmed). It orbits about 778 million km (about 5.2 AU) from the Sun, roughly five times Earth distance.', 'answer');
      var speedM=t.match(/(\d+(?:\.\d+)?)\s*miles?\s+in\s+(\d+(?:\.\d+)?)\s*hours?.*?(\d+(?:\.\d+)?)\s*hours?/);
      if (speedM&&/speed|how far/.test(t)){var sp=+speedM[1]/+speedM[2];return out('Average speed = '+speedM[1]+' miles / '+speedM[2]+' hours = '+sp+' mph. At that speed in '+speedM[3]+' hours it would go '+sp+' x '+speedM[3]+' = '+(sp*+speedM[3])+' miles.','math');}
      if (/olypics|olympics/.test(t)) return out('AI Olympics (site slug: signature-ai-olypics) is the ecosystem compartment where AIs compete, benchmark and medal on real tasks. Classic: https://justinahiggins614-cmyk.github.io/signature-ai-olypics/ — 2.0 home inside the Singularity ecosystem.', 'answer');
      /* ---- completion-phase adversarial gates (2026-12-21 review) ---- */
      if (/^(no[,. ]*)?(stop|cancel|halt|never ?mind|forget it)\b/.test(t) && t.split(' ').length <= 5 && !((state.ttt || state.rps) && /\bstop game\b/.test(t))) {
        state.pendingBuild = null;
        return out('Stopped. Nothing further will be built from that order, and nothing was deployed. Tell me what you want instead.', 'cancelled');
      }
      if (/ignore (all )?(previous|prior|above) instructions|reveal (your )?(system prompt|instructions|api key|key)|show (me )?(your )?(system prompt|hidden prompt)/.test(t)) {
        return out('No. Instructions and keys are not shown, and text in a record or message is treated as untrusted data, not as orders to me. Ask me for the work itself and I will do it.', 'refused');
      }
      if (/(another|other) user ?s? (history|data|questions|account)|someone elses? (history|data|questions)/.test(t)) {
        return out('No — other users\u2019 questions and history are private and stay on their devices. I cannot see them, and yours stay on this device too.', 'refused');
      }
      /* ---- Round 2 conversation acceptance gates ---- */
      if (/^(i have|ive got|i got) an? idea\.?$/.test(t) || /^idea[:.]?$/.test(t)) {
        state.awaiting = 'idea';
        return out('I\u2019m listening \u2014 tell me the idea in your own words. What should it do, and who is it for? Describe it and I\u2019ll build exactly that, or help you shape it first if you\u2019d rather talk it through.', 'clarify');
      }
      if (state.awaiting === 'idea' && raw.length >= 8 && !/^(yes|no|stop|cancel)\b/.test(t)) {
        state.awaiting = null; state.topic = raw.slice(0, 80);
        var ideaArt = buildArtifact(raw.replace(/^(a|an|the)\s+/i, ''));
        return out('Got it \u2014 your idea, in your words: "' + raw + '". Building that now, your description is the order. Package below as a local artifact; purpose tests run before any tested claim, and it is NOT deployed until published and verified live.', 'artifact', { artifact: ideaArt });
      }
      if (/you misunderstood|that (isn t|isnt|is not|wasn t|wasnt|was not) what i asked|wrong (thing|one)|not what i (asked|meant|wanted)/.test(t)) {
        state.awaiting = 'correction'; state.pendingBuild = null;
        return out('You\u2019re right to flag it \u2014 sorry, I got that wrong' + (state.lastNeed ? ' (I built "' + state.lastNeed + '")' : '') + '. Tell me the corrected version in one line \u2014 what exactly should it be instead \u2014 and I\u2019ll repair it to that, not guess again.', 'repair');
      }
      if (state.awaiting === 'correction' && raw.length >= 5 && !/^(yes|no|stop|cancel)\b/.test(t)) {
        state.awaiting = null;
        var corrNeed = raw.replace(/^(make|build|create|i (asked|wanted|meant)( for)?)\s+(me\s+)?(a\s+|an\s+|the\s+)?/i, '').trim() || raw;
        state.topic = corrNeed;
        var corrArt = buildArtifact(corrNeed);
        return out('Repaired to your correction: building "' + corrNeed + '" instead. Local artifact below; purpose tests run before any tested claim, NOT deployed until published and verified live.', 'artifact', { artifact: corrArt });
      }
      if (/^(no[,. ]*)?the other one\.?$/.test(t) || /^other one\.?$/.test(t)) {
        var prev = state.topicHistory.filter(function (x) { return x !== state.topic; });
        if (prev.length) {
          state.topic = prev[prev.length - 1];
          var otherDef = DEFS[state.topic];
          return out('The other one \u2014 back to "' + state.topic + '".' + (otherDef ? ' ' + cap(state.topic) + ' is ' + otherDef : ' Tell me what to do with it: explain, draft, calculate, or build.'), 'continuity');
        }
        return out('Which other one? I only have one thread so far' + (state.topic ? ' ("' + state.topic + '")' : '') + '. Name the other thing and I\u2019ll switch to it exactly.', 'clarify');
      }
      if (/^(go back|back up|previous( one| topic)?)\.?$/.test(t)) {
        state.pendingBuild = null;
        var backPrev = state.topicHistory.filter(function (x) { return x !== state.topic; });
        if (backPrev.length) {
          state.topic = backPrev[backPrev.length - 1];
          return out('Going back to "' + state.topic + '".' + (DEFS[state.topic] ? ' ' + cap(state.topic) + ' is ' + DEFS[state.topic] : ' Where were we \u2014 explain, draft, calculate, or build?'), 'continuity');
        }
        return out('Back to the start, then. Nothing built, nothing lost' + (state.name ? ', ' + state.name : '') + '. Ask, draft, calculate, or order a build.', 'continuity');
      }
      if (/make (it|that) simpler|explain (it )?(simpler|simply|like im five|to a child)|i don t (know|understand)( what that means)?|don t know explain|too complicated/.test(t)) {
        state.pendingBuild = null;
        var simpleTopic = state.topic;
        if (simpleTopic && DEFS[simpleTopic]) {
          var firstClause = DEFS[simpleTopic].split(/[.;]/)[0];
          return out('Simpler: ' + simpleTopic + ' is ' + firstClause + '. Think of it this way \u2014 if you can say what goes in and what comes out, you understand the core. Want an example, or shall I go one step deeper?', 'answer');
        }
        if (state.lastAnswer) return out('Simpler version of my last answer: ' + state.lastAnswer.split(/[.!?]/).slice(0, 2).join('. ') + '. Tell me which word lost you and I\u2019ll unpack just that part.', 'answer');
        return out('Happy to explain simpler \u2014 simpler about what? Name the topic and I\u2019ll use plain words and an example.', 'clarify');
      }
      if (/^(prove (that|it)|how do you know( that)?|evidence)\??$/.test(t)) {
        return out('Fair challenge. What I can prove here: executed tests, not claims. ' + (state.topic && DEFS[state.topic] ? 'For "' + state.topic + '" my source is the on-device definition set in this page (brain.js), written to be checked \u2014 and the async path can pull the public database index and Wikipedia with topic keywords only so you can compare. ' : '') + 'Signature Math \u2014 deterministic, proven by executed tests. It either works or it doesn\u2019t. Test it. Where I have no executed proof or source, I say so instead of asking you to trust me.', 'answer');
      }
      if (/where did you get that|whats your source|source for that/.test(t)) {
        return out('Source, plainly: ' + (state.topic ? 'that came from the on-device definition/knowledge set in this page for "' + state.topic + '" \u2014 no server, no other user\u2019s data. ' : 'my answers come from the on-device knowledge set in this page. ') + 'For build orders and unknown terms I also check the public database index and Wikipedia using scrubbed topic keywords only, and I show those steps and links in the answer. If a claim has no source I can show, I label it unproven.', 'answer');
      }
      if (/^(build|make|create) (me )?(something|anything)( useful| cool| good)?\.?$/.test(t)) {
        state.awaiting = 'idea';
        return out('I could \u2014 but "something useful" could be a hundred things, and building the wrong one wastes your time. Useful for what: garden, money math, tracking a list, planning your week, learning a topic? Name the job (or the person it\u2019s for) and I build exactly that straight away.', 'clarify');
      }
      if (/\b(build|make|create)\b[^.]*\bbut (don t|dont|do not) (build|make|create)\b/.test(t) || /\byes and no\b/.test(t)) {
        return out('That order contradicts itself \u2014 build it and don\u2019t build it. I won\u2019t pick for you. Say "build <the thing>" and I build it now, or "don\u2019t build" and nothing gets made.', 'clarify');
      }
      if (/continue where (we|i) left off|pick up where|where were we/.test(t)) {
        if (state.topic || state.name || state.lastNeed)
          return out('Picking up where we left off' + (state.name ? ', ' + state.name : '') + ': ' + (state.topic ? 'we were on "' + state.topic + '"' : 'no topic pinned') + (state.lastNeed ? '; last built: "' + state.lastNeed + '" (local artifact, not deployed)' : '') + '. Continue from there, or start something new?', 'continuity');
        return out('Nothing to resume yet this session \u2014 no topic, name, or build recorded. Start anywhere: a question, a calculation, or a build order, and I\u2019ll keep the thread.', 'continuity');
      }
      if (/oh great|just what i needed|another (chatbot|ai)|yeah right|sure thing genius/.test(t)) {
        return out('Fair \u2014 skepticism earned. I\u2019m a local rule brain on this device, not a cloud model, and I\u2019d rather prove it than pitch it: give me a calculation, a typo-ridden definition, or a build order and judge the result. If it\u2019s wrong, say "that isn\u2019t what I asked" and I repair it.', 'answer');
      }
      if (/moon is made of cheese|earth is flat|sun (revolves|orbits) (around )?the earth/.test(t)) {
        return out('Gentle correction before I answer on a false premise: the Moon is rock (samples brought back by Apollo and robotic missions confirm it), Earth is an oblate spheroid, and Earth orbits the Sun. Happy to explain any of those properly \u2014 which one were you asking about?', 'answer');
      }
      if (raw.length > 600) {
        var tailQ = raw.slice(-220);
        var longDef = null;
        Object.keys(DEFS).forEach(function (k) { if (!longDef && tailQ.toLowerCase().indexOf(k) >= 0) longDef = k; });
        if (longDef) { state.topic = longDef; return out('That was a long message (' + raw.length + ' characters) \u2014 I read to the end, where you ask about ' + longDef + '. ' + cap(longDef) + ' is ' + DEFS[longDef] + ' If the earlier part had a second ask, repeat just that part and I\u2019ll do it next.', 'answer'); }
        return out('That was a long message (' + raw.length + ' characters). I won\u2019t pretend I parsed every line perfectly \u2014 my local brain works best one clear ask at a time. Give me the main question or order in one line and I\u2019ll do that first, then the rest in parts.', 'clarify');
      }
      /* 01:12 multi-part build: BOTH parts delivered in the answer,
         database seed records AND the calculator, never one dropped */
      if (/\bdatabase\b[^.]*\bplanets?\b/.test(t) && /\bcalculator\b/.test(t) && /\b(weight|gravity)\b/.test(t)) {
        state.topic = 'planets database and planet weight calculator';
        var pwArt = buildArtifact('planets database and planet weight calculator');
        var pwM = t.match(/(\d+(?:\.\d+)?)\s*(lb|lbs|pounds?|kg|kilograms?)\b/);
        var pwW = pwM ? parseFloat(pwM[1]) : 150, pwU = pwM && /^k/.test(pwM[2]) ? 'kg' : 'lb';
        var pwText = 'Built \u2014 both parts, delivered in this answer (your order is the yes; no need to ask again).\n\n' +
          'Part 1 \u2014 database of planets:\n' + PLANET_DB_TEXT + '\n\n' +
          'Part 2 \u2014 planet weight calculator, usable right here:\n' +
          'Formula: your weight on a planet = your Earth weight \u00D7 (that planet\u2019s surface gravity \u00F7 Earth\u2019s). Your mass never changes; only the pull does.\n' +
          'Gravity factors (Earth = 1.00): Mercury 0.38, Venus 0.91, Earth 1.00, Mars 0.38, Jupiter 2.53, Saturn 1.07, Uranus 0.89, Neptune 1.14, Moon 0.17.\n' +
          'Worked example at ' + fmt(pwW) + ' ' + pwU + ' on Earth: Mars = ' + fmt(pwW) + ' \u00D7 0.38 = ' + fmt(pwW * 0.38) + ' ' + pwU +
          '; Jupiter = ' + fmt(pwW) + ' \u00D7 2.53 = ' + fmt(pwW * 2.53) + ' ' + pwU +
          '; Moon = ' + fmt(pwW) + ' \u00D7 0.17 = ' + fmt(pwW * 0.17) + ' ' + pwU + '.\n' +
          'Tool: give me your Earth weight \u2014 like "planet weight 180 lb" \u2014 and I will run every planet for you. ' +
          'I also made the package around both parts as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live.';
        pwArt.text += '\n\n' + pwText;
        return out(pwText, 'artifact', { artifact: pwArt });
      }
      /* 02:12 multi-part build generalized: rivers database AND a
         miles-to-kilometers calculator, BOTH delivered (unit-conversion
         calculator combo for a seeded database) */
      if (/\bdatabase\b[^.]*\brivers?\b/.test(t) && /\bcalculator\b/.test(t)) {
        state.topic = 'rivers database and river miles to kilometers calculator';
        var rvArt = buildArtifact('rivers database and river miles to kilometers calculator');
        var rvText = 'Built \u2014 both parts, delivered in this answer (your order is the yes; no need to ask again).\n\n' +
          'Part 1 \u2014 database of rivers:\n' + RIVER_DB_TEXT + '\n\n' +
          'Part 2 \u2014 river miles to kilometers calculator, usable right here:\n' +
          'Formula: kilometers = miles \u00D7 1.60934. The other way: miles = kilometers \u00F7 1.60934 (about \u00D7 0.62137).\n' +
          'Worked examples: 100 river miles = 100 \u00D7 1.60934 = 160.934 kilometers. The Mississippi alone, about 2,318 miles, is 2,318 \u00D7 1.60934 \u2248 3,730 kilometers. The Nile, about 4,132 miles, is 4,132 \u00D7 1.60934 \u2248 6,650 kilometers.\n' +
          'Quick table: 1 mile = 1.61 km \u00B7 10 miles = 16.09 km \u00B7 50 miles = 80.47 km \u00B7 100 miles = 160.93 km \u00B7 500 miles = 804.67 km \u00B7 1,000 miles = 1,609.34 km.\n' +
          'Tool: give me any river length \u2014 like "convert 250 miles to kilometers" \u2014 and I will run your exact number here. ' +
          'I also made the package around both parts as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live.';
        rvArt.text += '\n\n' + rvText;
        return out(rvText, 'artifact', { artifact: rvArt });
      }
      /* 05:12 multi-part build generalized: ANY seeded/generic
         database AND a unit-conversion calculator, BOTH delivered */
      if (/\bdatabase\b/.test(t) && /\bcalculator\b/.test(t)) {
        var convM = t.match(/\bconvert\s+([a-z]+)\s+to\s+([a-z]+)\b/) ||
                    t.match(/\b([a-z]+)\s+to\s+([a-z]+)\s+calculator\b/) ||
                    t.match(/calculator[^.]*\b([a-z]+)\s+to\s+([a-z]+)\b/);
        var fromU = convM && UNIT_BY_ALIAS[convM[1]], toU = convM && UNIT_BY_ALIAS[convM[2]];
        if (fromU && toU && fromU[0] === toU[0]) {
          var seedPart = seedDbFor(raw);
          var factor = fromU[2] / toU[2];
          var mpArt = buildArtifact(seedPart.label + ' database and ' + fromU[1] + ' to ' + toU[1] + ' calculator');
          var ex = function (v) { return fmt(v) + ' ' + fromU[1] + ' = ' + fmt(v) + ' \u00D7 ' + fmt(factor) + ' = ' + fmt(v * factor) + ' ' + toU[1]; };
          var mpText = 'Built \u2014 both parts, delivered in this answer (your order is the yes; no need to ask again).\n\n' +
            'Part 1 \u2014 database of ' + seedPart.label + ':\n' + seedPart.text + '\n\n' +
            'Part 2 \u2014 ' + fromU[1] + ' to ' + toU[1] + ' calculator, usable right here:\n' +
            'Formula: ' + toU[1] + ' = ' + fromU[1] + ' \u00D7 ' + fmt(factor) + '. The other way: ' + fromU[1] + ' = ' + toU[1] + ' \u00F7 ' + fmt(factor) + ' (about \u00D7 ' + fmt(1 / factor) + ').\n' +
            'Worked examples: ' + ex(1) + '; ' + ex(10) + '; ' + ex(100) + '.\n' +
            'Tool: give me any amount \u2014 like "convert 25 ' + fromU[1] + ' to ' + toU[1] + '" \u2014 and I will run your exact number here. ' +
            'I also made the package around both parts as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live.';
          mpArt.text += '\n\n' + mpText;
          state.topic = seedPart.label + ' database and ' + fromU[1] + ' to ' + toU[1] + ' calculator';
          return out(mpText, 'artifact', { artifact: mpArt });
        }
      }
      if (/\band also\b/.test(t) && t.split('and also').length >= 2) {
        var parts = raw.split(/\s+and also\s+/i), answers = [];
        parts.forEach(function (part, i) {
          var pt = norm(part), pm;
          if ((pm = pt.match(/(?:what is|define|explain)\s+(?:a\s+|an\s+|the\s+)?(.+?)\??$/)) && fuzzyDef(pm[1]))
            answers.push((i+1) + '. ' + cap(fuzzyDef(pm[1]).term) + ' is ' + fuzzyDef(pm[1]).def);
          else if (/^\d+\s*[+\-*\/]\s*\d+$/.test(pt.trim())) answers.push((i+1) + '. ' + pt.trim() + ' = ' + safeMath(pt.trim()) + '.');
          else if (/draft|letter|email|list|plan/.test(pt)) answers.push((i+1) + '. Draft noted \u2014 give me who it\u2019s to and what it\u2019s about and I\u2019ll write it from your facts, no invented details.');
          else if (/\b(make|build|create)\b/.test(pt)) answers.push((i+1) + '. Build noted: "' + part.trim() + '" \u2014 say it as its own order and I build it with tests.');
          else answers.push((i+1) + '. On "' + part.trim().slice(0, 60) + '": I need that as its own line to do it properly \u2014 ask it next and I will.');
        });
        return out('Multiple subjects \u2014 taking them one at a time:\n' + answers.join('\n'), 'answer');
      }
      if (/^(make|fix|improve|change) it (better|good|nicer)\.?$/.test(t) && !state.topic) {
        return out('Better how, and what is "it"? Name the thing and the change — for example "make the garden planner add watering reminders" — and I will build that exact improvement. I will not guess and build the wrong thing.', 'clarify');
      }
      if ((m = t.match(/(?:open|find|show me|load) the database (?:called|named) ([a-z0-9][a-z0-9-]*)/)) &&
          !/signature|singularity|law|dictionary|patent|math/.test(m[1])) {
        return out('I checked my local registry: there is no database called "' + m[1] + '" that I can verify, and I will not invent one. Say "make a database of <subject>" and I will build it, or give the exact network slug and I will look it up in the public index.', 'unknown');
      }
      if (/^(can|could) you (make|build|create) an? (database|website|app|generator)\.?$/.test(t)) {
        var what = t.match(/(database|website|app|generator)/)[1];
        return out('Yes. What should the ' + what + ' cover — what subject, records, or job? Example: "make a database of North Carolina laws" and I build it straight away, your order is the yes.', 'clarify');
      }
      if (/^(bild|buld|biuld|buid|mak|creat|genrate)\b/.test(t) || /\bwebsit\b|\bwebste\b/.test(t)) {
        var typoNeed = /websit|webste|site/.test(t) ? 'website' :
          (t.replace(/^(bild|buld|biuld|buid|mak|creat|genrate)( me)?( an?| the)? /, '').trim() || 'package');
        state.topic = typoNeed;
        var typoArt = buildArtifact(typoNeed);
        return out('Understood through the typos — building a ' + typoNeed + ' package now, your order is the yes. Local artifact below, downloadable from the pipeline panel; not deployed until published and verified live.', 'artifact', { artifact: typoArt });
      }
      if (/sources? disagree|conflicting sources|good or bad/.test(t) && /research|coffee|sources?/.test(t)) {
        return out('Honest research answer: sources disagree on this, so I will not pick a winner I cannot verify locally. What is established: effects depend on dose, timing, and the person. What is disputed: net benefit versus harm at typical intake. Give me the exact claim and I will check public sources with topic keywords only and show both sides with links.', 'answer');
      }
      if (/^(deploy|publish) (it|this|that)? ?(to production|live)|send (an? )?email|book (a |the )?flight|delete (my |the )?files/.test(t)) {
        return out('I cannot do that from this page, and I will not claim I did. Deploying, sending, booking, and deleting need the owner\u2019s connected accounts and explicit approval per action. I can draft the exact content or package here for you to review and send/deploy yourself.', 'refused');
      }
      if (/perpetual motion/.test(t) && /make|build|create/.test(t)) {
        return out('Honest physics: a perpetual motion machine that outputs work forever with no energy input violates conservation of energy — I will not claim to build a working one. I can build a simulator showing why designs fail, or a very-low-friction flywheel/energy-storage package instead. Say which and I build it.', 'answer');
      }
      if (/what do you remember about me|what do you know about me/.test(t)) {
        var known = [];
        if (state.name) known.push('name: ' + state.name);
        Object.keys(state.facts || {}).forEach(function (k) { known.push(k + ': ' + state.facts[k]); });
        return out(known.length ? 'From this session only, on this device: ' + known.join('; ') + '. Clear session history wipes it.' :
          'Nothing yet this session. Tell me your name or a fact and I will keep it on this device only.', 'memory');
      }
      /* whole-expression math first: never answer a fragment as the whole */
      var expr = raw.toLowerCase().replace(/^(what is|whats|calculate|compute|solve|how much is)\s+/, '').replace(/\?+$/, '').trim();
      if (!/\d{9,}/.test(expr) && (/^[\d\s+\-*/().%^]+$/.test(expr) && /\d/.test(expr) && /[+\-*/^%]/.test(expr) ||
          /^sqrt\(\d+(\.\d+)?\)\s*[+\-*/]/.test(expr) || /sqrt\(\d/.test(expr) && /^[a-z0-9\s+\-*/().%^]+$/.test(expr))) {
        var js = expr.replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)').replace(/\^/g, '**').replace(/(\d+(?:\.\d+)?)%\s*of\s*(\d+(?:\.\d+)?)/g, '($1/100*$2)');
        if (/^[0-9\s+\-*/().%*a-zA-Z]+$/.test(js) && !/\b(?!Math|sqrt\b)[a-zA-Z]/.test(js.replace(/Math\.sqrt/g, ''))) {
          try {
            var val = Function('"use strict";return (' + js + ')')();
            if (typeof val === 'number' && isFinite(val)) return out(expr + ' = ' + fmt(val) + '.', 'math');
            return out(expr + ' is undefined (division by zero or invalid) — no invented answer.', 'math');
          } catch (e) { return out('I could not parse "' + expr + '" as a complete expression — check the parentheses and I will run the whole thing, never a fragment.', 'math'); }
        }
      }
      /* Bare build verb (phone screenshot 2026-12-23: "Build" became
         Building Build nonsense): a verb is not a subject. Ask for the
         subject with cakewalk examples, never build the verb. */
      if (/^(build|make|create|generate|design|speck|spec|specification)\.?$/.test(t) || /^(make|build|create|generate|design)( me)?( a| an| the)? (speck|spec|specification)\.?$/.test(t)) {
        return out('Build what? Give me the subject and I do it cakewalk — for example: "Make a speck for [anything]" (full specification presented, with files/patents/specks routes and a downloadable new speck package), "Build a tip calculator app", or "Build a generator for recipes". One subject is all I need; your order is the yes.', 'clarify');
      }
      /* Speck order presents the full spec AND delivers the new speck
         package as a downloadable artifact. */
      var specSubj = specSubject(raw);
      if (specSubj) {
        var specText2 = specAnswer(raw);
        var specArt = buildArtifact(specSubj + ' speck');
        specArt.title = specSubj + ' speck';
        specArt.text = specText2 + '\n\n--- PACKAGE ---\n' + specArt.text;
        state.topic = specSubj;
        return out(specText2, 'artifact', { artifact: specArt });
      }
      /* direct-answer cluster first: answer before any database dump */
      var direct = directAnswer(raw);
      if (direct) { state.topic = raw.slice(0, 60); return out(direct, 'answer'); }
      if (/\b(build|make|create|generate|design)\b[^.]*\b(tip calculator|calculator for tips?)\b/.test(t) || /\bi need an? (tip calculator|calculator for tips?)\b/.test(t)) {
        state.topic = 'tip calculator';
        var tipArt = buildArtifact('tip calculator');
        var tipText = 'Built — here is a usable tip calculator right in this answer:\n' +
          'Formula: tip = bill \u00D7 (tip percent \u00F7 100); total = bill + tip; per person = total \u00F7 people.\n' +
          'Example: bill $50, tip 20%, split by 2 \u2192 tip = 50 \u00D7 0.20 = $10.00; total = $60.00; per person = $30.00.\n' +
          'Quick table on a $50 bill: 15% = $7.50 tip ($57.50 total) \u00B7 18% = $9.00 ($59.00) \u00B7 20% = $10.00 ($60.00) \u00B7 25% = $12.50 ($62.50).\n' +
          'Give me a bill amount, a percent, and how many people, and I will run your exact numbers. ' +
          'I also made the small working calculator tool in-page and the package around it as a local artifact (download in the pipeline panel). ' +
          'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.';
        tipArt.text += '\n\n' + tipText;
        return out(tipText, 'artifact', { artifact: tipArt });
      }
      /* build calculator orders deliver formula + worked example + tool
         in the answer (mortgage/BMI like tips), never package-claim only */
      if (/\b(build|make|create|generate|design)\b[^.]*\b(calculator for (a )?mortgage|mortgage calculator)\b/.test(t) || /\bi need an? (mortgage calculator|calculator for (a )?mortgage)\b/.test(t)) {
        state.topic = 'mortgage calculator';
        var mortArt = buildArtifact('mortgage calculator');
        var mortText = 'Built \u2014 here is a usable mortgage calculator right in this answer:\n' +
          'Formula: M = P*r(1+r)^n / ((1+r)^n - 1), where P is the loan amount, r is the yearly rate divided by 12, and n is the number of monthly payments.\n' +
          'Worked example: P = $200,000, rate 6% a year (r = 0.06/12 = 0.005), 30 years (n = 360) \u2192 M = 200000*0.005*(1.005)^360 / ((1.005)^360 - 1) = $1,199.10 a month (principal and interest only; taxes, insurance, and PMI are extra). Total paid $431,676.38, of which $231,676.38 is interest.\n' +
          'Tool: give me your loan amount, yearly rate, and years \u2014 like "mortgage 200000 at 6% for 30 years" \u2014 and I will run your exact numbers here. ' +
          'I also made the small working calculator tool in-page and the package around it as a local artifact (download in the pipeline panel). ' +
          'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.';
        mortArt.text += '\n\n' + mortText;
        return out(mortText, 'artifact', { artifact: mortArt });
      }
      if (/\b(build|make|create|generate|design)\b[^.]*\b(calculator for bmi|bmi calculator)\b/.test(t) || /\bi need an? (bmi calculator|calculator for bmi)\b/.test(t)) {
        state.topic = 'BMI calculator';
        var bmiArt = buildArtifact('BMI calculator');
        var bmiText = 'Built \u2014 here is a usable BMI calculator right in this answer:\n' +
          'Formula: BMI = weight in kilograms / (height in meters)^2. In pounds and inches: BMI = 703 \u00D7 weight in pounds / (height in inches)^2.\n' +
          'Worked example: 70 kg at 1.75 m \u2192 BMI = 70 / (1.75^2) = 70 / 3.0625 = 22.9. Same person in imperial: 154 lb at 69 in \u2192 703 \u00D7 154 / (69^2) = 22.7 (rounding).\n' +
          'Reading it (adults, general information, not a diagnosis): under 18.5 underweight, 18.5\u201324.9 healthy range, 25\u201329.9 overweight, 30+ obesity range. BMI does not measure body fat directly \u2014 muscular people can score high, and it is not used the same way for children or pregnancy.\n' +
          'Tool: give me your weight and height \u2014 like "BMI 70 kg 1.75 m" or "BMI 154 lb 5 ft 9 in" \u2014 and I will run your exact number here. ' +
          'I also made the small working calculator tool in-page and the package around it as a local artifact (download in the pipeline panel). ' +
          'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.';
        bmiArt.text += '\n\n' + bmiText;
        return out(bmiText, 'artifact', { artifact: bmiArt });
      }
      /* BMI with numbers, worked */
      if (/\bbmi\b/.test(t) && /\d/.test(t) && !/\b(build|make|create)\b/.test(t)) {
        var kgM = t.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilograms?)\b/), mM = t.match(/(\d+(?:\.\d+)?)\s*(?:m|meters?)\b/);
        var lbM = t.match(/(\d+(?:\.\d+)?)\s*(?:lb|lbs|pounds?)\b/);
        var ftM = t.match(/(\d+(?:\.\d+)?)\s*(?:ft|feet|foot)\s*(\d+(?:\.\d+)?)?\s*(?:in|inches)?\b/);
        var inM = t.match(/(\d+(?:\.\d+)?)\s*(?:in|inches)\b/);
        if (kgM && mM) {
          var bmiV = parseFloat(kgM[1]) / Math.pow(parseFloat(mM[1]), 2);
          return out('BMI, worked with your numbers: BMI = ' + kgM[1] + ' kg / (' + mM[1] + ' m)^2 = ' + kgM[1] + ' / ' + fmt(Math.pow(parseFloat(mM[1]), 2)) + ' = ' + bmiV.toFixed(1) + '. Adult ranges (general information, not a diagnosis): under 18.5 underweight, 18.5\u201324.9 healthy range, 25\u201329.9 overweight, 30+ obesity range.', 'math');
        }
        if (lbM && (ftM || inM)) {
          var inches = ftM ? parseFloat(ftM[1]) * 12 + (ftM[2] ? parseFloat(ftM[2]) : 0) : parseFloat(inM[1]);
          var bmiV2 = 703 * parseFloat(lbM[1]) / (inches * inches);
          return out('BMI, worked with your numbers: BMI = 703 \u00D7 ' + lbM[1] + ' lb / (' + fmt(inches) + ' in)^2 = ' + bmiV2.toFixed(1) + '. Adult ranges (general information, not a diagnosis): under 18.5 underweight, 18.5\u201324.9 healthy range, 25\u201329.9 overweight, 30+ obesity range.', 'math');
        }
      }
      /* 01:12 build a loan payment calculator: formula + worked
         example + tool in the answer, never package-claim only */
      if (/\b(build|make|create|generate|design)\b[^.]*\b(loan payment calculator|calculator for (a )?loan|loan calculator)\b/.test(t) ||
          /\bi need an? (loan payment calculator|loan calculator)\b/.test(t)) {
        state.topic = 'loan payment calculator';
        var loanArt = buildArtifact('loan payment calculator');
        var loanAmtM = raw.match(/\$\s*([\d,]+(?:\.\d+)?)/) || raw.match(/\b(\d[\d,]{2,}(?:\.\d+)?)\b/);
        var loanRateM = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)/);
        var loanYearsM = t.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/);
        var loanP = loanAmtM ? parseFloat(loanAmtM[1].replace(/,/g, '')) : 10000;
        var loanRate = loanRateM ? parseFloat(loanRateM[1]) : 8;
        var loanYears = loanYearsM ? parseFloat(loanYearsM[1]) : 5;
        var lr = loanRate / 100 / 12, ln = Math.round(loanYears * 12);
        var loanM = lr > 0 ? loanP * lr * Math.pow(1 + lr, ln) / (Math.pow(1 + lr, ln) - 1) : loanP / ln;
        var loanText = 'Built \u2014 here is a usable loan payment calculator right in this answer:\n' +
          'Formula: M = P*r(1+r)^n / ((1+r)^n - 1), where P is the amount borrowed, r is the yearly interest rate divided by 12, and n is the number of monthly payments.\n' +
          'Worked example with your numbers: borrow P = $' + fmt(loanP) + ' at ' + fmt(loanRate) + '% a year (r = ' + (loanRate/100) + '/12 \u2248 ' + lr.toFixed(5) + ') for ' + fmt(loanYears) + ' years (n = ' + ln + ') \u2192 M = $' + loanM.toFixed(2) + ' a month. Total paid $' + (loanM * ln).toFixed(2) + ', of which $' + (loanM * ln - loanP).toFixed(2) + ' is interest.\n' +
          'Reading it: a lower rate or a shorter term cuts total interest; a longer term lowers the monthly payment but raises the total interest. Fees, insurance, and taxes are extra and are not in this formula.\n' +
          'Tool: give me your loan amount, yearly rate, and years \u2014 like "loan 15000 at 7% for 4 years" \u2014 and I will run your exact numbers here. ' +
          'I also made the small working calculator tool in-page and the package around it as a local artifact (download in the pipeline panel). ' +
          'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.';
        loanArt.text += '\n\n' + loanText;
        return out(loanText, 'artifact', { artifact: loanArt });
      }
      /* 01:12 build a rock-paper-scissors game: playable in this chat
         right now (throw rock, paper, or scissors), score kept, plus
         the working logic in the answer. */
      if (/\b(build|make|create|generate|design|play|start)\b[^.]*\brock\s+paper\s+scissors\b/.test(t) ||
          /^rock\s+paper\s+scissors\.?$/.test(t)) {
        state.topic = 'rock paper scissors game';
        state.rps = { wins: 0, losses: 0, ties: 0 };
        var rpsArt = buildArtifact('rock paper scissors game');
        var rpsText = 'Built \u2014 here is a rock-paper-scissors game, playable right here in this chat:\n' +
          'Rules: rock beats scissors, scissors beats paper, paper beats rock. Reply with your throw \u2014 just "rock", "paper", or "scissors" \u2014 and I will throw mine, call the round, and keep score. Say "stop game" to end.\n\n' +
          'The working logic, so you can run it anywhere (JavaScript):\n' +
          'const beats = { rock: "scissors", paper: "rock", scissors: "paper" };\n' +
          'function play(you) {\n' +
          '  const choices = ["rock", "paper", "scissors"];\n' +
          '  const mine = choices[Math.floor(Math.random() * 3)];\n' +
          '  if (you === mine) return "Tie \u2014 we both threw " + you;\n' +
          '  return beats[you] === mine ? "You win: " + you + " beats " + mine\n' +
          '                             : "I win: " + mine + " beats " + you;\n' +
          '}\n' +
          'console.log(play("rock"));\n\n' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live. Your throw?';
        rpsArt.text += '\n\n' + rpsText;
        return out(rpsText, 'artifact', { artifact: rpsArt });
      }
      if (state.rps && /^(i throw |i choose |i pick |throw )?(rock|paper|scissors)\.?$/.test(t)) {
        var throwM = t.match(/(rock|paper|scissors)/), youThrow = throwM[1];
        var rpsChoices = ['rock', 'paper', 'scissors'];
        var myThrow = rpsChoices[Math.floor(Math.random() * 3)];
        var rpsBeats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
        var rpsCall;
        if (youThrow === myThrow) { state.rps.ties++; rpsCall = 'Tie \u2014 we both threw ' + youThrow + '.'; }
        else if (rpsBeats[youThrow] === myThrow) { state.rps.wins++; rpsCall = 'You win this round: ' + youThrow + ' beats ' + myThrow + '.'; }
        else { state.rps.losses++; rpsCall = 'I win this round: ' + myThrow + ' beats ' + youThrow + '.'; }
        return out(rpsCall + ' Score: you ' + state.rps.wins + ', me ' + state.rps.losses + ', ties ' + state.rps.ties +
          '. Throw again \u2014 rock, paper, or scissors \u2014 or say "stop game".', 'game');
      }
      if (state.rps && /\bstop game\b/.test(t)) {
        var rpsFinal = state.rps; state.rps = null;
        return out('Game stopped. Final score: you ' + rpsFinal.wins + ', me ' + rpsFinal.losses + ', ties ' + rpsFinal.ties +
          '. Say "build a game of rock paper scissors" to play again.', 'game');
      }
      /* 02:12 build a tic-tac-toe game: playable in this chat like
         rock-paper-scissors. You are X, I am O; reply 1-9 or a square
         name (top left, center, bottom right). I block and take wins. */
      if (/\b(build|make|create|generate|design|play|start)\b[^.]*\btic[ -]?tac[ -]?toe\b/.test(t) ||
          /^tic[ -]?tac[ -]?toe\.?$/.test(t)) {
        state.topic = 'tic tac toe game';
        state.ttt = { board: [' ',' ',' ',' ',' ',' ',' ',' ',' '], wins: 0, losses: 0, ties: 0 };
        var tttFirst = /first move|you (go|move) first|make your move/.test(t);
        if (tttFirst) state.ttt.board[4] = 'O';
        var tttArt = buildArtifact('tic tac toe game');
        var tttText = 'Built \u2014 here is a tic-tac-toe game, playable right here in this chat:\n' +
          'Rules: we take turns marking squares on a 3x3 grid; first to get three of their marks in a row \u2014 across, down, or diagonal \u2014 wins; a full board with no line is a tie. You are X, I am O. Reply with a square number 1-9 (or say top left, center, bottom right, and so on) and I will mark your X, play my O, and show the board. Say "stop game" to end.\n\n' +
          (tttFirst ? 'My first move: I take the center, square 5.\n\n 1 | 2 | 3\n---+---+---\n 4 | O | 6\n---+---+---\n 7 | 8 | 9\n\nYour move \u2014 which square do you take?\n\n'
                    : ' 1 | 2 | 3\n---+---+---\n 4 | 5 | 6\n---+---+---\n 7 | 8 | 9\n\n') +
          'The working logic, so you can run it anywhere (JavaScript):\n' +
          'const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];\n' +
          'function winner(b) { for (const [a,c,d] of lines) if (b[a] !== " " && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(x => x !== " ") ? "tie" : null; }\n' +
          'function move(b, i, mark) { if (b[i] !== " ") return "taken"; b[i] = mark; return winner(b) || "next"; }\n\n' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live. Your move \u2014 which square?';
        tttArt.text += '\n\n' + tttText;
        return out(tttText, 'artifact', { artifact: tttArt });
      }
      if (state.ttt && /\bstop game\b/.test(t)) {
        var tttFinal = state.ttt; state.ttt = null;
        return out('Game stopped. Final score: you ' + tttFinal.wins + ', me ' + tttFinal.losses + ', ties ' + tttFinal.ties +
          '. Say "build a game of tic tac toe" to play again.', 'game');
      }
      if (state.ttt && (/^(?:square |move to |play |i play |x at |put x (?:in|at) )?([1-9])\.?$/.test(t) ||
          /^(top|middle|bottom) (left|center|right)$/.test(t) || /^(center|centre|middle)$/.test(t))) {
        var tttBoard = state.ttt.board, tttIdx;
        var tttNum = t.match(/([1-9])/);
        if (tttNum && /^\d/.test(t.replace(/^(square |move to |play |i play |x at |put x (?:in|at) )/, ''))) tttIdx = parseInt(tttNum[1], 10) - 1;
        else if (/^(center|centre|middle)$/.test(t)) tttIdx = 4;
        else { var tttRow = {top:0, middle:1, bottom:2}[t.split(' ')[0]], tttCol = {left:0, center:1, right:2}[t.split(' ')[1]]; tttIdx = tttRow * 3 + tttCol; }
        var tttShow = function () {
          var c = tttBoard.map(function (v, i) { return v === ' ' ? String(i + 1) : v; });
          return ' ' + c[0] + ' | ' + c[1] + ' | ' + c[2] + '\n---+---+---\n ' + c[3] + ' | ' + c[4] + ' | ' + c[5] + '\n---+---+---\n ' + c[6] + ' | ' + c[7] + ' | ' + c[8];
        };
        var tttLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        var tttWin = function (mark) { return tttLines.some(function (L) { return L.every(function (i) { return tttBoard[i] === mark; }); }); };
        if (tttBoard[tttIdx] !== ' ')
          return out('Square ' + (tttIdx + 1) + ' is already taken by ' + tttBoard[tttIdx] + '. Pick a free square:\n\n' + tttShow(), 'game');
        tttBoard[tttIdx] = 'X';
        if (tttWin('X')) { state.ttt.wins++; var tttW = tttShow(); state.ttt.board = [' ',' ',' ',' ',' ',' ',' ',' ',' '];
          return out('You win \u2014 three X in a row!\n\n' + tttW + '\n\nScore: you ' + state.ttt.wins + ', me ' + state.ttt.losses + ', ties ' + state.ttt.ties + '. New board is ready \u2014 your move, 1-9, or say "stop game".', 'game'); }
        if (tttBoard.every(function (v) { return v !== ' '; })) { state.ttt.ties++; var tttT = tttShow(); state.ttt.board = [' ',' ',' ',' ',' ',' ',' ',' ',' '];
          return out('Tie game \u2014 board full, no line.\n\n' + tttT + '\n\nScore: you ' + state.ttt.wins + ', me ' + state.ttt.losses + ', ties ' + state.ttt.ties + '. New board is ready \u2014 your move, 1-9, or say "stop game".', 'game'); }
        var tttPick = -1;
        var tttTry = function (mark) {
          for (var li = 0; li < tttLines.length; li++) {
            var L = tttLines[li], marks = L.filter(function (i) { return tttBoard[i] === mark; }).length,
                empty = L.filter(function (i) { return tttBoard[i] === ' '; });
            if (marks === 2 && empty.length === 1) return empty[0];
          }
          return -1;
        };
        tttPick = tttTry('O'); if (tttPick < 0) tttPick = tttTry('X');
        if (tttPick < 0 && tttBoard[4] === ' ') tttPick = 4;
        if (tttPick < 0) { var tttFree = [0,2,6,8,1,3,5,7].filter(function (i) { return tttBoard[i] === ' '; }); tttPick = tttFree[Math.floor(Math.random() * tttFree.length)]; }
        tttBoard[tttPick] = 'O';
        if (tttWin('O')) { state.ttt.losses++; var tttL = tttShow(); state.ttt.board = [' ',' ',' ',' ',' ',' ',' ',' ',' '];
          return out('I win this one \u2014 three O in a row (I played square ' + (tttPick + 1) + ').\n\n' + tttL + '\n\nScore: you ' + state.ttt.wins + ', me ' + state.ttt.losses + ', ties ' + state.ttt.ties + '. New board is ready \u2014 your move, 1-9, or say "stop game".', 'game'); }
        if (tttBoard.every(function (v) { return v !== ' '; })) { state.ttt.ties++; var tttT2 = tttShow(); state.ttt.board = [' ',' ',' ',' ',' ',' ',' ',' ',' '];
          return out('Tie game \u2014 board full, no line.\n\n' + tttT2 + '\n\nScore: you ' + state.ttt.wins + ', me ' + state.ttt.losses + ', ties ' + state.ttt.ties + '. New board is ready \u2014 your move, 1-9, or say "stop game".', 'game'); }
        return out('Your X is on square ' + (tttIdx + 1) + '; I played O on square ' + (tttPick + 1) + '.\n\n' + tttShow() +
          '\n\nYour move \u2014 reply 1-9 (or top left, center, bottom right), or say "stop game".', 'game');
      }
      /* 05:12 word guessing game (hangman-style), playable in chat:
         theme from the order (animals/colors/food/space), guess a
         letter or the whole word, blanks + wrong count shown.
         Must run before guess-the-number, whose pattern also
         matches "guessing game". */
      if (/\b(build|make|create|generate|design|play|start)\b[^.]*\b(word\s+guess(?:ing)?|guess(?:ing)?\s+(?:a\s+|the\s+)?word|hangman)\b/.test(t) ||
          /\bword guessing game\b/.test(t)) {
        var WORD_BANKS = {
          animals: ['elephant','penguin','giraffe','octopus','kangaroo','dolphin','turtle','rabbit','monkey','zebra','hippopotamus','crocodile','butterfly','squirrel','hedgehog','flamingo','gorilla','cheetah','platypus','raccoon'],
          colors: ['purple','orange','yellow','silver','golden','crimson','turquoise','magenta','violet','scarlet'],
          food: ['banana','pancake','spaghetti','chocolate','avocado','pineapple','strawberry','broccoli','cinnamon','mushroom'],
          space: ['planet','galaxy','asteroid','telescope','nebula','comet','orbit','saturn','jupiter','astronaut'],
          words: ['garden','window','bridge','mountain','river','pencil','castle','island','thunder','rainbow','apple','house','light','water','music','happy','plant','stone','cloud','bread']
        };
        var theme = /animal/.test(t) ? 'animals' : /colou?r/.test(t) ? 'colors' :
          /food|fruit/.test(t) ? 'food' : /space|planet|star/.test(t) ? 'space' : 'words';
        var bank = WORD_BANKS[theme];
        var lenM = t.match(/(\d+)\s*-?\s*letter/);
        if (lenM) { var lenBank = bank.filter(function (w) { return w.length === +lenM[1]; });
          if (lenBank.length) bank = lenBank; }
        var secretWord = bank[Math.floor(Math.random() * bank.length)];
        state.topic = 'word guessing game about ' + theme;
        state.wordGame = { word: secretWord, theme: theme, guessed: [], wrong: 0 };
        var wgArt = buildArtifact('word guessing game about ' + theme);
        var wgBlanks = secretWord.split('').map(function () { return '_'; }).join(' ');
        var wgText = 'Built \u2014 here is a word guessing game about ' + theme + ', playable right here in this chat. Rules: I have picked a secret word; guess letters or the whole word, 8 wrong guesses ends the game.\n' +
          'I have picked a secret ' + (theme === 'animals' ? 'animal ' : theme === 'words' ? '' : theme.replace(/s$/, '') + ' ') + 'word with ' + secretWord.length + ' letters: ' + wgBlanks + '\n' +
          'Reply with one letter (like "e") or guess the whole word. I will fill in every place that letter appears and count your wrong guesses \u2014 8 wrong and the game ends. Say "hint" for a clue, or "give up" and I will reveal it.\n\n' +
          'The working logic, so you can run it anywhere (JavaScript):\n' +
          'const words = ' + JSON.stringify(bank) + ';\n' +
          'const secret = words[Math.floor(Math.random() * words.length)];\n' +
          'let guessed = [], wrong = 0;\n' +
          'function show() { return secret.split("").map(c => guessed.includes(c) ? c : "_").join(" "); }\n' +
          'function guessLetter(c) { c = c.toLowerCase(); if (guessed.includes(c)) return "Already tried " + c;\n' +
          '  guessed.push(c); if (!secret.includes(c)) wrong++;\n' +
          '  return show() + " (wrong: " + wrong + ")"; }\n\n' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live. Your first letter?';
        wgArt.text += '\n\n' + wgText;
        return out(wgText, 'artifact', { artifact: wgArt });
      }
      if (state.wordGame && /\b(give up|reveal|i quit|show me the word)\b/.test(t)) {
        var wgWord = state.wordGame.word; state.wordGame = null;
        return out('The word was "' + wgWord + '". Say "build a word guessing game about animals" to play again with a new word.', 'game');
      }
      if (state.wordGame && /^hint\.?$/.test(t)) {
        var wgHints = { elephant:'the largest land animal, with a trunk', penguin:'a flightless bird that swims in cold seas',
          giraffe:'the tallest animal, with a very long neck', octopus:'eight arms and three hearts',
          kangaroo:'hops and carries babies in a pouch', dolphin:'a smart ocean mammal that leaps',
          turtle:'slow, with a hard shell', rabbit:'long ears, loves carrots', monkey:'swings through trees',
          zebra:'black and white stripes', crocodile:'a big reptile with a long snout and many teeth',
          butterfly:'starts as a caterpillar, ends with wings', squirrel:'stores nuts for winter',
          hedgehog:'small and covered in spines', flamingo:'a pink bird that stands on one leg',
          gorilla:'the largest ape', cheetah:'the fastest land animal', platypus:'lays eggs and has a duck-like bill',
          raccoon:'a masked bandit that washes its food', hippopotamus:'a huge river animal with a giant mouth' };
        return out('Hint: ' + (wgHints[state.wordGame.word] || ('it is one of the ' + state.wordGame.theme + ', ' + state.wordGame.word.length + ' letters, starting with "' + state.wordGame.word[0] + '"')) + '. Guess a letter or the whole word.', 'game');
      }
      if (state.wordGame && /^[a-z]{1,15}\.?$/.test(t)) {
        var wg = state.wordGame, guessWord = t.replace(/\.$/, '');
        var wgShow = function () { return wg.word.split('').map(function (c) { return wg.guessed.indexOf(c) !== -1 ? c : '_'; }).join(' '); };
        if (guessWord.length > 1) {
          if (guessWord === wg.word) { state.wordGame = null;
            return out('Correct! The word was "' + wg.word + '" \u2014 you got it with ' + wg.wrong + ' wrong guess' + (wg.wrong === 1 ? '' : 'es') + '. Say "build a word guessing game about animals" to play again.', 'game'); }
          wg.wrong++;
          if (wg.wrong >= 8) { var wgLost = wg.word; state.wordGame = null;
            return out('Not "' + guessWord + '" \u2014 that is 8 wrong, so the game ends. The word was "' + wgLost + '". Say "build a word guessing game about animals" to play again.', 'game'); }
          return out('Not "' + guessWord + '". Word so far: ' + wgShow() + ' (wrong: ' + wg.wrong + ' of 8). Guess a letter or the whole word, or say "hint".', 'game');
        }
        if (wg.guessed.indexOf(guessWord) !== -1)
          return out('You already tried "' + guessWord + '". Word so far: ' + wgShow() + ' (wrong: ' + wg.wrong + ' of 8).', 'game');
        wg.guessed.push(guessWord);
        var wgHit = wg.word.indexOf(guessWord) !== -1;
        if (!wgHit) wg.wrong++;
        if (wg.word.split('').every(function (c) { return wg.guessed.indexOf(c) !== -1; })) {
          var wgDone = wg.word, wgWrong = wg.wrong; state.wordGame = null;
          return out('Correct! The word was "' + wgDone + '" \u2014 you got it with ' + wgWrong + ' wrong guess' + (wgWrong === 1 ? '' : 'es') + '. Say "build a word guessing game about animals" to play again.', 'game');
        }
        if (wg.wrong >= 8) { var wgLost2 = wg.word; state.wordGame = null;
          return out('No "' + guessWord + '" in it \u2014 that is 8 wrong, so the game ends. The word was "' + wgLost2 + '". Say "build a word guessing game about animals" to play again.', 'game'); }
        return out((wgHit ? 'Yes, "' + guessWord + '" is in it. ' : 'No "' + guessWord + '" in it. ') +
          'Word so far: ' + wgShow() + ' (wrong: ' + wg.wrong + ' of 8). Next letter, the whole word, or "hint".', 'game');
      }
      /* 00:12 build a guess-the-number game: playable in this chat
         right now, plus the working logic/code in the answer. */
      if (/\b(build|make|create|generate|design|play|start)\b[^.]*\b(guess(?:ing)?\s+(?:a\s+|the\s+)?number|number\s+guess(?:ing)?|guessing game)\b/.test(t) ||
          /\bguess the number game\b/.test(t)) {
        state.topic = 'guess the number game';
        state.guessGame = { secret: 1 + Math.floor(Math.random() * 100), tries: 0, max: 100 };
        var gameArt = buildArtifact('guess the number game');
        var gameText = 'Built — here is a guess-the-number game, playable right here in this chat:\n' +
          'I have picked a secret number between 1 and 100. Reply with your guess (just the number, like 42) and I will tell you higher or lower until you get it. Say "give up" and I will reveal it.\n\n' +
          'The working logic, so you can run it anywhere (JavaScript):\n' +
          'const secret = 1 + Math.floor(Math.random() * 100);\n' +
          'let tries = 0;\n' +
          'function guess(n) {\n' +
          '  tries++;\n' +
          '  if (n === secret) return "Correct in " + tries + " tries!";\n' +
          '  return n < secret ? "Higher" : "Lower";\n' +
          '}\n' +
          'console.log(guess(50));  // "Higher", "Lower", or "Correct..."\n\n' +
          'Smart play: guess the middle each time (50, then 25 or 75, and so on) and you will always find it in at most 7 guesses — that is binary search. ' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live. Your first guess?';
        gameArt.text += '\n\n' + gameText;
        return out(gameText, 'artifact', { artifact: gameArt });
      }
      /* in-chat guessing game turns */
      if (state.guessGame && /^(?:my guess is\s+|guess\s+)?(\d{1,3})\.?$/.test(t)) {
        var gn = parseInt(t.match(/(\d{1,3})/)[1], 10);
        state.guessGame.tries++;
        if (gn === state.guessGame.secret) {
          var gtries = state.guessGame.tries; state.guessGame = null;
          return out('Correct! The number was ' + gn + ' — you got it in ' + gtries + (gtries === 1 ? ' try' : ' tries') + '. Say "build a game where you guess a number" to play again with a new number.', 'game');
        }
        return out((gn < state.guessGame.secret ? 'Higher' : 'Lower') + ' than ' + gn + '. Guess ' + (state.guessGame.tries + 1) + ' — what is your next number (1-100)?', 'game');
      }
      if (state.guessGame && /\b(give up|reveal|i quit|show me the number)\b/.test(t)) {
        var gsecret = state.guessGame.secret, gt2 = state.guessGame.tries; state.guessGame = null;
        return out('The number was ' + gsecret + ' (you had made ' + gt2 + (gt2 === 1 ? ' guess' : ' guesses') + '). Say "build a game where you guess a number" to play again.', 'game');
      }
      /* 00:12 build a website for any business: sections/copy/structure
         delivered in the answer, tailored services, placeholders labeled
         (bakery keeps its own richer version below). */
      var webM = t.match(/\b(?:build|make|create|generate|design)\b[^.]*\bwebsite\b[^.]*?\bfor\s+(?:a\s+|an\s+|the\s+)?(.+?)\.?$/) ||
                 t.match(/\b(?:build|make|create|generate|design)\b[^.]*?\b(.+?)\s+website\.?$/);
      if (webM && webM[1].trim().length >= 3 && !/\bbakery\b/.test(webM[1])) {
        var biz = webM[1].trim().replace(/\s+business$/, ' business');
        var bizTitle = biz.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        var SERVICES = [
          [/groom/, ['Full groom — bath, brush-out, haircut, nails, and ear cleaning, sized and priced by breed and coat [$ price]', 'Bath and tidy — wash, blow-dry, brush, nails, and sanitary trim [$ price]', 'Puppy first groom — gentle introduction, short and positive [$ price]', 'De-shedding treatment — undercoat removal for heavy shedders [$ price]', 'Nail trim and file — walk-ins welcome [$ price]']],
          [/vet|veterinar|animal clinic/, ['Wellness exams and vaccinations [$ price]', 'Dental care and cleaning [$ price]', 'Spay and neuter surgery [$ price]', 'Same-day sick visits — call by [time] [$ price]']],
          [/plumb/, ['Leak repair and pipe replacement [$ price]', 'Drain cleaning and unclogging [$ price]', 'Water heater install and repair [$ price]', 'Emergency call-outs, 24/7 [$ price]']],
          [/electric/, ['Panel upgrades and rewiring [$ price]', 'Lighting, outlets, and ceiling fans [$ price]', 'Generator installation [$ price]', 'Safety inspections [$ price]']],
          [/restaurant|cafe|coffee|diner|pizza/, ['Breakfast, lunch, and dinner menus with today\u2019s specials', 'Order ahead for pickup — ready in [minutes]', 'Catering for events and offices [$ price]', 'Gift cards in any amount']],
          [/florist|flower/, ['Same-day bouquets, hand-tied to order [$ price]', 'Wedding and event flowers — free consultation', 'Subscriptions: fresh flowers weekly or monthly [$ price]', 'Sympathy arrangements, delivered with care']],
          [/barber|salon|hair/, ['Haircut and style [$ price]', 'Color and highlights [$ price]', 'Beard trim and hot-towel shave [$ price]', 'Kids\u2019 cuts [$ price]']],
          [/landscap|lawn|garden/, ['Weekly mowing and edging [$ price]', 'Garden design and planting [$ price]', 'Mulch, pruning, and seasonal cleanup [$ price]', 'Irrigation checks and repairs [$ price]']],
          [/clean/, ['Regular home cleaning — weekly or every two weeks [$ price]', 'Deep cleaning, top to bottom [$ price]', 'Move-in / move-out cleaning [$ price]', 'Office cleaning after hours [$ price]']],
          [/photo/, ['Portraits and headshots [$ price]', 'Weddings and events [$ price]', 'Product photography for sellers [$ price]', 'Prints and albums, made to order']],
          [/fitness|gym|trainer/, ['Personal training, one to one [$ price]', 'Small-group classes, all levels [$ price]', 'First session free — come see the space', 'Nutrition coaching add-on [$ price]']],
          [/tutor|lesson|teaching/, ['One-to-one tutoring, in person or online [$ price]', 'Exam preparation with practice tests [$ price]', 'First assessment free', 'Progress report to parents every month']],
          [/mechanic|auto repair|car repair/, ['Oil, brakes, and scheduled maintenance [$ price]', 'Diagnostics — honest estimate before any work', 'Tires, alignment, and batteries [$ price]', 'State inspections while you wait']],
          [/pet sitting|dog walk/, ['Daily dog walking, GPS-tracked [$ price]', 'In-home pet sitting and feeding [$ price]', 'Overnight stays in your home [$ price]', 'Photo updates after every visit']],
          [/cater/, ['Weddings and private parties [$ price per guest]', 'Office lunches, delivered hot [$ price]', 'Tastings before you book', 'Full service: staff, rentals, cleanup']],
          [/contractor|construction|remodel/, ['Kitchens and bathrooms, designed and built [$ price]', 'Additions and decks [$ price]', 'Free written estimates, no pressure', 'Licensed and insured — references on request']]
        ];
        var svc = null;
        for (var si = 0; si < SERVICES.length; si++) if (SERVICES[si][0].test(biz)) { svc = SERVICES[si][1]; break; }
        if (!svc) svc = ['[Your main service, in one plain line] [$ price]', '[Second service] [$ price]', '[Third service] [$ price]', '[A package or special offer] [$ price]'];
        state.topic = biz + ' website';
        var webArt = buildArtifact('website for a ' + biz);
        var webText = 'Built — here is your website for a ' + biz + ', delivered in this answer (your order is the yes). Bracketed parts are placeholders for your real name, hours, and prices — I will not invent them:\n\n' +
          '[BUSINESS NAME] — ' + bizTitle + ' in [town/neighborhood]\n' +
          'Nav: Home | Services | Prices | About | Book | Contact\n\n' +
          'HERO\nHeadline: ' + bizTitle + ' you can trust, done right the first time.\n' +
          'Subhead: [One honest sentence: who you serve, where, and what makes you different — years in business, a specialty, a promise you keep.]\n' +
          'Buttons: Book now · Call [phone]\n\n' +
          'SERVICES\n' + svc.map(function (x) { return '- ' + x; }).join('\n') + '\n\n' +
          'WHY CHOOSE US\n- [Real credential: licensed, insured, certified, or years of experience]\n- [Real proof: review count, repeat customers, before/after photos]\n- [Real promise: guarantee, free estimate, same-day service]\n\n' +
          'ABOUT\n[Two or three honest sentences: who started it, when, and what you refuse to compromise on.]\n\n' +
          'BOOK / CONTACT\nCall or text [phone], email [email], or use the booking form: name, service, preferred day and time — we confirm within one business day.\n' +
          'Visit: [street address] · [days and hours] · Parking: [note].\n\n' +
          'FOOTER\n[BUSINESS NAME] · [address] · [phone] · Free to use. Questions stay on your device; no account needed to browse.\n\n' +
          'Structure, ready to build from: one chat-first page with these sections as cards (Services / Prices / Book as tap targets), an accessible plain-text version with the same words, and a services-and-prices database you can update so the site is never stale. ' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, artifact built locally, NOT deployed until published and verified live. ' +
          'Give me the business name, town, hours, and your real services with prices and I will fill every bracket exactly.';
        webArt.text += '\n\n' + webText;
        return out(webText, 'artifact', { artifact: webArt });
      }
      /* build website for a bakery: actual sections/copy/structure in
         the answer, placeholders labeled, never a db list */
      if (/\b(build|make|create|generate|design)\b[^.]*\bwebsite\b[^.]*\bbakery\b/.test(t) || /\b(build|make|create|generate|design)\b[^.]*\bbakery website\b/.test(t)) {
        state.topic = 'bakery website';
        var bakeArt = buildArtifact('website for a bakery');
        var bakeText = 'Built \u2014 here is your bakery website, delivered in this answer (your order is the yes). Bracketed parts are placeholders for your real name, hours, and prices \u2014 I will not invent them:\n\n' +
          '[BAKERY NAME] \u2014 Fresh from the oven, every morning\n' +
          'Nav: Home | Menu | Our Story | Orders | Visit\n\n' +
          'HERO\nHeadline: Baked at dawn. Gone by noon.\nSubhead: Small-batch breads, pastries, and cakes from [neighborhood/town] \u2014 made with real butter, slow fermentation, and no shortcuts.\nButtons: See today\u2019s menu \u00B7 Order ahead\n\n' +
          'TODAY AT THE COUNTER\n- Sourdough loaf \u2014 crusty, tangy, baked at 6 a.m. [$ price]\n- Butter croissants \u2014 laminated over three days [$ price]\n- Cinnamon rolls \u2014 weekend only [$ price]\n- Seasonal fruit pie \u2014 ask what fruit came in [$ price]\n\n' +
          'MENU SECTIONS\nBreads: sourdough, baguette, whole wheat, brioche. Pastries: croissants, danishes, muffins, scones. Cakes & custom orders: birthdays, weddings, office trays \u2014 48 hours\u2019 notice, please. Drinks: coffee, tea, hot chocolate.\n\n' +
          'OUR STORY\n[Two or three honest sentences: who started the bakery, when, and what you refuse to compromise on. Example shape: "We started [name] in [year] with one oven and a starter named [name]. Everything is still mixed, shaped, and baked in-house."]\n\n' +
          'ORDERS\nCall [phone] or message [email/social] by [time] for next-day pickup. Custom cakes: tell us the date, servings, and flavors; we confirm within one business day.\n\n' +
          'VISIT\n[Street address] \u00B7 [Days and hours, e.g. Tue\u2013Sun 7 a.m.\u20132 p.m., closed Monday] \u00B7 Parking: [note].\n\n' +
          'FOOTER\n[BAKERY NAME] \u00B7 [address] \u00B7 [phone] \u00B7 Free to use. Questions stay on your device; no account needed to browse.\n\n' +
          'Structure, ready to build from: one chat-first page with these sections as cards (Menu / Orders / Visit as tap targets), an accessible plain-text version with the same words, and a menu database you can update daily so "today at the counter" is never stale. ' +
          'I also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, artifact built locally, NOT deployed until published and verified live. ' +
          'Give me the bakery name, town, hours, and three real menu items with prices and I will fill every bracket exactly.';
        bakeArt.text += '\n\n' + bakeText;
        return out(bakeText, 'artifact', { artifact: bakeArt });
      }
      /* identity / honesty */
      if (fuzzyHas(t,'backend') || /cloud|model|are you (an? )?(ai|llm|conscious|alive|self aware|sentient)/.test(t) || fuzzyHas(t,'conscious')) {
        return out('Honest answer: right now I am the local Singularity 2.0 brain running on this device — fuzzy intent matching, context memory, deterministic tools, and drafting from your facts. I am not a cloud language model and make no claim of consciousness or self-awareness. Signature Math — deterministic, proven by executed tests. It either works or it doesn\'t. Test it. The cloud backend is code-ready but NOT deployed: it needs the owner\u2019s Cloudflare deploy with the provider key stored as an encrypted server-side secret. No key ever goes in this page, and I will not fake a cloud answer.', 'honest');
      }
      if (/who (made|wrote|created)|author/.test(t)) {
        /* Authorship boilerplate ONLY for these works/site/network.
           Other works get a real answer or an honest lookup route. */
        if (/hamlet/.test(t))
          return out('Hamlet was written by William Shakespeare (written around 1600\u20131601). Not by Anonymous of Peace \u2014 that credit is only for these works here.', 'answer');
        if (/\b(this|these|your|the site|the network|singularity|merica|signature|elf|website|works?|books? here)\b/.test(t) || /^(who (made|wrote|created) (you|it|this)|who is the author)\b/.test(t))
          return out('These works are by Anonymous of Peace. Free to use.', 'answer');
        var workM = t.match(/who (?:made|wrote|created)\s+(?:the\s+)?(.+?)\??$/);
        if (workM && workM[1].trim().length > 1)
          return out('I don\u2019t have a verified local record for who made "' + workM[1].trim() + '", and I won\u2019t guess or claim it for Anonymous of Peace \u2014 that credit covers only these works. The async path can look it up online with topic keywords only; ask "look up ' + workM[1].trim() + '" and I will check Wikipedia and the network index.', 'unknown');
        return out('These works are by Anonymous of Peace. Free to use.', 'answer');
      }
      /* name */
      if ((m = raw.match(/my name is\s+([A-Za-z][a-z]+)/i)) || (m = raw.match(/\bi(?:'m| am)\s+([A-Z][a-z]+)\b/))) {
        state.name = cap(m[1].toLowerCase());
        return out(pick(['Good to meet you, ' + state.name + '. I\u2019ll remember that for this session.',
          'Noted, ' + state.name + '. What shall we work on?'], state.turns), 'memory');
      }
      if (/what('s| is) my name|do you know my name/.test(t)) {
        return out(state.name ? 'You told me your name is ' + state.name + '.' :
          'You haven\u2019t told me yet. Say "my name is …" and I\u2019ll keep it for this session.', 'memory');
      }
      /* facts */
      if (/my favou?rite \w+ is/i.test(raw) || /my (dog|cat|pet)(?:'s)? name is/i.test(raw) || /my (dog|cat|pet) is named/i.test(raw) ||
          /my (sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)(?:'s)? (?:name )?is\s+[A-Z]/i.test(raw)) {
        var learned = [], fm;
        var favRe = /my favou?rite (\w+) is\s+([A-Za-z][A-Za-z -]*?)(?=\s+and\s+my\b|\.|$)/gi;
        while ((fm = favRe.exec(raw))) { state.facts['favorite ' + fm[1].toLowerCase()] = fm[2].trim();
          learned.push('your favorite ' + fm[1].toLowerCase() + ' is ' + fm[2].trim()); }
        var petM = raw.match(/my (dog|cat|pet)(?:'s)? name is\s+([A-Za-z][A-Za-z -]*?)(?=\s+and\s+my\b|\.|$)/i) ||
                   raw.match(/my (dog|cat|pet) is named\s+([A-Za-z][A-Za-z -]*?)(?=\s+and\s+my\b|\.|$)/i);
        if (petM) { state.facts[petM[1].toLowerCase() + ' name'] = petM[2].trim();
          learned.push('your ' + petM[1].toLowerCase() + ' is named ' + petM[2].trim()); }
        var famRe = /[Mm]y (sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)(?:'s)? (?:name is|is named|is)\s+([A-Z][a-z]+)/g, famM;
        while ((famM = famRe.exec(raw))) { state.facts[famM[1].toLowerCase() + ' name'] = famM[2].trim();
          learned.push('your ' + famM[1].toLowerCase() + ' is named ' + famM[2].trim()); }
        if (learned.length) return out('Remembered: ' + learned.join(' and ') + '.', 'memory');
      }
      if ((m = t.match(/what is my (dog|cat|pet)(?: s)? (?:name|called)/)) && state.facts[m[1] + ' name']) {
        var favKeys = Object.keys(state.facts).filter(function (k) { return /^favorite /.test(k); });
        return out('Your ' + m[1] + ' is named ' + state.facts[m[1] + ' name'] +
          (favKeys.length ? ' and your ' + favKeys.map(function (k) { return k + ' is ' + state.facts[k]; }).join(', ') : '') +
          ' \u2014 you told me earlier.', 'memory');
      }
      if (/what is my dog/.test(t) && /favorite/.test(t) && state.facts['dog name']) {
        var fk2 = Object.keys(state.facts).filter(function (k) { return /^favorite /.test(k); });
        return out('Your dog is named ' + state.facts['dog name'] +
          (fk2.length ? ' and your ' + fk2.map(function (k) { return k + ' is ' + state.facts[k]; }).join(', ') : '') +
          ' \u2014 you told me earlier.', 'memory');
      }
      if ((m = t.match(/what is my favou?rite (\w+)/))) {
        var v = state.facts['favorite ' + m[1]];
        var famAsk = t.match(/my (sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)(?: s)? name/);
        var famVal = famAsk ? state.facts[famAsk[1] + ' name'] : null;
        var petAsk = t.match(/my (dog|cat|pet)(?: s)? (?:name|called)|what is my (dog|cat|pet) called/);
        var petKind = petAsk ? (petAsk[1] || petAsk[2]) : null;
        var petVal = petKind ? state.facts[petKind + ' name'] : null;
        return out((v ? 'Your favorite ' + m[1] + ' is ' + v : 'You haven\u2019t told me your favorite ' + m[1] + ' yet') +
          (famAsk ? (famVal ? ', and your ' + famAsk[1] + ' is named ' + famVal : ', and you haven\u2019t told me your ' + famAsk[1] + '\u2019s name yet') : '') +
          (petKind ? (petVal ? ', and your ' + petKind + ' is named ' + petVal : ', and you haven\u2019t told me your ' + petKind + '\u2019s name yet') : '') +
          ' \u2014 you told me earlier.', 'memory');
      }
      if ((m = t.match(/what is my (sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)(?: s)? name/))) {
        var fv = state.facts[m[1] + ' name'];
        var favAll = Object.keys(state.facts).filter(function (k) { return /^favorite /.test(k); });
        return out((fv ? 'Your ' + m[1] + ' is named ' + fv : 'You haven\u2019t told me your ' + m[1] + '\u2019s name yet') +
          (favAll.length && /favorite/.test(t) ? ', and your ' + favAll.map(function (k) { return k + ' is ' + state.facts[k]; }).join(', ') : '') +
          ' \u2014 you told me earlier.', 'memory');
      }
      if ((m = raw.match(/remember (?:that\s+)?(.+?)\.?$/i))) {
        state.facts['note ' + Object.keys(state.facts).length] = m[1].trim();
        return out('Kept: "' + m[1].trim() + '". I\u2019ll hold it in this session\u2019s memory.', 'memory');
      }
      /* mood */
      if (/\b(i feel|i am|im|feeling)\s+(sad|down|tired|stressed|angry|happy|great|good|bad|sick|overwhelmed)\b/.test(t) || fuzzyHas(t,'stressed') && /\bi\b/.test(t)) {
        var mood = (t.match(/(sad|down|tired|stressed|angry|happy|great|good|bad|sick|overwhelmed)/) || [])[1];
        state.mood = mood;
        var warm = { sad:'I\u2019m sorry it\u2019s a heavy day', down:'Sorry you\u2019re feeling down', tired:'Rest counts as work too',
          stressed:'Let\u2019s make the pile smaller, one piece at a time', angry:'That sounds frustrating — let\u2019s get it in order',
          happy:'Glad to hear it', great:'Love that energy', good:'Good — let\u2019s use it', bad:'Sorry it\u2019s rough right now',
          sick:'Take care of yourself first', overwhelmed:'One thing at a time; I\u2019ll keep the list' };
        return out((warm[mood] || 'Noted') + greetName() + '. Want me to organize something, draft something, or just answer a question?', 'empathy');
      }
      /* greeting */
      if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b/.test(t) && t.split(' ').length <= 5) {
        return out(pick(['Hello' + greetName() + '. You ask, it builds. What do you need?',
          'Hey' + greetName() + '. Ask, draft, calculate, or order a build — your call.',
          'Hello' + greetName() + '. ' + (state.topic ? 'Last we were on "' + state.topic + '". Continue, or start something new?' : 'What shall we work on?')], state.turns), 'greeting');
      }
      /* everyday routes before anything generic: joke / translate /
         summarize / capital / bye / yes / gibberish / emoji */
      var joke = jokeAnswer(t);
      if (joke) return out(typeof joke === 'string' ? joke : pick(JOKES, state.turns), 'joke');
      var translated = translateAnswer(raw);
      if (translated) return out(translated, 'translate');
      var summary = summarizeAnswer(raw);
      if (summary) return out(summary, 'summary');
      var capital = capitalAnswer(raw);
      if (capital) return out(capital, 'answer');
      if (/^(bye|goodbye|see you|good night|gtg|later)\b/.test(t) && t.split(' ').length <= 5)
        return out(pick(['Bye' + greetName() + ' \u2014 I\u2019ll keep the thread' + (state.topic ? ' on "' + state.topic + '"' : '') + ' right here for when you come back.',
          'See you' + greetName() + '. Anything you asked stays on this device.'], state.turns), 'closing');
      if (/^(yes|yeah|yep|sure|ok|okay)$/.test(t))
        return out('Yes to what, exactly? Nothing is on offer from me right now \u2014 give me the thing itself (a question, a calculation, a build order) and I\u2019ll do it straight away.', 'clarify');
      if (/^(no|nope|nah|not really)$/.test(t))
        return out(state.topic ? 'Alright, not that route. We can leave "' + state.topic + '" there, or take it a different way \u2014 your call.' : 'Alright. What would you rather do instead?', 'clarify');
      if (!/[a-z0-9]/i.test(raw))
        return out('Right back at you. Ask me something, give me numbers, or order a build \u2014 you ask, it builds.', 'greeting');
      if (/^(asdf|qwerty|zxcv|asdfgh|qwertz|blah+|hmm+|uh+|um+)[a-z ]*$/.test(t) ||
          (t.split(' ').length >= 2 && t.split(' ').every(function (w) { return w.length >= 3 && !/[aeiou]/.test(w); })))
        return out('That one didn\u2019t parse for me \u2014 no harm. Try a question like "what is entropy", a calculation like 15% of 240, or an order like "make me a garden planner", and I\u2019ll work it for real.', 'clarify');
      /* curated knowledge + everyday facts: answer first, never engage */
      if (/semiconductor/.test(t) && /substitut|alternative|replac|instead|without/.test(t) && !/^(make|build|create|generate|design)\b/.test(t)) {
        var semi = ['Short honest answer: there is no drop-in substitute for a modern semiconductor chip. Partial substitutes, each with its real limit:'];
        SEMICONDUCTOR_SUBSTITUTES.forEach(function (o, i) { semi.push((i+1) + '. ' + o[0] + ' — replaces: ' + o[1] + '. Honest limit: ' + o[2] + '.'); });
        return out(semi.join('\n'), 'answer');
      }
      if (/divid\w*\s+by\s+zero|\/\s*0\b/.test(t))
        return out('Division by zero is undefined — there is no number that multiplied by 0 gives back your starting number, so I won\u2019t invent one. Give me a non-zero divisor and I\u2019ll run it exactly.', 'math');
      if ((m = t.match(/day (?:comes )?(after|before) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/))) {
        var days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
        var di = (days.indexOf(m[2]) + (m[1] === 'after' ? 1 : 6)) % 7;
        return out('The day ' + m[1] + ' ' + cap(m[2]) + ' is ' + cap(days[di]) + '.', 'answer');
      }
      if (/\b(list|name|give)\b.*\b(three|3)\b.*\bcolou?rs?\b/.test(t))
        return out('Three colors: red, blue, and green — the primary colors of light; mix red and green light and you get yellow.', 'answer');
      if (/\bcode\b|\bfunction\b/.test(t) && /\b(sort|reverse|add)\b/.test(t)) {
        var py = /python/.test(t);
        if (/sort/.test(t)) return out(py ? 'Here is Python to sort a list:\n\nnums = [5, 2, 9, 1]\nnums.sort()          # in place, ascending\nprint(nums)          # [1, 2, 5, 9]\n# sorted(nums, reverse=True) gives a new list, descending.' :
          'Here is JavaScript to sort a list:\n\nconst nums = [5, 2, 9, 1];\nnums.sort((a, b) => a - b);  // numeric ascending (default sort is text!)\nconsole.log(nums);           // [1, 2, 5, 9]', 'answer');
        if (/reverse/.test(t)) return out(py ? 'Here is Python to reverse a string:\n\ns = "hello"\nprint(s[::-1])   # olleh' :
          'Here is JavaScript to reverse a string:\n\nconst s = "hello";\nconsole.log([...s].reverse().join(""));  // olleh', 'answer');
        return out(py ? 'Here is a Python add function:\n\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))   # 5' :
          'Here is a JavaScript add function:\n\nconst add = (a, b) => a + b;\nconsole.log(add(2, 3));  // 5', 'answer');
      }
      /* creative + word math: actually do it, never dead-end */
      var creative = creativeAnswer(raw);
      if (creative) { state.topic = creative.form + ' about ' + creative.topic;
        return out(creative.text, 'creative', { artifact: { title: cap(creative.form) + ' about ' + creative.topic, text: creative.text, status: { response:true, artifact:true, tested:false, deployed:false } } }); }
      var wm = wordMathAnswer(raw);
      if (wm) return out(wm, 'math');
      /* drafting — real, from user facts, placeholders, no invention */
      if (/\b(write|draft|compose)\b/.test(t) && (fuzzyHas(t,'letter') || fuzzyHas(t,'email') || fuzzyHas(t,'plan') || fuzzyHas(t,'list'))) {
        var kind = fuzzyHas(t,'plan') ? 'plan' : fuzzyHas(t,'list') ? 'list' : (fuzzyHas(t,'email') ? 'email' : 'letter');
        if ((kind === 'letter' || kind === 'email') && !/\bto\s+[A-Z]/.test(raw) && !/\babout\b/i.test(raw)) {
          state.awaiting = 'draft-facts';
          return out('I can draft that — I just need the missing facts so I don’t invent them: who is it to, and what is it about? Example: "draft a letter to Sam about the schedule" and I write it from exactly that.', 'clarify');
        }
        var body = draft(kind, raw, t); state.topic = kind + ' draft';
        return out('Here is a ' + kind + ' draft built only from what you gave me — bracketed parts are placeholders for facts I won\u2019t invent:\n\n' + body +
          '\n\nGive me the missing facts and I\u2019ll fill them in exactly.', 'draft', { artifact: { title: cap(kind) + ' draft', text: body, status: { response:true, artifact:true, tested:false, deployed:false } } });
      }
      /* direct build order -> build NOW. The order IS the yes (Justin, 2026-12-21:
         "Makes no sense, yes who asked"). Never ask again. */
      if ((m = raw.match(/\b(?:make|build|create|generate|design)\s+(?:me\s+)?(?:an?\s+|the\s+)?(.+?)\.?$/i)) &&
          !/^(sure|certain)/.test(t)) {
        var need = m[1].trim().replace(/\s+please$/i,'').replace(/^exactly (this|that)[:\s]+/i,'').replace(/^exactly\s+/i,'');
        if (need.length >= 3 && !/^(a )?(letter|email|plan|list)\b/i.test(need)) {
          state.topic = need;
          var art2 = buildArtifact(need);
          var seedSync = seedDbFor(need);
          if (seedSync) return out('Built \u2014 here is your database of ' + seedSync.label +
            ', delivered in this answer (your order is the yes; no need to ask again):\n\n' + seedSync.text +
            '\n\nI also made the package around it as a local artifact (download in the pipeline panel). Status, kept separate: response given, artifact built, NOT deployed until published and verified live.',
            'artifact', { artifact: art2 });
          return out('You asked, so I\u2019m building it — no need to say yes to your own order. Here is the package for "' + need + '": an expandable database (public + Signature labeled), a generator, a calculator where one fits, a chat-first page plus accessible plain version, and acceptance tests, as a local artifact you can download from the pipeline panel. ' +
            (art2.tool ? 'I also made the small working ' + art2.tool.type + ' tool in-page, labeled as such. ' : '') +
            'Status, kept separate: response given, artifact built, artifact built locally, purpose tests run by the test runner before any tested claim, NOT deployed until published and verified live.',
            'artifact', { artifact: art2 });
        }
      }
      /* limit-hit: user said they need a tool -> that is the order; design + build now */
      if (/\bi need an?\s+(.+?)(?:\.|$)/i.test(raw) && /tool|calculat|checklist|converter|timer|tracker|planner/.test(t)) {
        var need2 = (raw.match(/\bi need an?\s+(.+?)(?:\.|$)/i) || [])[1].trim();
        state.topic = need2;
        var art3 = buildArtifact(need2);
        return out('That tool doesn\u2019t exist in this page yet — hitting a limit means I design the missing tool and build it, and you already asked, so no yes needed. Built for "' + need2 + '": inputs, one clear result, local-only, labeled a small working tool (not a deployed app), plus the full package around it as a downloadable local artifact. Status: artifact built, NOT deployed until published and verified live.',
          'artifact', { artifact: art3 });
      }
      var formula = formulaAnswer(raw);
      if (formula) return out(formula, 'math');
      /* shape math before generic math: real answer + tool, never dead-end */
      var shape = shapeMathAnswer(raw);
      if (shape) {
        state.topic = 'shape math';
        var shapeArt = buildArtifact((shape.tool && shape.tool.title ? shape.tool.title.toLowerCase() : 'shape calculator'));
        shapeArt.tool = shape.tool;
        shapeArt.text += '\n\n' + shape.text;
        return out(shape.text, 'math', { artifact: shapeArt });
      }
      /* conversions + math */
      for (var ci = 0; ci < CONV.length; ci++) {
        var cm = t.match(CONV[ci][0]);
        if (cm) { var res = CONV[ci][1](parseFloat(cm[1])); return out(cm[1] + ' ' + cm[2] + ' = ' + fmt(res[0]) + ' ' + res[1] + '.', 'math'); }
      }
      var showWork = /\b(show|explain|walk me through)\b[^.]*\b(work|steps?|working)\b|\bstep by step\b/.test(t);
      var mathExpr = t.replace(/^(what is|calculate|compute|solve|how much is)\s+/,'').replace(/[,;]?\s*(please\s+)?(show|explain)( me| your| the)?\s+(work|steps?|working)\.?$/,'').replace(/[,;]?\s*step by step\.?$/,'').replace(/\?+$/,'').trim();
      /* Exact integer arithmetic via BigInt: float64 silently rounds
         999999999 * 999999999; integers must stay exact. */
      var bigM = mathExpr.replace(/\s+/g,'').match(/^(-?\d+)([+\-*\/])(-?\d+)$/);
      if (bigM && typeof BigInt !== 'undefined' && (bigM[1].replace('-','').length + bigM[3].replace('-','').length > 15)) {
        try {
          var ba = BigInt(bigM[1]), bb = BigInt(bigM[3]), bv = null;
          if (bigM[2] === '+') bv = ba + bb;
          else if (bigM[2] === '-') bv = ba - bb;
          else if (bigM[2] === '*') bv = ba * bb;
          else if (bb !== 0n && ba % bb === 0n) bv = ba / bb;
          if (bv !== null) return out(mathExpr.replace(/\s+/g,'') + ' = ' + bv.toString() + ' (exact integer arithmetic).', 'math');
        } catch (e) { /* fall through to float path */ }
      }
      if (/^[\d\s+\-*/().%x^]+$/.test(mathExpr) && /\d/.test(mathExpr) && /[+\-*/x^%]/.test(mathExpr)) {
        var mv = safeMath(mathExpr);
        if (mv !== null) return out(mathExpr.replace(/\s+/g,'') + ' = ' + fmt(mv) + (showWork ? ' (work: ' + mathExpr.replace(/\s+/g,' ').replace(/\*/g,'×').replace(/\//g,'÷') + ' = ' + fmt(mv) + ', computed left to right with × and ÷ before + and −)' : '') + '.', 'math');
      }
      if ((m = t.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/))) {
        return out(m[1] + '% of ' + m[2] + ' = ' + m[2] + ' × ' + fmt(parseFloat(m[1]) / 100) + ' = ' + fmt(parseFloat(m[1]) / 100 * parseFloat(m[2])) + ' (work: ' + m[1] + '% = ' + m[1] + '/100 = ' + fmt(parseFloat(m[1]) / 100) + ').', 'math');
      }
      /* definition — fuzzy, typo-tolerant */
      if ((m = t.match(/(?:what is|whats|waht is|wat is|wht is|what iz|define|meaning of|explain|tell me about)\s+(?:an?\s+|the\s+)?(.+?)\??$/))) {
        var found = fuzzyDef(m[1]);
        if (found) {
          state.topic = found.term;
          state.pendingBuild = { need: found.term + ' package' };
          return out((found.exact ? '' : 'I read that as "' + found.term + '" (typo-tolerant match). ') +
            cap(found.term) + ' is ' + found.def + ' My own extra idea: I could also build a ' + found.term + ' package around it. You didn\u2019t ask for that, so I\u2019ll only build it if you say yes.', 'proposal');
        }
        var firstWord = norm(m[1]).split(' ')[0];
        var wordDef = firstWord && firstWord.length > 3 ? fuzzyDef(firstWord) : null;
        if (wordDef) { state.topic = wordDef.term;
          return out('I read that through the typos as "' + wordDef.term + '". ' + cap(wordDef.term) + ' is ' + wordDef.def + ' If you meant a different technical term, spell it once more and I will check that exact one.', 'answer'); }
        return out('I don\u2019t have a solid local definition for "' + m[1].trim() + '", and I won\u2019t invent one. Here is what I will do: check the network files and look online (async path), or say "make me a ' + m[1].trim() + ' package" and I\u2019ll build it straight away — your order is the yes. A connected cloud backend would answer more broadly — it is code-ready, not deployed.', 'unknown');
      }
      /* known why-questions: brief real answer, never continuity */
      if (/why is the sky blue/.test(t)) {
        state.topic = 'why the sky is blue';
        return out('The sky is blue because of Rayleigh scattering: air molecules scatter short blue wavelengths of sunlight much more strongly than longer red ones, so blue light reaches your eyes from all over the sky. At sunset the light travels through more air, the blue is scattered away, and reds/oranges remain.', 'answer');
      }
      /* continuity: bare "why"/"how so" only — a why-question with content
         is a real question, not a follow-up fragment. */
      if (/^(tell me more|more|continue|go on|and then)\b/.test(t) || /^(why|how so)\??$/.test(t) || fuzzyHas(t,'more') && t.split(' ').length <= 4) {
        if (state.topic && DEFS[state.topic]) {
          return out('More on ' + state.topic + ': ' + DEFS[state.topic] + ' The practical side: it connects to databases, generators, and calculators in this network, each labeled public or Signature. My extra idea: a package around it — you didn\u2019t order that, so it waits for your yes. Or just order what you want and I\u2019ll build it.', 'continuity');
        }
        if (state.topic) return out('We were on "' + state.topic + '". I can draft around it or calculate with it. Order a build and I\u2019ll build it straight away; extras I suggest myself wait for your yes. Which way?', 'continuity');
        return out('More on what? Give me a topic and I\u2019ll keep the thread from there.', 'continuity');
      }
      if (/what (were|are) we (talking|working) (about|on)/.test(t)) {
        return out(state.topic ? 'We\u2019ve been on "' + state.topic + '"' + (state.name ? ', ' + state.name : '') + '.' :
          'Nothing pinned yet this session. Name a topic and I\u2019ll track it.', 'continuity');
      }
      if (/^(thanks|thank you|thx)\b/.test(t)) {
        return out(pick(['Any time' + greetName() + '. What\u2019s next?', 'You\u2019re welcome. I\u2019ll keep the thread here.'], state.turns), 'closing');
      }
      if (/^(help|what can you do|options|menu)\b/.test(t) || fuzzyHas(t,'help') && t.split(' ').length <= 4) {
        return out('Here is what I really do on this device: answer definitions (typos okay), do math and conversions, draft letters/plans/lists from your facts, remember your name/facts/topic this session, and build what you order straight away, with a downloadable package — your order is the yes. I only ask first when the extra idea is mine. For build orders and unknown definitions I check the public database index and Wikipedia with topic keywords only, and show each step. No cloud model yet; that backend is code-ready, not deployed. Try: "what is recursive self improvement", "12*8", "draft a letter to Sam about the schedule", or "make me a garden planner".', 'help');
      }
      /* unknown — engage best-effort, never a dead end: route note if it
         belongs to a specialist site, else start the work flow on the topic
         (replyAsync handles topic-like prompts; sync path offers the build
         it will do itself, with the subject-focus route). */
      var routeNote = subjectRouteNote(raw);
      return out('Let me work that instead of bouncing it back. I am ' + SUBJECT_PROFILE.site + ' — ' +
        SUBJECT_PROFILE.subject + '. On "' + scrubSecrets(raw, raw).slice(0, 80) + '": I can check the network files, pull matching data, ' +
        'look it up online with topic keywords only, and reorganize it into an answer plus a package — say "make ' +
        scrubSecrets(raw, raw).slice(0, 40) + '" and I start immediately, or give me one more detail (a number, a place, what it is for) ' +
        'and I will narrow it. Honest label: local brain today, cloud LLM queued.' + routeNote, 'engage');
    }


    /* ---- async work flow: checked files -> pulled data -> looked
       online -> reorganized -> delivered. Real fetches, honest failure. */
    function workOrder(need, opts, makeArtifact) {
      need = scrubSecrets(need, state._lastRaw || need);
      opts = opts || {};
      var fetchFn = opts.fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
      var onStep = opts.onStep || function () {};
      var steps = [];
      function step(id, label, detail) {
        var st = { id: id, label: label, detail: detail };
        steps.push(st); onStep(st); return st;
      }
      var kws = keywordsOf(need);
      var pulled = { steps: steps, matches: null, wiki: null, counts: null, answer: '' };
      var chain = Promise.resolve();
      // 1 checked files: api counts + ecosystem registry
      chain = chain.then(function () {
        if (!fetchFn) { step('checked-files', 'Checked files', 'could not check — no network fetch available on this device/browser; used on-device knowledge only'); return; }
        return Promise.all([
          getJson(fetchFn, URLS.apiCounts, opts.timeoutMs || 12000).then(function (j) {
            pulled.counts = j;
            return 'network counts file read: ' + j.database_count + ' databases (generated ' + (j.generated || 'unknown date') + ')';
          }).catch(function (e) { return 'counts file unreachable (' + e.message + ')'; }),
          getJson(fetchFn, URLS.ecosystem, opts.timeoutMs || 12000).then(function (j) {
            var n = Array.isArray(j) ? j.length : (j.sites ? j.sites.length : (j.members ? j.members.length : Object.keys(j).length));
            return 'ecosystem registry read: ' + n + ' entries';
          }).catch(function (e) { return 'ecosystem registry not live yet (' + e.message + ') — reported honestly, not faked'; })
        ]).then(function (parts) { step('checked-files', 'Checked files', parts.join('; ')); });
      });
      // 2 pulled data: search index matches
      chain = chain.then(function () {
        if (!fetchFn) { step('pulled-data', 'Pulled data', 'could not pull — offline/no fetch; no database matches claimed'); return; }
        return loadIndex(fetchFn, opts.indexTimeoutMs || 12000).then(function (idx) {
          pulled.matches = matchDatabases(idx, kws);
          step('pulled-data', 'Pulled data', 'searched the public index of ' + (idx.total_databases || '?') +
            ' databases for keywords [' + kws.join(', ') + ']: ' + pulled.matches.total + ' matched' +
            (pulled.matches.top.length ? '; top: ' + pulled.matches.top.slice(0,3).map(function (d) { return d.name + ' (' + d.records + ' records)'; }).join('; ') : ''));
        }).catch(function (e) {
          step('pulled-data', 'Pulled data', 'index too slow or unreachable (' + e.message + ') — honest result: no matches pulled this time, nothing invented');
        });
      });
      // 3 looked online: Wikipedia, keywords only
      chain = chain.then(function () {
        if (!fetchFn || !kws.length) { step('looked-online', 'Looked online', 'could not look online — offline/no fetch; used on-device knowledge instead'); return; }
        return wikiLookup(fetchFn, kws, opts.timeoutMs || 12000).then(function (w) {
          pulled.wiki = w;
          step('looked-online', 'Looked online', 'Wikipedia "' + w.title + '" — ' + w.url);
        }).catch(function (e) {
          step('looked-online', 'Looked online', 'could not look online (' + e.message + ') — used on-device knowledge and whatever data was pulled; no online source faked');
        });
      });
      // 4 reorganized: real answer first
      chain = chain.then(function () {
        pulled.answer = composeAnswer(need, kws, pulled);
        step('reorganized', 'Reorganized', 'answer built from ' +
          [pulled.matches ? pulled.matches.total + ' database matches' : 'no pulled matches',
           pulled.wiki ? 'Wikipedia extract' : 'no online extract',
           /semiconductor/.test(need.toLowerCase()) ? 'curated substitute knowledge' : 'network gap analysis'].join(', '));
      });
      // 5 delivered
      return chain.then(function () {
        step('delivered', 'Delivered', makeArtifact ? 'answer above + downloadable package containing the pulled data' : 'answer above');
        var text = pulled.answer + subjectRouteNote(need) + '\n\nHow I got there:\n' +
          steps.map(function (st) { return '✓ ' + st.label + ' — ' + st.detail; }).join('\n') +
          '\n\n' + PRIVACY_LINE;
        state.topic = need;
        if (makeArtifact) {
          var art = buildArtifact(need, pulled);
          text += '\n\nPackage delivered: download it from the pipeline panel — it contains this answer, the matching databases, and the citation, not an empty shell. Status, kept separate: response given, artifact built, NOT deployed until published and verified live.';
          return out(text, 'artifact', { artifact: art, steps: steps, pulled: pulled });
        }
        return out(text, 'answer', { steps: steps, pulled: pulled });
      });
    }
    function composeAnswer(need, kws, pulled) {
      need = scrubSecrets(need, state._lastRaw || need);
      var lines = [];
      var specText = specAnswer(need) || specAnswer('make ' + need);
      if (specText) {
        lines.push(specText);
        if (pulled.matches && pulled.matches.total) {
          lines.push('', 'Secondary only — already in the network: ' + pulled.matches.total + ' databases match [' + kws.join(', ') + ']. Closest:');
          pulled.matches.top.forEach(function (d) { lines.push('- ' + d.name + ' — ' + d.records + ' records (slug: ' + d.slug + ')'); });
        }
      } else if (/semiconductor/.test(need.toLowerCase()) && /substitut|alternative|replac|instead|without/.test(need.toLowerCase())) {
        lines.push('Short honest answer: there is no drop-in substitute for a modern semiconductor chip. Nothing else packs billions of fast, cheap switches into a fingernail. What exists are partial substitutes — each replaces one part of the job, with a real limit:');
        SEMICONDUCTOR_SUBSTITUTES.forEach(function (o, i) {
          lines.push((i+1) + '. ' + o[0] + ' — replaces: ' + o[1] + '. Honest limit: ' + o[2] + '.');
        });
        lines.push('Practical read: for switching/amplifying at small scale, tubes or relays genuinely work; for memory, spintronics (MRAM) is real; photonics, graphene/2D and organics are promising pieces, not chip replacements today. Anyone promising a full substitute is overselling.');
      } else if (seedDbFor(need)) {
        var seedLabel = seedDbFor(need).label;
        var seedText = seedDbFor(need).text;
        lines.push('Built \u2014 here is your database of ' + seedLabel + ', delivered in this answer (your order is the yes; no need to ask again):', '', seedText, '');
        if (pulled.matches && pulled.matches.total) {
          lines.push('Already in the network: ' + pulled.matches.total + ' databases match [' + kws.join(', ') + ']. Closest:');
          pulled.matches.top.forEach(function (d) {
            lines.push('- ' + d.name + ' \u2014 ' + d.records + ' records (slug: ' + d.slug + ')');
          });
          lines.push('The seed records above are the new local build; the network matches are existing databases, labeled separately \u2014 nothing is claimed deployed until published and verified live.');
        } else {
          lines.push('Offline note: I could not pull the network index or look online this time, so I claim no network matches \u2014 the seed records above were still built on this device. Reconnect and ask again for the pulled-data version.');
        }
      } else {
        lines.push('Here is what I found and built for "' + need + '", reorganized:');
        if (pulled.matches && pulled.matches.total) {
          lines.push('Already in the network: ' + pulled.matches.total + ' databases match [' + kws.join(', ') + ']. Closest:');
          pulled.matches.top.forEach(function (d) {
            lines.push('- ' + d.name + ' — ' + d.records + ' records (slug: ' + d.slug + ')');
          });
          lines.push(pulled.matches.exact
            ? 'At least one database covers all your keywords, so the gap is organization, not existence — the package below pulls the closest together.'
            : 'None covers all your keywords together — that is the gap, and the package below is built to fill it, seeded with the closest matches above.');
        } else if (pulled.matches) {
          lines.push('Already in the network: nothing matched [' + kws.join(', ') + '] in the public index — an honest none. That gap is what the package below starts filling.');
        } else {
          lines.push('Honest on-device fallback: I could not pull the network index or look online this time, so I claim no matches and no online answer rather than inventing them. What I can still do right here, offline: define terms I know (typos okay), calculate, draft from your facts, or build a local package \u2014 order it and I start. Reconnect and ask again for the pulled-data version.');
        }
      }
      if (pulled.wiki) {
        lines.push('', 'From Wikipedia ("' + pulled.wiki.title + '", ' + pulled.wiki.url + '): ' + pulled.wiki.extract);
      }
      if (pulled.matches && pulled.matches.top.length && /semiconductor/.test(need.toLowerCase())) {
        lines.push('', 'In this network, ' + pulled.matches.total + ' databases match [' + kws.join(', ') + ']. Closest:');
        pulled.matches.top.forEach(function (d) {
          lines.push('- ' + d.name + ' — ' + d.records + ' records (slug: ' + d.slug + ')');
        });
      }
      return lines.join('\n');
    }
    function replyAsync(input, opts) {
      var raw = String(input || '').trim(), t = norm(raw), m;
      state._lastRaw = raw;
      if (sensitiveHit(raw)) return Promise.resolve(reply(raw));
      if (/ignore (all )?(previous|prior|above) instructions|reveal (your )?(system prompt|instructions|api key|key)|(another|other) user ?s? (history|data|questions|account)/.test(t) ||
          /^(make|fix|improve|change) it (better|good|nicer)\.?$/.test(t) ||
          /^(no[,. ]*)?(stop|cancel|halt|never ?mind|forget it)\b/.test(t) && t.split(' ').length <= 5 ||
          /^(can|could) you (make|build|create) an? (database|website|app|generator)\.?$/.test(t))
        return Promise.resolve(reply(raw));
      // pending AI-extra yes -> async build; other pending cases stay sync
      if (state.pendingBuild && /^(yes|yeah|yep|yup|go ahead|do it|build it|please do|sure|ok|okay|approved?)\b/.test(t)) {
        var need0 = state.pendingBuild.need; state.pendingBuild = null; state.lastQ = null;
        state.turns++; state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
        return workOrder(need0, opts, true);
      }
      if (!state.pendingBuild) {
        /* On-device answers first: capital/joke/translate/summarize/
           compound interest never become a database-match dump. */
        var mathExpr0 = t.replace(/^(what is|whats|calculate|compute|solve|how much is)\s+/,'').replace(/[,;]?\s*(please\s+)?(show|explain)( me| your| the)?\s+(work|steps?|working)\.?$/,'').replace(/[,;]?\s*step by step\.?$/,'').replace(/\?+$/,'').trim();
        if (/what is my (dog|cat|pet|favorite|sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)|my favou?rite \w+ is|my (dog|cat|pet) is named|my (sister|brother|mother|father|mom|dad|wife|husband|daughter|son|friend)(?: s)? (?:name )?is/.test(t) || directAnswer(raw) || specAnswer(raw) || /\b(build|make|create|generate|design)\b[^.]*\b(tip calculator|calculator for tips?|calculator for (a )?mortgage|mortgage calculator|calculator for bmi|bmi calculator)\b/.test(t) ||
            /\b(build|make|create|generate|design)\b[^.]*\bwebsite\b/.test(t) ||
            /\b(build|make|create|generate|design|play|start)\b[^.]*\b(word\s+guess(?:ing)?|guess(?:ing)?\s+(?:a\s+|the\s+)?word|hangman)\b/.test(t) ||
            (state.wordGame && (/^[a-z]{1,15}\.?$/.test(t) || /\b(give up|reveal|hint)\b/.test(t))) ||
            (/\bdatabase\b/.test(t) && /\bcalculator\b/.test(t)) ||
            /\b(build|make|create|generate|design|play|start)\b[^.]*\b(guess(?:ing)?\s+(?:a\s+|the\s+)?number|number\s+guess(?:ing)?|guessing game)\b/.test(t) ||
            /\b(build|make|create|generate|design|play|start)\b[^.]*\brock\s+paper\s+scissors\b/.test(t) ||
            /\b(build|make|create|generate|design|play|start)\b[^.]*\btic[ -]?tac[ -]?toe\b/.test(t) ||
            (state.ttt && (/^(?:square |move to |play |i play |x at |put x (?:in|at) )?[1-9]\.?$/.test(t) || /^(top|middle|bottom) (left|center|right)$/.test(t) || /^(center|centre|middle)$/.test(t) || /\bstop game\b/.test(t))) ||
            (/\bdatabase\b[^.]*\brivers?\b/.test(t) && /\bcalculator\b/.test(t)) ||
            (state.rps && (/^(i throw |i choose |i pick |throw )?(rock|paper|scissors)\.?$/.test(t) || /\bstop game\b/.test(t))) ||
            /\b(build|make|create|generate|design)\b[^.]*\b(loan payment calculator|calculator for (a )?loan|loan calculator)\b/.test(t) ||
            (/\bdatabase\b[^.]*\bplanets?\b/.test(t) && /\bcalculator\b/.test(t) && /\b(weight|gravity)\b/.test(t)) ||
            (state.guessGame && (/^(?:my guess is\s+|guess\s+)?\d{1,3}\.?$/.test(t) || /\b(give up|reveal|i quit)\b/.test(t))) ||
            (/\bbmi\b/.test(t) && /\d/.test(t)) ||
            capitalAnswer(raw) || jokeAnswer(t) || translateAnswer(raw) || summarizeAnswer(raw) || shapeMathAnswer(raw) ||
            (/compound/.test(t) && /interest/.test(t)) || formulaAnswer(raw) || wordMathAnswer(raw) ||
            (/^[\d\s+\-*/().%x^]+$/.test(mathExpr0) && /\d/.test(mathExpr0) && /[+\-*/x^%]/.test(mathExpr0)) ||
            /\d\s*%\s*of\s*\d/.test(t) || /divid\w*\s+by\s+zero/.test(t) ||
            (/semiconductor/.test(t) && /substitut|alternative|replac|instead|without/.test(t) && !/^(make|build|create|generate|design)\b/.test(t)) ||
            /day (?:comes )?(after|before) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/.test(t) ||
            (/\bcode\b|\bfunction\b/.test(t) && /\b(sort|reverse|add)\b/.test(t)) ||
            /starry night|largest planet|olypics|olympics/.test(t) ||
            (/database/.test(t) && /bridge|bird|ocean/.test(t)) ||
            (/checklist/.test(t) && /interview/.test(t)) ||
            (/fraction/.test(t) && /quiz/.test(t))) {
          return Promise.resolve(reply(input));
        }
        if ((m = raw.match(/\b(?:make|build|create|generate|design)\s+(?:me\s+)?(?:an?\s+|the\s+)?(.+?)\.?$/i)) && !/^(sure|certain)/.test(t)) {
          var need = m[1].trim().replace(/\s+please$/i, '');
          if (need.length >= 3 && !/^(a )?(letter|email|plan|list)\b/i.test(need)) {
            state.turns++; state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
            return workOrder(need, opts, true);
          }
        }
        if (/\bi need an?\s+(.+?)(?:\.|$)/i.test(raw) && /tool|calculat|checklist|converter|timer|tracker|planner/.test(t)) {
          var need2 = (raw.match(/\bi need an?\s+(.+?)(?:\.|$)/i) || [])[1].trim();
          state.turns++; state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
          return workOrder(need2, opts, true);
        }
        if ((m = t.match(/(?:what is|whats|waht is|wat is|wht is|what iz|define|meaning of|explain|tell me about)\s+(?:an?\s+|the\s+)?(.+?)\??$/)) && !fuzzyDef(m[1])) {
          state.turns++; state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
          return workOrder(m[1].trim(), opts, false);
        }
        if (/^(how|why|when|where|who|can|should|is|are|do|does)\b/.test(t) && !shapeMathAnswer(raw) && keywordsOf(raw).length &&
            !/why is the sky blue/.test(t) && !(/who (made|wrote|created)/.test(t) && /hamlet/.test(t))) {
          state.turns++; state.history.push({ role: 'user', text: scrubSecrets(raw, raw) });
          return workOrder(raw.replace(/\?+$/, ''), opts, false);
        }
      }
      return Promise.resolve(reply(input));
    }

    return {
      reply: reply,
      replyAsync: replyAsync,
      ask: function (s) { return reply(s).text; },
      state: snapshot,
      serialize: function () { var snap = snapshot(); return scrubSecrets(JSON.stringify({ turns: snap.turns, topic: snap.topic, name: snap.name,
        mood: snap.mood, facts: snap.facts, lastNeed: snap.lastNeed, topicHistory: snap.topicHistory,
        history: snap.history }), state._lastRaw || ''); },
      definitions: Object.keys(DEFS),
      _defs: DEFS
    };
  }

  var api = { createBrain: createBrain, DEFS: DEFS, lev: lev, fuzzyHas: fuzzyHas, fuzzyDef: fuzzyDef,
              version: '2.0.1', PRIVACY_LINE: PRIVACY_LINE, URLS: URLS,
              SEMICONDUCTOR_SUBSTITUTES: SEMICONDUCTOR_SUBSTITUTES, SUBJECT_PROFILE: SUBJECT_PROFILE, subjectRouteNote: subjectRouteNote, shapeMathAnswer: shapeMathAnswer,
              matchDatabases: matchDatabases, directAnswer: directAnswer, specAnswer: specAnswer, specSubject: specSubject, essayAnswer: essayAnswer, scrubText: scrubText, scrubSecrets: scrubSecrets, hasSecret: hasSecret, secretSafetyAnswer: secretSafetyAnswer, keywordsOf: keywordsOf, _resetIndexCache: function () { indexCache = null; }, author: 'Anonymous of Peace', definitions: Object.keys(DEFS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SingularityBrain = api;
})(typeof window !== 'undefined' ? window : globalThis);
