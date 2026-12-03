import urllib.request,json,hashlib
from pathlib import Path
url="https://www.sciencebase.gov/catalog/item/60c3b391d34e86b93897ee35?format=json"
req=urllib.request.Request(url,headers={"User-Agent":"CIVITAS-geodata/1.0","Accept":"application/json"})
with urllib.request.urlopen(req,timeout=90) as f: raw=f.read()
data=json.loads(raw)
assert data["id"]=="60c3b391d34e86b93897ee35"
assert "petroleum" in data["title"].lower(),data["title"]
files=[{k:f.get(k) for k in ("name","url","size","contentType")} for f in data.get("files",[])]
assert files,"No distribution files in ScienceBase item"
out={"source":data["title"],"doi":"10.5066/P9CV5L0E","metadataSha256":hashlib.sha256(raw).hexdigest(),"files":files,"status":"metadata-only; not reserves or confirmed deposits"}
Path("energy-source-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))

# USGS operational assessment feature service, distinct from the 2000 archive.
from urllib.parse import urlencode
base="https://services.arcgis.com/v01gqwM5QqNysAAi/ArcGIS/rest/services/World_Petroleum_Assessments/FeatureServer"
def read(url,params):
    with urllib.request.urlopen(url+"?"+urlencode(params),timeout=120) as f: raw=f.read()
    data=json.loads(raw)
    assert "error" not in data,data
    return data,hashlib.sha256(raw).hexdigest()
layers=[]
for i in (1,2):
    meta,sha=read(base+"/"+str(i),{"f":"json"})
    assert meta["geometryType"]=="esriGeometryPolygon"
    ids,_=read(base+"/"+str(i)+"/query",{"f":"json","where":"1=1","returnIdsOnly":"true"})
    keys=ids["objectIds"]
    assert keys and len(set(keys))==len(keys)
    features=[]
    for j in range(0,len(keys),50):
        data,_=read(base+"/"+str(i)+"/query",{"f":"geojson","objectIds":",".join(map(str,keys[j:j+50])),"outFields":"*","outSR":4326,"returnGeometry":"true"})
        assert not data.get("exceededTransferLimit")
        features.extend(data["features"])
    assert len(features)==len(keys)
    assert all(f["geometry"] and f["geometry"]["type"] in ("Polygon","MultiPolygon") for f in features)
    layers.append({"id":i,"name":meta["name"],"metadataSha256":sha,"features":len(features),"fields":[f["name"] for f in meta["fields"]]})
out["assessmentService"]=layers
Path("energy-source-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(layers))
