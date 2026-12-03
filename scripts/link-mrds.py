import csv,io,json,zipfile,math,hashlib
from collections import Counter,defaultdict
from pathlib import Path
from shapely.geometry import Point,Polygon
from shapely.strtree import STRtree
p=Path("/tmp/mrds.zip")
assert hashlib.sha256(p.read_bytes()).hexdigest()=="31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477"
earth=Path("world/data/earth-v1.json")
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
def project(lon,lat):
    a=math.radians(lon); r=348*(90-lat)/180
    return (360+r*math.sin(a),360+r*math.cos(a))
# Earth rings use longitude, latitude pairs; fail closed on schema mismatch.
polys=[]
for t in tiles:
    poly=Polygon([project(*v) for v in t["ring"]])
    assert poly.is_valid and poly.area>0,t["id"]
    polys.append(poly)
tree=STRtree(polys)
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
        hits=tree.query(Point(project(lon,lat)),predicate="intersects")
        if len(hits)!=1:
            reasons["unmatched" if not len(hits) else "ambiguous"]+=1; continue
        tid=tiles[int(hits[0])]["id"]
        linked.update(codes);country[row["country"]]+=1;perTile[tid].update(codes)
assert linked and all(linked[k]<=counts[k] for k in linked)
out={"primaryCommodityCounts":dict(counts),"linkedCommodityCounts":dict(linked),"exclusions":dict(reasons),"linkedTiles":len(perTile),"linkedRecordsByCountry":dict(country),"earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"method":"projected tile polygon intersection; primary commodity exact token mapping; no nearest-land snapping; occurrence evidence only"}
Path("mrds-tile-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))
