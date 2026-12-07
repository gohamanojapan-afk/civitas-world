"""Classify existing water-candidate centers; never infer navigability."""
import json,hashlib,sys
from pathlib import Path
from collections import Counter
import geopandas as gpd
import numpy as np
from shapely import points
from shapely.strtree import STRtree

def load(p): return json.loads(Path(p).read_bytes())
def hits(path,coords):
    shapes=gpd.read_file(path).to_crs(4326).geometry.to_numpy()
    result=np.zeros(len(coords),dtype=bool)
    result[STRtree(shapes).query(points(coords),predicate="intersects")[0]]=True
    return result

def classify(o,l,d):
    # Lake polygons can overlap the cartographic land polygon.
    if o and l: return "ambiguous"
    if l: return "lake"
    if o and d: return "ambiguous"
    if o: return "ocean"
    if d: return "land"
    return "unknown"

if __name__=="__main__":
    graph=load("water-connectivity-local.json")
    paths=dict(zip(("ocean","lakes","land"),map(Path,sys.argv[1:])))
    assert len(paths)==3
    land=load("world/data/earth-v1.json")["tiles"]
    nodes=graph["nodes"]
    all_nodes=nodes+land
    coords=np.array([(n["lon"],n["lat"]) for n in all_nodes])
    flags=[hits(paths[k],coords) for k in ("ocean","lakes","land")]
    evidence={n["id"]:[bool(x) for x in v] for n,v in zip(all_nodes,zip(*flags))}
    assert len(evidence)==100002 and len(nodes)==70866
    types={k:classify(*v) for k,v in evidence.items()}
    for n in nodes:
        n["surfaceReference"]=types[n["id"]]
        n["surfaceHits"]=dict(zip(("ocean","lake","land"),evidence[n["id"]]))
    graph["permanentLandSurfaceReference"]=[{"id":n["id"],"surfaceReference":types[n["id"]],"surfaceHits":dict(zip(("ocean","lake","land"),evidence[n["id"]]))} for n in land]
    for e in graph["edges"]:
        a,b=types[e["a"]],types[e["b"]]
        e["surfaceReference"]="ocean-endpoints" if a==b=="ocean" else "lake-endpoints" if a==b=="lake" else "unresolved"
    for e in graph["shore"]: e["waterSurfaceReference"]=types[e["water"]]
    counts=Counter(types[n["id"]] for n in nodes)
    land_counts=Counter(types[n["id"]] for n in land)
    print("Surface counts",dict(counts),dict(land_counts),flush=True)
    # The coarse permanent mesh may retain lake centers as land. Do not demand
    # that a particular class occurs in the complement; verify the source itself.
    spot=np.array([[-140,0],[-87,44],[15,48]])
    checks=[hits(paths[k],spot) for k in ("ocean","lakes","land")]
    assert checks[0][0] and checks[1][1] and checks[2][2], [x.tolist() for x in checks]
    assert counts["ocean"]>0 and sum(land_counts.values())==29136
    graph["surfaceSources"]={k:{"source":"Natural Earth 1:10m "+k,"sha256":hashlib.file_digest(p.open("rb"),"sha256").hexdigest()} for k,p in paths.items()}
    graph["surfaceMethod"]="Polygon intersection of mesh centers only; lake includes reservoirs; no line continuity, lake identity, shoreline crossing, or navigability inferred."
    Path("water-surface-connectivity-local.json").write_text(json.dumps(graph,separators=(",",":")))
    print(json.dumps({"nodes":dict(counts),"permanentLandNodes":dict(land_counts),"edges":dict(Counter(e["surfaceReference"] for e in graph["edges"])),"shore":dict(Counter(e["waterSurfaceReference"] for e in graph["shore"]))}))
