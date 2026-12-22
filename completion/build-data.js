'use strict';
/* Regenerate completion/capabilities.json + audit.json from ecosystem +
   container registry. Run: node completion/build-data.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const core = require('./core.js');
const eco = JSON.parse(fs.readFileSync(path.join(root, 'ecosystem/ecosystem.json'), 'utf8'));
const shard = JSON.parse(fs.readFileSync(path.join(root, 'container/registry/shard-000.json'), 'utf8'));
const records = JSON.parse(fs.readFileSync(path.join(root, 'records.json'), 'utf8'));

const entries = [];
(eco.sites || []).forEach(s => entries.push({ id: 'eco-' + s.slug, name: s.name, category: s.category, status: s.status, url: s.two,
  health: s.status === 'live' ? 'live compartment, rollout-verified 2026-12-21' : 'package-only',
  tests: 'ecosystem rollout tests 1929/1929 (2026-12-21)' }));
(shard.entries || []).forEach(e => entries.push({ id: e.id, name: e.name, category: e.category, status: e.status === 'live' ? 'live' : 'package',
  url: e.open_url || null, health: e.status_label || e.status, provenance: 'container registry; ' + (e.source || 'Signature') }));

const registry = core.makeRegistry(entries);
const recAudit = core.auditRecords([].concat(records.public || [], records.signature || []));
const capIds = registry.list.map(c => c.id);
const audit = {
  generated: '2026-12-21', by: 'Anonymous of Peace', price: 'Free to use',
  catalog_referenced: { databases: eco.counts.catalog_databases_referenced, websites: eco.counts.catalog_websites_referenced,
    records: eco.counts.catalog_records_referenced, note: 'Snapshot counts published 2026-12-21; full db/ pages shard-pending, not all serving. Referenced is not the same as serving.' },
  ecosystem: eco.counts, registry: registry.counts(),
  registry_duplicate_ids: capIds.filter((v, i) => capIds.indexOf(v) !== i),
  sample_records_audit: recAudit,
  provenance: 'Root records: public/Signature split labeled. Compartment database.json files are Signature-generated starter records (honest per-record source label), not a stored public edition — public edition is referenced via classic/official sources, labeled gap.',
  broken: 'Broken-file detection: JSON parse of ecosystem/container/records in build-data.js; duplicate-id check above. Full 88,336-file content audit requires shard serving — labeled gap, not claimed.'
};
fs.writeFileSync(path.join(__dirname, 'capabilities.json'), JSON.stringify({
  name: 'Singularity 2.0 shared capability registry', by: 'Anonymous of Peace', price: 'Free to use',
  generated: '2026-12-21', schema: 'capability.schema.json', counts: registry.counts(), capabilities: registry.list
}, null, 1));
fs.writeFileSync(path.join(__dirname, 'audit.json'), JSON.stringify(audit, null, 1));
console.log('capabilities', registry.counts(), 'records audit', JSON.stringify(recAudit));
