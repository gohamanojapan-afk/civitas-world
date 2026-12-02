import json, math, hashlib
from pathlib import Path
root=Path("world/data")
p=root/"earth-v1.json"
tiles=json.loads(p.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
# Explicit empty reference contract, never invent soil or vegetation measurements.
rows=[{"id":t["id"],"soil":None,"vegetation":None,"agriculturalSuitability":None} for t in tiles]
out={"version":1,"status":"unpopulated","earthSha256":hashlib.sha256(p.read_bytes()).hexdigest(),"sources":[],"tiles":rows}
assert all(r["soil"] is None and r["vegetation"] is None and r["agriculturalSuitability"] is None for r in rows)
(root/"soil-vegetation-v1.json").write_text(json.dumps(out,separators=(",",":"),allow_nan=False))
print("GEO-05 reference contract validated",len(rows),"unpopulated tiles")
