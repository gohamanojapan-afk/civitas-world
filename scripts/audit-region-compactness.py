import json,math
from pathlib import Path
from collections import Counter
from itertools import combinations
earth=json.loads(Path("world/data/earth-v1.json").read_bytes())
regions=json.loads(Path("regions-candidate-local.json").read_bytes())["regions"]
by={t["id"]:t for t in earth["tiles"]}
adj={k:set(t["neighbors"]) & by.keys() for k,t in by.items()}
def km(a,b):
    p,q=map(math.radians,(a["lat"],b["lat"]))
    h=math.sin((p-q)/2)**2+math.cos(p)*math.cos(q)*math.sin(math.radians(a["lon"]-b["lon"])/2)**2
    return 12742*math.asin(math.sqrt(max(0,min(1,h))))
def metrics(ids):
    ids=set(ids)
    internal=sum(len(adj[k]&ids) for k in ids)//2
    boundary=sum(len(set(by[k]["neighbors"])-ids) for k in ids)
    diameter=max((km(by[a],by[b]) for a,b in combinations(sorted(ids),2)),default=0)
    assert 2*internal+boundary==sum(len(by[k]["neighbors"]) for k in ids)
    return {"internalEdges":internal,"boundaryEdges":boundary,"diameterKm":diameter}
def connected(ids):
    ids=set(ids)
    if not ids:return False
    seen={min(ids)};q=list(seen)
    for k in q:
        for n in sorted((adj[k]&ids)-seen):
            seen.add(n);q.append(n)
    return seen==ids
# Diagnostic compactness only; no live partition mutation.
for r in regions:r.update(metrics(r["tileIds"]))
# Test a deterministic connected split of every non-singleton region.
tested=0
for r in regions:
    ids=set(r["tileIds"])
    if len(ids)<2:continue
    for k in sorted(ids):
        rest=ids-{k}
        if connected(rest):
            assert connected({k}) and connected(rest) and connected(ids)
            assert len(rest)+1==len(ids) and len(ids)<=12
            assert math.isclose(math.fsum(by[x]["areaKm2"] for x in rest)+by[k]["areaKm2"],r["areaKm2"],rel_tol=1e-12)
            tested+=1;break
    else:raise AssertionError(r["id"])
assert tested==sum(len(r["tileIds"])>1 for r in regions)
Path("region-compactness-local.json").write_text(json.dumps(regions,separators=(",",":")))
print(json.dumps({"regions":len(regions),"splitMergeGeometryTests":tested,"maxDiameterKm":max(r["diameterKm"] for r in regions),"meanDiameterKm":math.fsum(r["diameterKm"] for r in regions)/len(regions),"boundaryEdges":sum(r["boundaryEdges"] for r in regions)}))
