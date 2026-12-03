import json,hashlib,urllib.request,math
from urllib.parse import urlencode
from pathlib import Path
from collections import Counter
from spherical_tiles import build_index,unit
base="https://services-ap1.arcgis.com/osWsqnFNxe1oKGij/ArcGIS/rest/services/Global_Coal_Mine_Tracker_April_2023_UPLOAD/FeatureServer/0"
def read(path,params):
    with urllib.request.urlopen(base+path+"?"+urlencode(params),timeout=120) as f: raw=f.read()
    data=json.loads(raw)
    assert "error" not in data,data
    return data,hashlib.sha256(raw).hexdigest()
meta,sha=read("",{"f":"json"})
assert meta["geometryType"]=="esriGeometryPoint"
ids,_=read("/query",{"f":"json","where":"1=1","returnIdsOnly":"true"})
keys=ids["objectIds"]
assert keys and len(set(keys))==len(keys)
earth=Path("world/data/earth-v1.json").read_bytes()
tiles=json.loads(earth)["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==29136
centers,hits_for=build_index(tiles)
counts=Counter()
statuses=Counter()
linked=set()
hashes=[]
evidence=[]
for j in range(0,len(keys),200):
    batch=keys[j:j+200]
    data,h=read("/query",{"f":"geojson","objectIds":",".join(map(str,batch)),"outFields":"*","outSR":4326,"returnGeometry":"true"})
    hashes.append(h)
    assert len(data["features"])==len(batch) and not data.get("exceededTransferLimit")
    for f in data["features"]:
        statuses[str(f["properties"].get("Status"))]+=1
        g=f.get("geometry")
        if not g or g["type"]!="Point":
            counts["missingGeometry"]+=1
            continue
        lon,lat=g["coordinates"][:2]
        if not (math.isfinite(lon) and math.isfinite(lat) and -180<=lon<=180 and -90<=lat<=90):
            counts["invalidCoordinates"]+=1
            continue
        hits=hits_for(unit(lon,lat))
        if len(hits)==1:
            counts["linked"]+=1
            linked.add(tiles[hits[0]]["id"])
            evidence.append({"id":"coal:"+str(f["properties"]["FID"]),"tileId":tiles[hits[0]]["id"]})
        else: counts["unmatched" if not hits else "ambiguous"]+=1
assert sum(counts.values())==len(keys) and linked
out={"sourceCandidate":base,"metadataSha256":sha,"batchSha256":hashes,"earthSha256":hashlib.sha256(earth).hexdigest(),"records":len(keys),"counts":dict(counts),"linkedTiles":len(linked),"statuses":dict(statuses),"fields":[f["name"] for f in meta["fields"]],"status":"third-party 2023 archive candidate; provenance and redistribution pending; no reserves inferred"}
Path("coal-source-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))

Path("coal-links-local.json").write_text(json.dumps({"earthSha256":out["earthSha256"],"records":evidence}))
