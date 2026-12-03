import json,hashlib
from pathlib import Path
earth=Path("world/data/earth-v1.json").read_bytes()
tiles=json.loads(earth)["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
# Empty reference arrays mean no evidence loaded, not resource absence.
out={"version":1,"status":"contract-only","earthSha256":hashlib.sha256(earth).hexdigest(),"evidenceTypes":["mineralOccurrence","coalMine","petroleumAssessmentProvince"],"tiles":[{"id":t["id"],"mineralOccurrenceIds":[],"coalMineIds":[],"petroleumAssessmentProvinceIds":[],"coverage":"unknown"} for t in tiles],"sources":[]}
assert all(t["coverage"]=="unknown" for t in out["tiles"])
Path("resource-integration-contract.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({"tiles":len(tiles),"earthSha256":out["earthSha256"],"status":out["status"]}))
