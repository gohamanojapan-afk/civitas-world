import json,heapq,math
from pathlib import Path
from collections import defaultdict
def load(p): return json.loads(Path(p).read_bytes())
land=load("physical-connectivity-local.json")
water=load("water-connectivity-local.json")
earth=load("world/data/earth-v1.json")
assert land["earthSha256"]==water["earthSha256"]
L={t["id"]:t for t in earth["tiles"]}
W={t["id"]:t for t in water["nodes"]}
assert not L.keys() & W.keys() and len(L)+len(W)==100002
adj=defaultdict(list); seen=set()
def add(a,b,km,mode):
    key=tuple(sorted((a,b)))
    assert a!=b and key not in seen and math.isfinite(km) and km>0
    seen.add(key)
    adj[a].append((b,km,mode));adj[b].append((a,km,mode))
for e in land["edges"]:
    assert e["a"] in L and e["b"] in L
    add(e["a"],e["b"],e["distanceKm"],"land")
for e in water["edges"]:
    assert e["a"] in W and e["b"] in W
    add(e["a"],e["b"],e["distanceKm"],"water")
for e in water["shore"]:
    assert e["land"] in L and e["water"] in W
    add(e["land"],e["water"],e["distanceKm"],"transition")
assert len(seen)==300000 and len(adj)==100002
def route(start,end,modes):
    dist={start:0}; prev={}; heap=[(0,start)]
    while heap:
        cost,u=heapq.heappop(heap)
        if cost!=dist[u]: continue
        if u==end:
            path=[]; v=u
            while v!=start:
                p,km,mode=prev[v];path.append((p,v,km,mode));v=p
            assert math.isclose(sum(e[2] for e in path),cost)
            return cost,list(reversed(path))
        for v,km,mode in adj[u]:
            if mode not in modes: continue
            n=cost+km
            if n<dist.get(v,math.inf):
                dist[v]=n;prev[v]=(u,km,mode);heapq.heappush(heap,(n,v))
    return None
groups=sorted(land["components"],key=len,reverse=True)
a,b=groups[0][0],groups[0][-1]
assert route(a,b,{"land"}) is not None
b=groups[1][0]
assert route(a,b,{"land"}) is None
res=route(a,b,{"land","water","transition"})
assert res and sum(e[3]=="transition" for e in res[1])>=2
rev=route(b,a,{"land","water","transition"})
assert rev and math.isclose(res[0],rev[0],rel_tol=1e-10)
print(json.dumps({"nodes":len(adj),"edges":len(seen),"landOnlyDisconnected":True,"multimodalDistanceKm":res[0],"multimodalSteps":len(res[1]),"reverseDistanceCheck":True,"status":"geometric candidate only"}))
