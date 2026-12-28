// Singularity main-chat router patch (package, append-only).
// Existing brain.js routes keep priority; load wiring-manifest.json and
// resolve new-wave capabilities. Honest status: package != live.
export function resolveWiring(query, manifest) {
  const q = String(query).toLowerCase();
  const routes = new Set(q.match(/singularity:\/\/[^\s]+/g) || []);
  const ids = new Set(q.match(/[a-z0-9-]+:[a-z0-9-]+/g) || []);
  for (const c of manifest.capabilities)
    if (routes.has(c.route) || ids.has(c.id)) return c;
  const toks = new Set(q.match(/[a-z0-9]+/g) || []);
  let best = null, score = 0;
  for (const c of manifest.capabilities) {
    const s = c.keywords.filter(k => toks.has(k)).length + (q.includes(c.wave) ? 2 : 0);
    if (s > score) { best = c; score = s; }
  }
  return score ? best : null;
}
export function mainChatCall(query, manifest) {
  const c = resolveWiring(query, manifest);
  if (!c) return { ok: false, answer: "No route matched; fall through to existing Singularity brain (preserved)." };
  const live = c.status.startsWith("live");
  return { ok: true, capability: c.id, route: c.route, tool: c.tool, status: c.status, live,
    record_ids_sample: c.record_ids.slice(0, 5), record_count: c.record_count, source: c.source,
    live_url: c.live_url,
    answer: `${c.title} via ${c.tool}. ` + (live && c.live_url ? `Live: ${c.live_url}`
      : `Status ${c.status} — wired in package, not live until merge+200 verify. Source: ${c.source}`) };
}
