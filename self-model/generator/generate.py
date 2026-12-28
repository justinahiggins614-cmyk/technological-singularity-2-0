#!/usr/bin/env python3
"""Infinite possibilities generator: expandable axes, generated labeled."""
import itertools,json,sys
AXES={"subject":["cat","cup","chip","city","star","nothing","void","zero","agent","lesson","job","law","song","map","robot","ocean"],
"form":["website","database","generator","calculator","simulator","app","speck","story","lab","tool"],
"version":["original","2.0","accessible","Signature","official"],"civ":["present","civ-1","civ-2","civ-3","civ-4","civ-5"],
"mode":["static","non-static","offline","cloud-queued"]}
def total(): 
 t=1
 for v in AXES.values(): t*=len(v)
 return t
def gen(n=10,offset=0):
 keys=list(AXES)
 for i,c in enumerate(itertools.islice(itertools.product(*[AXES[k] for k in keys]),offset,offset+n)):
  yield {"index":offset+i,**dict(zip(keys,c)),"record_kind":"generated","stored":False}
if __name__=="__main__":
 n=int(sys.argv[1]) if len(sys.argv)>1 else 10
 print(json.dumps({"combinatorial_total":total(),"items":list(gen(n))},indent=1))
