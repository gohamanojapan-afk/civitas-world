import json,hashlib
from pathlib import Path
earth=Path("world/data/earth-v1.json").read_bytes()
tiles=json.loads(earth)["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
# Empty reference arrays mean no evidence loaded, not resource absence.
out={"version":1,"status":"contract-only","earthSha256":hashlib.sha256(earth).hexdigest(),"evidenceTypes":["mineralOccurrence","coalMine","petroleumAssessmentProvince"],"tiles":[{"id":t["id"],"mineralOccurrenceIds":[],"mineralCommodityEvidence":[],"coalMineIds":[],"petroleumAssessmentProvinceIds":[],"coverage":"unknown"} for t in tiles],"sources":[]}
assert all(t["coverage"]=="unknown" for t in out["tiles"])
Path("resource-integration-contract.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps({"tiles":len(tiles),"earthSha256":out["earthSha256"],"status":out["status"]}))

byid={t["id"]:t for t in out["tiles"]}
summary={}
for source,field in [("mineral","mineralOccurrenceIds"),("coal","coalMineIds"),("petroleum","petroleumAssessmentProvinceIds")]:
    data=json.loads(Path(source+"-links-local.json").read_text())
    assert data["earthSha256"]==out["earthSha256"]
    seen=set()
    for rec in data["records"]:
        key=(rec["id"],rec["tileId"])
        assert key not in seen and rec["tileId"] in byid and rec["id"].startswith({"mineral":"mrds","coal":"coal","petroleum":"petroleum"}[source]+":")
        seen.add(key)
        byid[rec["tileId"]][field].append(rec["id"])
        if source=="mineral":
            codes=rec["commodities"]
            assert codes and len(codes)==len(set(codes)) and all(isinstance(k,str) and k for k in codes)
            byid[rec["tileId"]]["mineralCommodityEvidence"].append({"id":rec["id"],"commodities":codes})
    assert seen
    if source!="petroleum": assert len({k[0] for k in seen})==len(seen)
    summary[source]={"links":len(seen),"tiles":sum(bool(t[field]) for t in out["tiles"])}
    assert sum(len(t[field]) for t in out["tiles"])==len(seen)
out["status"]="local-candidate-not-for-distribution"
out["sources"]=[{"type":k,"licenseStatus":"pending","summary":v} for k,v in summary.items()]
Path("resource-integrated-local.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps(summary))
