import json,hashlib,math
from pathlib import Path
from collections import Counter
raw=Path("world/data/earth-v1.json").read_bytes()
earth=json.loads(raw)
by={t["id"]:t for t in earth["tiles"]}
assert len(by)==29136
adj={k:set(t["neighbors"]) & by.keys() for k,t in by.items()}
def connected(ids):
    ids=set(ids)
    if not ids:return False
    seen={min(ids)};q=list(seen)
    for u in q:
        for v in adj[u]&ids-seen:
            seen.add(v);q.append(v)
    return seen==ids
old=earth["regions"]
flat=[k for r in old for k in r["tileIds"]]
assert len(flat)==len(set(flat))==len(by) and set(flat)==set(by)
assert all(connected(r["tileIds"]) and 1<=len(r["tileIds"])<=12 for r in old)
assert all(by[k]["regionId"]==r["id"] for r in old for k in r["tileIds"])
# Preserve existing region IDs; candidate partition is a separate reference.
regions=[{"id":r["id"],"tileIds":sorted(r["tileIds"])} for r in old]
owner={k:r["id"] for r in regions for k in r["tileIds"]}
links=Counter()
for k,ns in adj.items():
    for n in ns:
        if k<n and owner[k]!=owner[n]:
            links[tuple(sorted((owner[k],owner[n])))]+=1
for r in regions:
    r["areaKm2"]=math.fsum(by[k]["areaKm2"] for k in r["tileIds"])
assert math.isclose(math.fsum(r["areaKm2"] for r in regions),math.fsum(t["areaKm2"] for t in by.values()),rel_tol=1e-12)
out={"version":1,"earthSha256":hashlib.sha256(raw).hexdigest(),"status":"existing-partition-audited-candidate","regions":regions,"regionEdges":[{"a":a,"b":b,"tileEdgeCount":n} for (a,b),n in sorted(links.items())]}
Path("regions-candidate-local.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({"tiles":len(by),"regions":len(regions),"sizeHistogram":dict(Counter(len(r["tileIds"]) for r in regions)),"regionEdges":len(links),"crossRegionTileEdges":sum(links.values()),"areaConserved":True}))
