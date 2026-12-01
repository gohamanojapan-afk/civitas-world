import json, math, hashlib
from pathlib import Path
def load(p):
    return json.loads(Path(p).read_text())
def classify(mean, relief):
    return "mountain" if relief >= 600 or mean >= 1500 else "hills" if relief >= 200 else "plain"
def build(earth, elevation):
    ids=[t["id"] for t in earth["tiles"]]
    rows=elevation["tiles"]
    by={t["id"]:t for t in rows}
    if len(ids)!=len(set(ids)) or len(rows)!=len(by) or set(ids)!=set(by):
        raise ValueError("Permanent tile ID mismatch")
    out=[]
    for i in ids:
        t=by[i]
        z,lo,hi,rel=(t[k] for k in ("elevationM","sampleMinM","sampleMaxM","reliefM"))
        if not all(math.isfinite(x) for x in (z,lo,hi,rel)) or not -12000<=lo<=z<=hi<=9000 or not math.isclose(hi-lo,rel,abs_tol=.01) or not isinstance(t["sampleCount"],int) or t["sampleCount"]<1:
            raise ValueError("Invalid sample "+i)
        out.append({**t,"terrainEstimate":classify(z,rel),"negativeSample":lo<0})
    return {"source":elevation["source"],"sourceSha256":elevation["sha256"],"method":"Provisional relief/elevation class; not measured area fractions; all samples may include seabed; wetland not inferred", "thresholds":{"hillsReliefM":200,"mountainReliefM":600,"mountainMeanM":1500},"tiles":out}
if __name__=="__main__":
    assert classify(0,199)=="plain" and classify(0,200)=="hills" and classify(0,600)=="mountain" and classify(1500,0)=="mountain"
    e=load("world/data/earth-v1.json")
    p=Path("world/data/elevation-v1.json")
    result=build(e,load(p))
    result["elevationSidecarSha256"]=hashlib.sha256(p.read_bytes()).hexdigest()
    Path("world/data/terrain-v1.json").write_text(json.dumps(result,separators=(",",":")))
    print("Validated permanent IDs and terrain estimates:",len(result["tiles"]))
