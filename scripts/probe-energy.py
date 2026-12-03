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

# The first item has metadata and thumbnail only. Resolve the separate province GIS release.
req=urllib.request.Request("https://doi.org/10.5066/P9RMSU2R",headers={"User-Agent":"CIVITAS-geodata/1.0"})
with urllib.request.urlopen(req,timeout=90) as f:
    landing=f.geturl()
import re
m=re.search(r"/item/([0-9a-f]{24})",landing)
assert m,landing
url="https://www.sciencebase.gov/catalog/item/"+m.group(1)+"?format=json"
with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"CIVITAS-geodata/1.0","Accept":"application/json"}),timeout=90) as f: raw=f.read()
item=json.loads(raw)
assert "geologic provinces" in item["title"].lower(),item["title"]
files=[{k:f.get(k) for k in ("name","url","size","contentType")} for f in item.get("files",[])]
assert any(f["name"].lower().endswith(".shp") for f in files),files
out["provinceCandidate"]={"doi":"10.5066/P9RMSU2R","title":item["title"],"id":item["id"],"metadataSha256":hashlib.sha256(raw).hexdigest(),"files":files}
Path("energy-source-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out["provinceCandidate"]))
