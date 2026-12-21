#!/usr/bin/env python3
"""Singularity 2.0 package generator (complete-set extra).
Usage: python3 generator.py "garden planner"  -> prints a package spec.
Secretary rule: this prints a PROPOSAL unless --yes is given.
By Anonymous of Peace. Free forever."""
import sys, json

def package(need):
    return {
        "title": need.title(), "author": "Anonymous of Peace", "freeForever": True,
        "status": {"response": True, "artifact": True, "tested": "harness paths", "deployed": False},
        "components": ["expandable database (public + Signature labeled)", "generator",
                       "calculator where a formula fits", "chat-first site + accessible plain version",
                       "local brain now; cloud backend code-ready, not deployed"],
        "acceptance": ["opens without login", "buttons do what they say", "honest labels present",
                       "no invented facts; placeholders stay placeholders"],
        "honestLabels": ["Singularity/self-aware = design label, not established fact"],
    }

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--yes"]
    need = " ".join(args) or "singularity package"
    if "--yes" not in sys.argv:
        print(f"PROPOSAL for '{need}': complete package as specified in generator.py.")
        print("Secretary rule: nothing built yet. Re-run with --yes to build the artifact.")
    else:
        print(json.dumps(package(need), indent=2))
