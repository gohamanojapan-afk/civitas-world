import json
from pathlib import Path
from collections import Counter
e=json.loads(Path("world/data/earth-v1.json").read_bytes())
by={t["id"]:t for t in e["tiles"]}
adj={k:set(t["neighbors"]) & by.keys() for k,t in by.items()}
edges={(k,n) for k in adj for n in adj[k] if k<n}
assert len(edges)==83011
assert all(k in adj[n] for k in adj for n in adj[k])
def connected(ids):
    seen={min(ids)};q=list(seen)
    for k in q:
        for n in sorted((adj[k]&ids)-seen):
            seen.add(n);q.append(n)
    return seen==ids
def graph(owner):
    assert set(owner)==set(by)
    links=Counter();internal=0
    for a,b in edges:
        x,y=owner[a],owner[b]
        if x==y:internal+=1
        else:links[tuple(sorted((x,y)))]+=1
    assert internal+sum(links.values())==len(edges)
    return links,internal
old={k:r["id"] for r in e["regions"] for k in r["tileIds"]}
new=old.copy();splits=0
for r in e["regions"]:
    ids=set(r["tileIds"])
    if len(ids)<2:continue
    k=next(k for k in sorted(ids) if connected(ids-{k}))
    new[k]="split:"+r["id"];splits+=1
assert len(set(new.values()))==len(e["regions"])+splits
before,inside=graph(old)
after,inside2=graph(new)
assert len(before)==8862 and sum(before.values())==35499
restored={k:old[k] if v.startswith("split:") else v for k,v in new.items()}
assert restored==old and graph(restored)==(before,inside)
print(json.dumps({"permanentEdges":len(edges),"splits":splits,"beforeRegionEdges":len(before),"afterRegionEdges":len(after),"beforeCrossingEdges":sum(before.values()),"afterCrossingEdges":sum(after.values()),"restoredExactly":True}))
