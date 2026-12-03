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
