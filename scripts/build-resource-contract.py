import json, hashlib
from pathlib import Path
root=Path("world/data")
p=root/"earth-v1.json"
tiles=json.loads(p.read_text())["tiles"]
ids={t["id"] for t in tiles}
assert len(ids)==len(tiles)==29136
# Reference occurrence records are not reserve estimates or discovered resources.
commodities=["iron","copper","tin","gold","silver","lead","zinc","coal","petroleum","naturalGas","salt","phosphate"]
rows=[{"id":t["id"],"occurrenceIds":[],"coverage":"unknown"} for t in tiles]
out={"version":1,"status":"unpopulated","earthSha256":hashlib.sha256(p.read_bytes()).hexdigest(),"commodities":commodities,"sources":[],"occurrences":[],"tiles":rows}
assert len({r["id"] for r in rows})==len(ids)
assert all(r["coverage"]=="unknown" and not r["occurrenceIds"] for r in rows)
(root/"resources-candidate.json").write_text(json.dumps(out,separators=(",",":"),allow_nan=False))
print("GEO-06 reference contract",len(rows),"tiles",len(commodities),"commodity candidates; coverage unknown")
