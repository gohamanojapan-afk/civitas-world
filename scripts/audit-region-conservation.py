import json
from pathlib import Path
from collections import Counter
earth=json.loads(Path("world/data/earth-v1.json").read_bytes())
by={t["id"]:t for t in earth["tiles"]}
adj={k:set(t["neighbors"]) & by.keys() for k,t in by.items()}
fields=("population","food","assets","debts","military","reserves")
def connected(ids):
    ids=set(ids)
    if not ids:return False
    seen={min(ids)};q=list(seen)
    for k in q:
        for n in sorted((adj[k]&ids)-seen):
            seen.add(n);q.append(n)
    return seen==ids
def aggregate(ids,stocks):
    return {f:sum(stocks[k][f] for k in ids) for f in fields}
def repartition(old,new,stocks,sovereignty):
    a=[k for g in old for k in g];b=[k for g in new for k in g]
    if len(a)!=len(set(a)) or len(b)!=len(set(b)) or set(a)!=set(b):
        raise ValueError("membership mismatch")
    for g in new:
        if not 1<=len(g)<=12 or not connected(g) or len({sovereignty[k] for k in g})!=1:
            raise ValueError("invalid region")
    before=aggregate(a,stocks)
    totals=[aggregate(g,stocks) for g in new]
    assert before=={f:sum(t[f] for t in totals) for f in fields}
    return totals
# Synthetic integer fixtures, not historical data or model state.
stocks={k:{f:(i+1)*(j+1)%10007 for j,f in enumerate(fields)} for i,k in enumerate(sorted(by))}
owners={k:None for k in by}
tested=0;rejected=0
for r in earth["regions"]:
    ids=set(r["tileIds"])
    if len(ids)<2:continue
    k=next(k for k in sorted(ids) if connected(ids-{k}))
    parts=[{k},ids-{k}]
    repartition([ids],parts,stocks,owners)
    repartition(parts,[ids],stocks,owners)
    owners[k]="fixture-other"
    try:repartition(parts,[ids],stocks,owners)
    except ValueError:rejected+=1
    else:raise AssertionError("mixed sovereignty accepted")
    finally:owners[k]=None
    tested+=1
assert tested==rejected==3303
print(json.dumps({"splitTests":tested,"mergeTests":tested,"mixedSovereigntyRejected":rejected,"conservedFields":fields,"status":"synthetic tile-owned stock fixtures only"}))
