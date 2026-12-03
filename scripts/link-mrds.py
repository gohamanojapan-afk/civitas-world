import csv,io,json,zipfile,math,hashlib
from collections import Counter,defaultdict
from pathlib import Path
from shapely.geometry import Point,Polygon
from shapely import make_valid
from shapely.ops import unary_union
from shapely.validation import explain_validity
from shapely.strtree import STRtree
p=Path("/tmp/mrds.zip")
assert hashlib.sha256(p.read_bytes()).hexdigest()=="31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477"
earth=Path("world/data/earth-v1.json")
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
import numpy as np
from scipy.spatial import cKDTree
def unit(lon,lat):
    a,b=map(math.radians,(lon,lat))
    return np.array([math.cos(b)*math.cos(a),math.cos(b)*math.sin(a),math.sin(b)])
centers=np.array([unit(t["lon"],t["lat"]) for t in tiles])
tree=cKDTree(centers)
normals=[]
for t,center in zip(tiles,centers):
    ring=np.array([unit(*v) for v in t["ring"]])
    if np.linalg.norm(ring[0]-ring[-1])<1e-10: ring=ring[:-1]
    n=np.cross(ring,np.roll(ring,-1,axis=0))
    lengths=np.linalg.norm(n,axis=1)
    assert len(n)>=3 and np.all(lengths>1e-12),t["id"]
    n=n/lengths[:,None]
    n*=np.where(n@center>=0,1,-1)[:,None]
    assert np.all(n@center>1e-10),t["id"]
    assert np.min(n@ring.T)>-1e-7,("nonconvex ring",t["id"])
    normals.append(n)
def hits_for(point):
    _,indices=tree.query(point,k=12)
    return [int(i) for i in indices if np.all(normals[int(i)]@point>=-1e-10)]
for i,center in enumerate(centers):
    assert hits_for(center)==[i],("center membership",tiles[i]["id"])
mapping={k:k.lower() for k in ("Iron","Copper","Tin","Gold","Silver","Lead","Zinc","Salt")}
mapping.update({"Halite":"salt","Phosphorus-Phosphates":"phosphate"})
counts=Counter(); linked=Counter(); reasons=Counter(); country=Counter(); perTile=defaultdict(set)
with zipfile.ZipFile(p) as z,z.open("mrds.csv") as f:
    for row in csv.DictReader(io.TextIOWrapper(f,encoding="utf-8-sig",errors="replace",newline="")):
        # Only exact observed primary commodity tokens; secondary/tertiary not yet interpreted.
        codes={mapping[v.strip()] for v in row["commod1"].split(",") if v.strip() in mapping}
        if not codes: reasons["noSelectedPrimaryCommodity"]+=1; continue
        if row["dev_stat"]=="Plant": reasons["processingPlant"]+=1; continue
        try:
            lat,lon=float(row["latitude"]),float(row["longitude"])
            assert math.isfinite(lat) and math.isfinite(lon) and -90<=lat<=90 and -180<=lon<=180
        except (ValueError,TypeError,AssertionError):
            reasons["invalidCoordinate"]+=1; continue
        counts.update(codes)
        hits=hits_for(unit(lon,lat))
        if len(hits)!=1:
            reasons["unmatched" if not len(hits) else "ambiguous"]+=1; continue
        tid=tiles[int(hits[0])]["id"]
        linked.update(codes);country[row["country"]]+=1;perTile[tid].update(codes)
assert linked and all(linked[k]<=counts[k] for k in linked)
assert len(perTile)>1000, "implausibly few linked tiles"
assert reasons["ambiguous"]<sum(country.values())*0.01, "excessive ambiguous membership"
assert sum(country.values())+sum(reasons.values())==304632
out={"centerMembershipChecks":len(centers),"primaryCommodityCounts":dict(counts),"linkedCommodityCounts":dict(linked),"exclusions":dict(reasons),"linkedTiles":len(perTile),"linkedRecordsByCountry":dict(country),"earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"method":"spherical convex ring halfspace containment, 12 nearest center candidates; primary commodity exact token mapping; no nearest-land snapping; occurrence evidence only"}
Path("mrds-tile-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))
