import json, math, hashlib
from pathlib import Path
root=Path("world/data")
p=root/"soil-vegetation-v1.json"
data=json.loads(p.read_text())
earth=root/"earth-v1.json"
tiles=json.loads(earth.read_text())["tiles"]
assert data["earthSha256"]==hashlib.sha256(earth.read_bytes()).hexdigest()
rows=data["tiles"]
assert len(rows)==len(tiles)==29136 and len({r["id"] for r in rows})==29136
assert {r["id"] for r in rows}=={t["id"] for t in tiles}
assert data["license"]=="CC-BY-4.0" and len(data["sources"])==4
bounds={"pH":(0,14),"organicCarbonGKg":(0,1000),"sandPercent":(0,100),"clayPercent":(0,100)}
stats={}
for k,(lo,hi) in bounds.items():
    v=[r["soil"][k] for r in rows if r["soil"][k] is not None]
    assert v and all(math.isfinite(x) and lo<=x<=hi for x in v)
    stats[k]={"valid":len(v),"missing":len(rows)-len(v),"min":min(v),"max":max(v)}
assert all(r["vegetation"] is None and r["agriculturalSuitability"] is None for r in rows)
both=[r["soil"] for r in rows if r["soil"]["sandPercent"] is not None and r["soil"]["clayPercent"] is not None]
# Independently predicted fractions may have rounding error; record violations, don't silently normalize.
violations=[v for v in both if v["sandPercent"]+v["clayPercent"]>101]
assert not violations,("soil texture closure",len(violations))
stats["allFourPresent"]=sum(all(r["soil"][k] is not None for k in bounds) for r in rows)
stats["texturePairs"]=len(both)
data["validation"]=stats
data["status"]="structurally-validated-candidate"
p.write_text(json.dumps(data,separators=(",",":"),allow_nan=False))
print(json.dumps(stats),flush=True)
