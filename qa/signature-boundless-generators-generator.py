#!/usr/bin/env python3
"""Expand the The Signature Boundless Generator Archive Q&A database. By Anonymous of Peace. Free to use.
Usage: python3 signature-boundless-generators-generator.py "new question" "full long answer"
Appends a labeled entry to signature-boundless-generators.json (expandable toward infinity)."""
import json, sys, hashlib, pathlib
here = pathlib.Path(__file__).parent
db_path = here / "signature-boundless-generators.json"
db = json.loads(db_path.read_text())
if len(sys.argv) >= 3:
    q, a = sys.argv[1], sys.argv[2]
    entry = {"id": "qa-signature-boundless-generators-gen-" + hashlib.md5(q.lower().encode()).hexdigest()[:8],
             "ai": "signature-boundless-generators", "subject": db["subject"], "question": q,
             "variants": [], "answer": a, "followups": [], "keywords": [],
             "sources": [], "provenance": "Added by signature-boundless-generators-generator.py (labeled generated)",
             "generated": True}
    if any(e["id"] == entry["id"] for e in db["entries"]):
        print("duplicate, not added"); sys.exit(0)
    db["entries"].append(entry); db["count"] = len(db["entries"])
    db_path.write_text(json.dumps(db, indent=1))
    print("added; count =", db["count"])
else:
    print(db["name"], "Q&A count:", db["count"])
