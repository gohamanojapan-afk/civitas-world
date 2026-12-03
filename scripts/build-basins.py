import json,hashlib,sys,zipfile,tempfile
from pathlib import Path
import geopandas as gpd
from shapely.geometry import Point
from shapely.strtree import STRtree
from shapely import make_valid
root=Path("world/data")
ep=root/"earth-v1.json"
tiles=json.loads(ep.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
import os
level=int(os.environ.get("BASIN_LEVEL","3"))
assert level in (3,6)
records={}; geoms=[]; keys=[]; sources=[]
for arg in sys.argv[1:]:
    p=Path(arg)
    assert p.name in {"hybas_"+x+"_lev01-12_v1c.zip" for x in "af ar as au eu gr na sa si".split()},p.name
    h=hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda:f.read(4*1024*1024),b""):
            h.update(chunk)
    sources.append({"file":p.name,"sha256":h.hexdigest(),"bytes":p.stat().st_size})
    print("Archive",p.name,"bytes",p.stat().st_size,"sha256",h.hexdigest(),flush=True)
    with zipfile.ZipFile(p) as z, tempfile.TemporaryDirectory() as tmp:
        members=[n for n in z.namelist() if f"_lev{level:02d}_v1c." in n.lower()]
        shp=[n for n in members if n.lower().endswith(".shp")]
        assert len(shp)==1, (p.name,shp)
        for n in members:
            (Path(tmp)/Path(n).name).write_bytes(z.read(n))
        g=gpd.read_file(Path(tmp)/Path(shp[0]).name).to_crs(4326)
    g.columns=[c.upper() if c!="geometry" else c for c in g.columns]
    assert {"HYBAS_ID","NEXT_DOWN","MAIN_BAS","ENDO","SUB_AREA","UP_AREA"}<=set(g.columns)
    for _,row in g.iterrows():
        k=int(row.HYBAS_ID)
        assert k not in records
        geom=row.geometry
        assert geom is not None and not geom.is_empty
        if not geom.is_valid: geom=make_valid(geom)
        assert geom.is_valid and not geom.is_empty
        records[k]={"id":k,"nextDown":int(row.NEXT_DOWN),"mainBasin":int(row.MAIN_BAS),"endorheic":int(row.ENDO),"areaKm2":float(row.SUB_AREA),"upstreamAreaKm2":float(row.UP_AREA)}
        geoms.append(geom); keys.append(k)
assert len(sources)==9 and len({x["file"] for x in sources})==9 and records
print(f"Level-{level} basin records",len(records),"archives",len(sources),flush=True)
missing=[r["id"] for r in records.values() if r["nextDown"] and r["nextDown"] not in records]
assert not missing, missing[:20]
done=set()
for k in records:
    seen=set()
    while k and k not in done:
        assert k not in seen, ("cycle",k)
        seen.add(k); k=records[k]["nextDown"]
    done.update(seen)
tree=STRtree(geoms)
links=[]
for t in tiles:
    hits=sorted(keys[int(i)] for i in tree.query(Point(t["lon"],t["lat"]),predicate="intersects"))
    links.append({"id":t["id"],"basinIds":hits})
stats={"basins":len(records),"tiles":len(links),"matchedTiles":sum(bool(t["basinIds"]) for t in links),"ambiguousTiles":sum(len(t["basinIds"])>1 for t in links),"terminalBasins":sum(not r["nextDown"] for r in records.values()),"downstreamEdges":sum(bool(r["nextDown"]) for r in records.values())}
assert stats["matchedTiles"]>0
if level==6: assert stats["downstreamEdges"]>0, "No downstream connectivity at level 6"
out={"version":1,"source":f"HydroBASINS v1c standard level {level}","sources":sources,"earthSha256":hashlib.sha256(ep.read_bytes()).hexdigest(),"method":"Tile center intersection; not full tile area or river reach topology. Unmatched and multiple matches retained.","stats":stats,"basins":list(records.values()),"tiles":links}
(root/"basins-v1.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps(stats))
