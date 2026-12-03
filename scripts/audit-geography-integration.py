import json,hashlib,struct
from pathlib import Path
root=Path("world")
raw=(root/"data/earth-v1.json").read_bytes()
earth=json.loads(raw)
ids={t["id"] for t in earth["tiles"]}
assert len(ids)==len(earth["tiles"])==29136
digest=hashlib.sha256(raw).hexdigest()
report={}
for name in ("elevation","terrain","hydro-links","climate","soil-vegetation","landcover"):
    p=root/"data"/(name+"-v1.json")
    b=p.read_bytes();doc=json.loads(b)
    rows=doc if isinstance(doc,list) else doc["tiles"]
    found=[t["id"] for t in rows]
    assert len(found)==len(set(found))==len(ids) and set(found)==ids,name
    sourcehash=doc.get("earthSha256") if isinstance(doc,dict) else None
    if sourcehash is not None:assert sourcehash==digest,name
    report[name]={"tiles":len(found),"sha256":hashlib.sha256(b).hexdigest(),"bytes":len(b),"earthHashVerified":sourcehash is not None}
for name in ("hydrography","climate-temp","climate-rain","soil-ph","soil-carbon","landcover"):
    p=root/"maps"/(name+"-v1.png")
    b=p.read_bytes()
    assert b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR"
    assert struct.unpack(">II",b[16:24])==(720,720),name
    report[name+"-map"]={"width":720,"height":720,"bytes":len(b),"sha256":hashlib.sha256(b).hexdigest()}
print(json.dumps({"earthSha256":digest,"tiles":len(ids),"references":report,"status":"structural audit only"}))


# Record reproducible current-file identity without claiming historical provenance.
manifest={"version":1,"earthSha256":digest,"references":report,
          "status":"structural-audit-not-license-clearance"}
Path("geography-audit-local.json").write_text(json.dumps(manifest,indent=2))
import gzip
sizes={}
for name in ("elevation","terrain","hydro-links","climate","soil-vegetation","landcover"):
    b=(root/"data"/(name+"-v1.json")).read_bytes()
    sizes[name]={"raw":len(b),"gzip":len(gzip.compress(b,mtime=0))}
print(json.dumps({"transferSizeDiagnostic":sizes,"rawTotal":sum(v["raw"] for v in sizes.values()),"gzipTotal":sum(v["gzip"] for v in sizes.values())}))


# Check the common polar projection against tile centers and polygon vertices.
def project(lon,lat):
    import math
    r=348*(90-lat)/180
    a=math.radians(lon)
    return 360+r*math.sin(a),360+r*math.cos(a)
import math
assert project(0,90)==(360,360)
assert project(0,-90)==(360,708)
assert math.dist(project(180,0),project(-180,0))<1e-9
vertices=0
for t in earth["tiles"]:
    for lon,lat in [(t["lon"],t["lat"]),*t["ring"]]:
        assert -90<=lat<=90
        x,y=project(lon,lat)
        assert math.isfinite(x) and math.isfinite(y)
        assert math.hypot(x-360,y-360)<=348+1e-8
        vertices+=1
print(json.dumps({"projectionCoordinatesChecked":vertices,"polarProjectionBounds":True,"pixelAlignmentVerified":False}))
