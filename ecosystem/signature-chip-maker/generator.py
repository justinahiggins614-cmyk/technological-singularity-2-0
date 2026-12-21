#!/usr/bin/env python3
"""The Signature Computer Chip Maker and Archive 2.0 record generator. Deterministic from seed.
Usage: generator.py [count] [seed]  -> JSON records on stdout.
Honest label: generated records, expandable toward infinity, duplicates checked by id."""
import json, sys, hashlib
SECTIONS = ['Reference chips', 'Signature chips', 'Archive', 'Specs', 'Generators', 'Compare']
SLUG = 'signature-chip-maker'; NAME = 'The Signature Computer Chip Maker and Archive'; TOOL = 'Chip explorer'
def gen(count=24, seed=1):
    seen, out = set(), []
    i = 0
    while len(out) < count:
        h = hashlib.sha256(f"{SLUG}:{seed}:{i}".encode()).hexdigest()
        sec = SECTIONS[int(h[:4], 16) % len(SECTIONS)]
        rid = f"{SLUG}-g{seed}-{i:05d}"
        i += 1
        if rid in seen: continue
        seen.add(rid)
        out.append({"id": rid, "section": sec, "title": f"{NAME} — {sec} generated record",
                    "tool": TOOL, "status": "generated", "seed": seed,
                    "by": "Anonymous of Peace"})
    return out
if __name__ == "__main__":
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 24
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    print(json.dumps({"slug": SLUG, "count": count, "seed": seed, "records": gen(count, seed)}, indent=1))
