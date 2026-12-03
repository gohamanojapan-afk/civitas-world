import json,math
from pathlib import Path
root=Path("world/data")
earth=json.loads((root/"earth-v1.json").read_bytes())
ids={t["id"] for t in earth["tiles"]}
features=json.loads((root/"hydrography-v1.json").read_bytes())["features"]
kinds={f["id"]:f["properties"]["kind"] for f in features}
doc=json.loads((root/"hydro-links-v1.json").read_bytes())
rows=doc if isinstance(doc,list) else doc["tiles"]
assert len(rows)==len(ids) and {t["id"] for t in rows}==ids
seen=set();counts={}
for key,kind in [("riverIds","river"),("lakeIds","lake")]:
    n=0;tiles=0
    for t in rows:
        links=t[key]
        assert len(links)==len(set(links))
        assert all(kinds.get(k)==kind for k in links)
        n+=len(links);tiles+=bool(links);seen.update(links)
    counts[kind]={"links":n,"tiles":tiles}
assert seen==set(kinds)
print(json.dumps({"hydrographyReferentialIntegrity":counts,"allFeaturesLinked":True}))
climate=json.loads((root/"climate-v1.json").read_bytes())["tiles"]
for key,annual,divisor,lo,hi in [("monthlyTemperatureC","annualTemperatureC",12,-90,65),("monthlyPrecipitationMm","annualPrecipitationMm",1,0,12000)]:
    missing=0
    for t in climate:
        v=t[key]
        assert len(v)==12 and all(x is None or math.isfinite(x) and lo<=x<=hi for x in v)
        if None in v:
            assert t[annual] is None
            missing+=1
        else:
            assert math.isfinite(t[annual]) and abs(t[annual]-round(sum(v)/divisor,2))<0.011
    print(json.dumps({"annualAggregation":annual,"complete":len(climate)-missing,"missing":missing}))
