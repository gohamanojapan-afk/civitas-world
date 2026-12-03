import json,math,hashlib
from pathlib import Path
from collections import Counter,deque
earth=Path("world/data/earth-v1.json").read_bytes()
tiles=json.loads(earth)["tiles"]
by={t["id"]:t for t in tiles}
assert len(by)==len(tiles)==29136
def distance(a,b):
    p,q=map(math.radians,(a["lat"],b["lat"]))
    dl=math.radians(b["lon"]-a["lon"])
    h=math.sin((q-p)/2)**2+math.cos(p)*math.cos(q)*math.sin(dl/2)**2
    return 12742*math.asin(math.sqrt(max(0,min(1,h))))
edges=[]; adj={k:[] for k in by}; coastal=[]
for k,t in by.items():
    ns=t["neighbors"]
    assert len(ns) in (5,6) and len(set(ns))==len(ns) and k not in ns
    if any(n not in by for n in ns): coastal.append(k)
    for n in ns:
        if n not in by: continue
        assert k in by[n]["neighbors"],(k,n)
        adj[k].append(n)
        if k<n:
            km=distance(t,by[n])
            assert 0<km<200,(k,n,km)
            edges.append({"a":k,"b":n,"distanceKm":round(km,6)})
assert sum(map(len,adj.values()))==2*len(edges)
seen=set(); components=[]
for k in sorted(by):
    if k in seen: continue
    queue=deque([k]); seen.add(k); group=[]
    while queue:
        u=queue.popleft();group.append(u)
        for v in adj[u]:
            if v not in seen: seen.add(v);queue.append(v)
    components.append(sorted(group))
assert sum(map(len,components))==len(by)
out={"version":1,"earthSha256":hashlib.sha256(earth).hexdigest(),"status":"land-topology-candidate","edges":edges,"coastalCandidates":sorted(coastal),"components":components,"method":"existing reciprocal mesh neighbors; center great-circle distance, no route cost or maritime links"}
Path("land-connectivity-local.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({"nodes":len(by),"edges":len(edges),"components":len(components),"largestComponents":sorted(map(len,components),reverse=True)[:15],"coastalCandidates":len(coastal),"isolated":sum(len(v)==0 for v in adj.values()),"degreeHistogram":dict(Counter(map(len,adj.values()))),"distanceKmRange":[min(e["distanceKm"] for e in edges),max(e["distanceKm"] for e in edges)]}))
