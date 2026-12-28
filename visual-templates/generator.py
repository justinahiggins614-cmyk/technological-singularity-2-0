#!/usr/bin/env python3
"""Visual Templates Generator mirror — template-picker keywords."""
import json,sys
print(json.dumps({"template":"auto-selected by keywords in templates.js","subject":sys.argv[1] if len(sys.argv)>1 else "general"}))
