#!/usr/bin/env python3
"""Expand the JAH-N Wiki Leaks Q&A database. By Anonymous of Peace. Free to use.
Usage: python3 jah-n-wiki-leaks-generator.py "new question" "full long answer"
Appends a labeled entry to jah-n-wiki-leaks.json (expandable toward infinity)."""
import json, sys, hashlib, pathlib
here = pathlib.Path(__file__).parent
db_path = here / "jah-n-wiki-leaks.json"
db = json.loads(db_path.read_text())
if len(sys.argv) >= 3:
    q, a = sys.argv[1], sys.argv[2]
    entry = {"id": "qa-jah-n-wiki-leaks-gen-" + hashlib.md5(q.lower().encode()).hexdigest()[:8],
             "ai": "jah-n-wiki-leaks", "subject": db["subject"], "question": q,
             "variants": [], "answer": a, "followups": [], "keywords": [],
             "sources": [], "provenance": "Added by jah-n-wiki-leaks-generator.py (labeled generated)",
             "generated": True}
    if any(e["id"] == entry["id"] for e in db["entries"]):
        print("duplicate, not added"); sys.exit(0)
    db["entries"].append(entry); db["count"] = len(db["entries"])
    db_path.write_text(json.dumps(db, indent=1))
    print("added; count =", db["count"])
else:
    print(db["name"], "Q&A count:", db["count"])
