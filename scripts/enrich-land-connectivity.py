import json,math,hashlib
from pathlib import Path
from collections import Counter
def load(p): return json.loads(Path(p).read_bytes())
graph=load("land-connectivity-local.json")
earth=Path("world/data/earth-v1.json").read_bytes()
assert graph["earthSha256"]==hashlib.sha256(earth).hexdigest()
terrain=Path("world/data/terrain-v1.json").read_bytes()
rows=json.loads(terrain)["tiles"]
by={t["id"]:t for t in rows}
assert len(by)==len(rows)==29136 and set(by)=={t["id"] for t in json.loads(earth)["tiles"]}
hydro=Path("world/data/hydro-links-v1.json").read_bytes()
hrows=json.loads(hydro)
if isinstance(hrows,dict): hrows=hrows["tiles"]
hb={t["id"]:t for t in hrows}
assert len(hb)==len(hrows)==len(by) and set(hb)==set(by)
counts=Counter()
for e in graph["edges"]:
    a,b=by[e["a"]],by[e["b"]]
    dz=b["elevationM"]-a["elevationM"]
    assert math.isfinite(dz) and e["distanceKm"]>0
    classes=[a["terrainEstimate"],b["terrainEstimate"]]
    assert set(classes)<= {"plain","hills","mountain"}
    e.update({"elevationDeltaM":round(dz,3),"meanGradient":round(dz/(1000*e["distanceKm"]),8),"endpointReliefM":[a["reliefM"],b["reliefM"]],"endpointTerrain":classes,"negativeSample":a["negativeSample"] or b["negativeSample"],"sharedRiverIds":sorted(set(hb[e["a"]]["riverIds"]) & set(hb[e["b"]]["riverIds"]))})
    za,zb=a.get("landElevationM"),b.get("landElevationM")
    land_dz=None if za is None or zb is None else zb-za
    e.update({"landElevationDeltaM":None if land_dz is None else round(land_dz,3),"landMeanGradient":None if land_dz is None else round(land_dz/(1000*e["distanceKm"]),8),"landEndpointReliefM":[a.get("landReliefM"),b.get("landReliefM")],"landEndpointTerrain":[a.get("landTerrainEstimate"),b.get("landTerrainEstimate")]})
    counts["/".join(sorted(classes))]+=1
assert sum(counts.values())==len(graph["edges"])==83011
graph.update({"terrainSha256":hashlib.sha256(terrain).hexdigest(),"hydroSha256":hashlib.sha256(hydro).hexdigest(),"status":"physical-edge-candidate","method":"center distance, signed endpoint elevation difference, sampled relief and provisional shared river reference; not road slope or river crossing; land-prefixed fields use only polygon-filtered samples, null if missing; no movement coefficients"})
Path("physical-connectivity-local.json").write_text(json.dumps(graph,separators=(",",":")))
print(json.dumps({"edges":len(graph["edges"]),"terrainPairs":dict(counts),"negativeSampleEdges":sum(e["negativeSample"] for e in graph["edges"]),"sharedRiverEdges":sum(bool(e["sharedRiverIds"]) for e in graph["edges"]),"maxAbsGradient":max(abs(e["meanGradient"]) for e in graph["edges"])}))
