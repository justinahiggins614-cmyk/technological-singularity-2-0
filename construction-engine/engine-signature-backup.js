/* Universal Construction & Memory Engine v1 — by Anonymous of Peace.
   Identity layer (Signature seed) is separate from construction layer
   (rules/software that use the seed). Questions never rewrite the system:
   only an explicit build + test + register promotes an artifact. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UCME = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var STATES = ['generated','saved','registered','reconstructed','tested','verified','deployed'];
  // Canonical Signature seed reference (identity layer). 144-bit grid, 13 ones.
  var SEED = {
    id: 'signature-seed-v1',
    grid: '12x12', bits: 144, ones: 13, zeros: 131,
    derivation: "SHA-256('Anonymous of Peace|signature-seed-v1|' + bitstring)",
    layer: 'identity'
  };
  function hashSync(text) {
    try { return require('crypto').createHash('sha256').update(String(text)).digest('hex'); }
    catch (e) { // deterministic fallback, labeled non-cryptographic
      var h1 = 0x811c9dc5, h2 = 0x01000193, s = String(text);
      for (var i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2 + s.charCodeAt(i), 31); }
      return 'fnv-' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
    }
  }
  function slug(s){ return String(s||'artifact').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48) || 'artifact'; }
  var counter = 0;
  function createArtifact(input) {
    input = input || {};
    var now = input.now || new Date().toISOString();
    var files = (input.sourceFiles || []).map(function (f) {
      return { path: f.path, content: String(f.content), sha256: hashSync(f.content), bytes: String(f.content).length };
    });
    var id = 'art-' + slug(input.name) + '-' + hashSync((input.request||'') + '|' + now + '|' + (++counter)).slice(0, 10);
    return {
      schema: 'ucme/artifact-record/v1',
      artifactId: id,
      name: input.name || 'Untitled artifact',
      kind: input.kind || 'program',
      seedRef: SEED.id,                 // identity layer reference
      parentId: input.parentId || null, // reuse lineage
      request: input.request || '',
      requirements: input.requirements || [],
      selectedSkills: input.selectedSkills || [],
      generator: input.generator || { name: 'ucme-construction-layer', version: '1.0.0' },
      config: input.config || {},
      sourceFiles: files,
      dataFiles: input.dataFiles || [],
      dependencies: input.dependencies || [],
      buildInstructions: input.buildInstructions || 'Regenerate sourceFiles from config with generator; verify sha256 per file.',
      testResults: [],
      relationships: input.relationships || [],
      status: 'generated',
      statusHistory: [{ state: 'generated', at: now, evidence: 'constructed in memory' }],
      deployment: null,
      createdAt: now, modifiedAt: now,
      authorship: 'Anonymous of Peace', freeToUse: true
    };
  }
  function transition(rec, state, evidence) {
    var cur = STATES.indexOf(rec.status), nxt = STATES.indexOf(state);
    if (nxt < 0) throw new Error('unknown state ' + state);
    if (state === 'tested' && !rec.testResults.some(function(t){return t.pass;}))
      throw new Error('tested requires at least one passing executed test');
    if (state === 'verified' && !(rec.statusHistory.some(function(h){return h.state==='reconstructed';}) &&
        rec.testResults.some(function(t){return t.pass;})))
      throw new Error('verified requires reconstructed + passing tests');
    if (state === 'deployed' && rec.status !== 'verified' && !rec.statusHistory.some(function(h){return h.state==='verified';}))
      throw new Error('deployed requires verified first');
    if (nxt < cur) throw new Error('no backward transition ' + rec.status + ' -> ' + state + ' (rollback = new version)');
    rec.status = state; rec.modifiedAt = new Date().toISOString();
    rec.statusHistory.push({ state: state, at: rec.modifiedAt, evidence: evidence || '' });
    return rec;
  }
  function Registry(storage) { this.map = {}; this.storage = storage || null; }
  Registry.prototype.save = function (rec) {
    if (rec.status === 'generated') transition(rec, 'saved', 'written to registry store');
    this.map[rec.artifactId] = JSON.parse(JSON.stringify(rec));
    if (this.storage) this.storage.setItem('ucme-registry', JSON.stringify(this.map));
    return rec;
  };
  Registry.prototype.register = function (rec) {
    this.save(rec);
    if (rec.status === 'saved') transition(rec, 'registered', 'discoverable in registry');
    this.map[rec.artifactId] = JSON.parse(JSON.stringify(rec));
    if (this.storage) this.storage.setItem('ucme-registry', JSON.stringify(this.map));
    return rec;
  };
  Registry.prototype.get = function (id) { return this.map[id] || null; };
  Registry.prototype.discover = function (query) {
    var q = String(query || '').toLowerCase();
    return Object.values(this.map).filter(function (r) {
      return !q || (r.name + ' ' + r.kind + ' ' + r.request + ' ' + r.selectedSkills.join(' ')).toLowerCase().indexOf(q) >= 0;
    });
  };
  Registry.prototype.exportJSON = function () { return JSON.stringify({ schema:'ucme/registry/v1', seed:SEED, artifacts:Object.values(this.map) }, null, 2); };
  Registry.prototype.importJSON = function (text) {
    var data = JSON.parse(text); var self = this;
    (data.artifacts || []).forEach(function (r) { self.map[r.artifactId] = r; });
    return Object.keys(this.map).length;
  };
  // Reconstruction B: regenerate from spec/config via builder, verify hashes.
  // Reconstruction A: if no builder, restore stored source and verify hashes.
  function reconstruct(rec, builder) {
    var files = builder ? builder(rec.config, rec) : rec.sourceFiles.map(function(f){return {path:f.path, content:f.content};});
    var checks = files.map(function (f) {
      var orig = rec.sourceFiles.filter(function(o){return o.path===f.path;})[0];
      return { path: f.path, sha256: hashSync(f.content), match: !!orig && orig.sha256 === hashSync(f.content) };
    });
    var ok = checks.length === rec.sourceFiles.length && checks.every(function(c){return c.match;});
    if (ok && !rec.statusHistory.some(function(h){return h.state==='reconstructed';})) {
      if (STATES.indexOf(rec.status) < STATES.indexOf('reconstructed'))
        transition(rec, 'reconstructed', 'regenerated ' + files.length + ' files, hashes match');
      else { rec.statusHistory.push({ state:'reconstructed', at:new Date().toISOString(),
        evidence:'regenerated ' + files.length + ' files, hashes match (status kept ' + rec.status + ')' }); }
    }
    return { ok: ok, files: files, checks: checks };
  }
  function runTests(rec, tests) {
    tests.forEach(function (t) {
      var pass = false, detail = '';
      try { var r = t.run(); pass = r === true || (r && r.pass === true); detail = (r && r.detail) || ''; }
      catch (e) { detail = String(e && e.message || e); }
      rec.testResults.push({ name: t.name, pass: pass, detail: detail, at: new Date().toISOString() });
    });
    if (rec.testResults.some(function(t){return t.pass;}) && STATES.indexOf(rec.status) < STATES.indexOf('tested'))
      transition(rec, 'tested', rec.testResults.filter(function(t){return t.pass;}).length + ' passing');
    return rec.testResults;
  }
  return { SEED: SEED, STATES: STATES, hashSync: hashSync, createArtifact: createArtifact,
           transition: transition, Registry: Registry, reconstruct: reconstruct, runTests: runTests };
});
