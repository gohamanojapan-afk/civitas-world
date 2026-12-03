import urllib.request,json,hashlib
from pathlib import Path
url="https://data.usgs.gov/datacatalog/metadata/USGS.60c3b391d34e86b93897ee35.xml"
with urllib.request.urlopen(url,timeout=90) as f: raw=f.read()
import xml.etree.ElementTree as ET
root=ET.fromstring(raw)
links=sorted({e.text.strip() for e in root.iter() if e.text and e.text.strip().startswith(("https://","http://"))})
assert links
out={"source":"USGS World Total Petroleum System Summary Result Data, 2000","doi":"10.5066/P9CV5L0E","metadataSha256":hashlib.sha256(raw).hexdigest(),"links":links,"status":"metadata-only; not reserves or confirmed deposits"}
Path("energy-source-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))
