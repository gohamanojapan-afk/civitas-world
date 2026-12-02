import json, hashlib, math
from pathlib import Path
root=Path("world/data")
earth=root/"earth-v1.json"
ids={t["id"] for t in json.loads(earth.read_text())["tiles"]}
p=root/"vegetation-candidate.json"
data=json.loads(p.read_text())
assert data["earthSha256"]==hashlib.sha256(earth.read_bytes()).hexdigest()
assert data["license"]=="CC-BY-4.0"
keys=set("trees grassland shrubs cropland built bare snow water wetland mangroves moss".split())
assert {s["class"] for s in data["sources"]}==keys and len(data["sources"])==11
assert len(data["tiles"])==len(ids)==29136 and {t["id"] for t in data["tiles"]}==ids
complete=0
for t in data["tiles"]:
    v=t.pop("modernLandCoverRaw")
    assert set(v)==keys
    assert all(x is None or math.isfinite(x) and 0<=x<=1 for x in v.values())
    if all(x is not None for x in v.values()):
        assert abs(sum(v.values())-1)<1e-6
        complete+=1
    t["modernLandCoverFractions"]=v
assert complete==26571
soil=json.loads((root/"soil-vegetation-v1.json").read_text())
assert soil["earthSha256"]==data["earthSha256"]
assert len(soil["tiles"])==len(ids) and {t["id"] for t in soil["tiles"]}==ids
soilcomplete={t["id"] for t in soil["tiles"] if all(x is not None for x in t["soil"].values())}
joint=sum(t["id"] in soilcomplete and all(x is not None for x in t["modernLandCoverFractions"].values()) for t in data["tiles"])
data["status"]="structurally-validated-modern-reference"
data["validation"]={"complete":complete,"missing":len(ids)-complete,"jointCompleteSoilAndCover":joint,"fractionSumTolerance":1e-6}
data["method"]="30 arcsecond raster center sample, not whole tile area fraction or historical vegetation"
(root/"landcover-v1.json").write_text(json.dumps(data,separators=(",",":"),allow_nan=False))
print(data["validation"])
