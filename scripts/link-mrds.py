import csv,io,json,zipfile,math,hashlib
from collections import Counter,defaultdict
from pathlib import Path
from shapely.geometry import Point,Polygon
from shapely import make_valid
from shapely.ops import unary_union
from shapely.validation import explain_validity
from shapely.strtree import STRtree
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/mrds.zip")
assert hashlib.sha256(p.read_bytes()).hexdigest()=="31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477"
earth=Path("world/data/earth-v1.json")
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
from spherical_tiles import build_index, unit
centers,hits_for=build_index(tiles)
mapping={k:k.lower() for k in ("Iron","Copper","Tin","Gold","Silver","Lead","Zinc","Salt")}
mapping.update({"Halite":"salt","Phosphorus-Phosphates":"phosphate"})
counts=Counter(); linked=Counter(); reasons=Counter(); country=Counter(); perTile=defaultdict(set)
perTileCounts=defaultdict(Counter)
evidence=[]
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
        evidence.append({"id":"mrds:"+row["dep_id"],"tileId":tid,"commodities":sorted(codes)})
        linked.update(codes);country[row["country"]]+=1;perTile[tid].update(codes);perTileCounts[tid].update(codes)
assert linked and all(linked[k]<=counts[k] for k in linked)
assert len(perTile)>1000, "implausibly few linked tiles"
assert reasons["ambiguous"]<sum(country.values())*0.01, "excessive ambiguous membership"
assert sum(country.values())+sum(reasons.values())==304632
out={"centerMembershipChecks":len(centers),"primaryCommodityCounts":dict(counts),"linkedCommodityCounts":dict(linked),"exclusions":dict(reasons),"linkedTiles":len(perTile),"linkedRecordsByCountry":dict(country),"earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"method":"spherical convex ring halfspace containment, 12 nearest center candidates; primary commodity exact token mapping; no nearest-land snapping; occurrence evidence only"}
Path("mrds-tile-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))

from PIL import Image, ImageDraw
# Diagnostic maps use center dots, not potentially distorted projected rings.
for code in sorted(set(mapping.values())):
    im=Image.new("RGB",(720,720),(23,62,88)); draw=ImageDraw.Draw(im)
    for t in tiles:
        a=math.radians(t["lon"]); r=348*(90-t["lat"])/180
        x,y=360+r*math.sin(a),360+r*math.cos(a)
        draw.point((x,y),fill=(105,120,110))
        if code in perTile[t["id"]]: draw.ellipse((x-1,y-1,x+1,y+1),fill=(255,200,70))
    im.save("mrds-"+code+"-diagnostic.png")
assert sum(sum(v.values()) for v in perTileCounts.values())==sum(linked.values())

Path("mineral-links-local.json").write_text(json.dumps({"earthSha256":out["earthSha256"],"records":evidence}))
