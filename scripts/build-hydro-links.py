import json,hashlib,math
from pathlib import Path
from shapely.geometry import shape,Polygon
from shapely.ops import transform
from shapely.strtree import STRtree
from shapely import make_valid
from pyproj import Transformer
root=Path("world/data")
ep=root/"earth-v1.json"; hp=root/"hydrography-v1.json"
earth=json.loads(ep.read_text()); hydro=json.loads(hp.read_text())
tiles=earth["tiles"]; features=hydro["features"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
assert len(features)==883 and len({f["id"] for f in features})==len(features)
# North polar azimuthal equidistant: continuous across the antimeridian.
proj=Transformer.from_crs("EPSG:4326","+proj=aeqd +lat_0=90 +lon_0=0 +datum=WGS84 +units=m +no_defs",always_xy=True)
def projected(g):
    p=transform(proj.transform,g)
    if p.is_empty or not all(math.isfinite(v) for v in p.bounds): raise ValueError("invalid projection")
    return p if p.is_valid else make_valid(p)
geoms=[projected(shape(f["geometry"])) for f in features]
tree=STRtree(geoms)
rows=[]; matched=set()
for t in tiles:
    p=projected(Polygon(t["ring"]))
    hits=sorted(set(int(i) for i in tree.query(p,predicate="intersects")))
    matched.update(hits)
    rows.append({"id":t["id"],"riverIds":[features[i]["id"] for i in hits if features[i]["properties"]["kind"]=="river"],"lakeIds":[features[i]["id"] for i in hits if features[i]["properties"]["kind"]=="lake"]})
assert len(rows)==len(tiles)
assert matched and any(r["riverIds"] for r in rows) and any(r["lakeIds"] for r in rows)
stats={"tileCount":len(rows),"riverTiles":sum(bool(r["riverIds"]) for r in rows),"lakeTiles":sum(bool(r["lakeIds"]) for r in rows),"matchedFeatures":len(matched),"unmatchedFeatureIds":[f["id"] for i,f in enumerate(features) if i not in matched]}
out={"version":1,"method":"Projected geometry intersection, approximate cartographic reference; not water availability or flow topology","sources":{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (ep,hp)},"stats":stats,"tiles":rows}
(root/"hydro-links-v1.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({k:v for k,v in stats.items() if k!="unmatchedFeatureIds"}))
