"""Offline basin graph contract; no hydrological discharge inferred."""
import json, math
from pathlib import Path
from collections import defaultdict, deque
p=Path("world/data/basins-v1.json")
data=json.loads(p.read_text())
assert data["source"].endswith("level 6")
nodes={b["id"]:b for b in data["basins"]}
assert len(nodes)==len(data["basins"])
up=defaultdict(list)
for k,b in nodes.items():
    n=b["nextDown"]
    assert math.isfinite(b["areaKm2"]) and b["areaKm2"]>=0
    assert math.isfinite(b["upstreamAreaKm2"]) and b["upstreamAreaKm2"]>=0
    if n:
        assert n in nodes and n!=k
        up[n].append(k)
degree={k:len(up[k]) for k in nodes}
q=deque(sorted(k for k in nodes if not degree[k]))
order=[]
while q:
    k=q.popleft()
    order.append(k)
    n=nodes[k]["nextDown"]
    if n:
        degree[n]-=1
        if not degree[n]: q.append(n)
assert len(order)==len(nodes)
terminal={}
for k in reversed(order):
    n=nodes[k]["nextDown"]
    terminal[k]=terminal[n] if n else k
counts=defaultdict(int)
for t in data["tiles"]:
    assert len(t["basinIds"])<=1
    for k in t["basinIds"]:
        assert k in nodes
        counts[k]+=1
assert sum(counts.values())==data["stats"]["matchedTiles"]
# Synthetic unit tracer verifies graph conservation, not actual water supply.
mass={k:1 for k in nodes}
for k in order:
    n=nodes[k]["nextDown"]
    if n: mass[n]+=mass[k]
assert sum(mass[k] for k in nodes if not nodes[k]["nextDown"])==len(nodes)
summary={"nodes":len(nodes),"edges":sum(bool(b["nextDown"]) for b in nodes.values()),"terminalGroups":len(set(terminal.values())),"basinsWithTileCenters":len(counts),"unmatchedTiles":len(data["tiles"])-sum(counts.values()),"syntheticTracerConservation":True}
Path("basin-network-summary.json").write_text(json.dumps(summary,indent=2))
print(json.dumps(summary))
