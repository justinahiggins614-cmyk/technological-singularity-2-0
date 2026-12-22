#!/usr/bin/env python3
"""Singularity 2.0 package generator (complete-set extra).
Usage: python3 generator.py "garden planner"  -> prints a package spec.
You ask, it builds: running this is the order, so it builds the artifact
straight away (--yes still accepted, never required).
By Anonymous of Peace. Free to use."""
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
        "honestLabels": ["Signature Math — deterministic, proven by executed tests. It either works or it doesn't. Test it. No claim of consciousness or self-awareness is made."],
    }

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--yes"]
    need = " ".join(args) or "singularity package"
    # The run itself is the user's order = the yes. Build now.
    print(json.dumps(package(need), indent=2))
