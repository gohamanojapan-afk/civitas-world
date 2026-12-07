"""GEO-08 local candidate: improve initial partition with conservative adjacent swaps.
No state migration, coefficients, or automatic activation. Retain permanent IDs.
"""
import json,math,hashlib
from pathlib import Path
from collections import Counter
from itertools import combinations

def load(p): return json.loads(Path(p).read_bytes())
root=Path("world/data")
raw=(root/"earth-v1.json").read_bytes()
earth=json.loads(raw)
by={t["id"]:t for t in earth["tiles"]}
adj={k:set(t["neighbors"]) & by.keys() for k,t in by.items()}
def index(name):
    rows=load(root/name)["tiles"]
    result={t["id"]:t for t in rows}
    assert len(rows)==len(result)==len(by) and result.keys()==by.keys()
    return result
terrain=index("terrain-v1.json")
climate=index("climate-v1.json")
basins=index("basins-v1.json")
assert load(root/"basins-v1.json")["earthSha256"]==hashlib.sha256(raw).hexdigest()
def owner(k): return (by[k].get("legalOwnerId"),by[k].get("effectiveControllerId"))
def km(a,b):
    p,q=map(math.radians,(by[a]["lat"],by[b]["lat"]))
    h=math.sin((p-q)/2)**2+math.cos(p)*math.cos(q)*math.sin(math.radians(by[a]["lon"]-by[b]["lon"])/2)**2
    return 12742*math.asin(math.sqrt(max(0,min(1,h))))
def delta(x,y): return None if x is None or y is None else abs(x-y)
def mismatch(x,y): return None if x is None or y is None else int(x!=y)
def basin(k):
    ids=basins[k]["basinIds"]
    return ids[0] if len(ids)==1 else None
def connected(ids):
    seen={min(ids)}; q=list(seen)
    for k in q:
        for n in sorted((adj[k]&ids)-seen): seen.add(n);q.append(n)
    return seen==ids
edge={}
for a,ns in adj.items():
    for b in ns:
        if a>=b: continue
        x,y=terrain[a],terrain[b]
        edge[a,b]=(km(a,b),mismatch(x.get("landTerrainEstimate"),y.get("landTerrainEstimate")),mismatch(basin(a),basin(b)),delta(climate[a]["annualTemperatureC"],climate[b]["annualTemperatureC"]),delta(climate[a]["annualPrecipitationMm"],climate[b]["annualPrecipitationMm"]),delta(x.get("landElevationM"),y.get("landElevationM")))
def metrics(ids):
    es=[edge[a,b] for a in sorted(ids) for b in sorted(adj[a]&ids) if a<b]
    # Compactness and transport evidence: count internal edges and center distance.
    # Compare independent evidence dimensions without numerical weighting.
    return (-len(es),max((km(a,b) for a,b in combinations(sorted(ids),2)),default=0),tuple((sum(v is not None for v in col),math.fsum(v for v in col if v is not None)) for col in zip(*es)) if es else ((0,0),)*6)
def pair(a,b):
    x,y=metrics(a),metrics(b)
    return (x[0]+y[0],x[1]+y[1],tuple((n+m,v+w) for (n,v),(m,w) in zip(x[2],y[2])))
def improves(old,new):
    if new[0]>old[0] or new[1]>old[1]+1e-8:return False
    better=new[0]<old[0] or new[1]<old[1]-1e-8
    for (n,v),(m,w) in zip(old[2],new[2]):
        # Do not trade away observed evidence or compare unequal sample counts.
        if n!=m:return False
        if w>v+1e-8:return False
        better |= w<v-1e-8
    return better
regions={r["id"]:set(r["tileIds"]) for r in earth["regions"]}
assert all(1<=len(g)<=12 and connected(g) and len({owner(k) for k in g})==1 for g in regions.values())
membership={k:r for r,g in regions.items() for k in g}
assert len(membership)==len(by)==sum(map(len,regions.values()))
initial=dict(membership)
swaps=0
for a,b in sorted(edge):
    ra,rb=membership[a],membership[b]
    if ra==rb or owner(a)!=owner(b):continue
    ga,gb=regions[ra],regions[rb]
    aa,bb=(ga-{a})|{b},(gb-{b})|{a}
    if not connected(aa) or not connected(bb):continue
    if not improves(pair(ga,gb),pair(aa,bb)):continue
    regions[ra],regions[rb]=aa,bb
    membership[a],membership[b]=rb,ra
    swaps+=1
assert set(membership)==set(by) and all(1<=len(g)<=12 and connected(g) and len({owner(k) for k in g})==1 for g in regions.values())
assert sum(map(len,regions.values()))==len(by) and all(membership[k]==r for r,g in regions.items() for k in g)
links=Counter(tuple(sorted((membership[a],membership[b]))) for a,b in edge if membership[a]!=membership[b])
out={"version":1,"status":"local-geography-partition-candidate-not-for-distribution","earthSha256":hashlib.sha256(raw).hexdigest(),"regions":[{"id":r,"tileIds":sorted(g),"areaKm2":math.fsum(by[k]["areaKm2"] for k in g)} for r,g in sorted(regions.items())],"regionEdges":[{"a":a,"b":b,"tileEdgeCount":n} for (a,b),n in sorted(links.items())]}
assert math.isclose(math.fsum(r["areaKm2"] for r in out["regions"]),math.fsum(t["areaKm2"] for t in by.values()),rel_tol=1e-12)
Path("geography-regions-local.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({"tiles":len(by),"regions":len(regions),"swaps":swaps,"changedTiles":sum(initial[k]!=membership[k] for k in by),"regionEdges":len(links),"sizeHistogram":dict(Counter(map(len,regions.values()))),"areaConserved":True}))
