#!/usr/bin/env python3
"""Database AI: honest keyword introspection over self-model db; miss = named gap."""
import json,os,sys
db=json.load(open(os.path.join(os.path.dirname(__file__),"..","databases","self-model-public.json")))
def ask(q):
 q=q.lower()
 if "live" in q: return [s["name"] for s in db["systems"] if s["status"].startswith("live")]
 if "gap" in q or "limit" in q: return [s["name"] for s in db["systems"] if s["health"]=="gap"]+["cloud backend not deployed"]
 if "count" in q: return db["counts"]
 return {"miss":"named gap: no stored answer; route to generator/cloud-queued","q":q}
if __name__=="__main__": print(json.dumps(ask(" ".join(sys.argv[1:]) or "counts"),indent=1))
