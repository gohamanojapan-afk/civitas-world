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
        row={**t,"terrainEstimate":classify(z,rel),"negativeSample":lo<0}
        if "landSampleCount" in t:
            n=t["landSampleCount"]
            values=[t[k] for k in ("landElevationM","landSampleMinM","landSampleMaxM","landReliefM")]
            if type(n) is not int or not 0<=n<=t["sampleCount"]:
                raise ValueError("Invalid land sample count "+i)
            if n:
                m,a,b,d=values
                if not all(isinstance(x,(int,float)) and math.isfinite(x) for x in values) or not -12000<=a<=b<=9000 or not a-.005001<=m<=b+.005001 or not math.isclose(b-a,d,abs_tol=.01):
                    raise ValueError(f"Invalid land sample {i}: {values}")
                row["landTerrainEstimate"]=classify(m,d)
            else:
                if any(x is not None for x in values): raise ValueError("Unexpected land sample "+i)
                row["landTerrainEstimate"]=None
        out.append(row)
    return {"source":elevation["source"],"sourceSha256":elevation["sha256"],"method":"Provisional relief/elevation class; not measured area fractions; all samples may include seabed; wetland not inferred; landTerrainEstimate uses polygon-filtered samples when available; legacy terrainEstimate retained", "thresholds":{"hillsReliefM":200,"mountainReliefM":600,"mountainMeanM":1500},"tiles":out}
if __name__=="__main__":
    assert classify(0,199)=="plain" and classify(0,200)=="hills" and classify(0,600)=="mountain" and classify(1500,0)=="mountain"
    e=load("world/data/earth-v1.json")
    p=Path("world/data/elevation-v1.json")
    result=build(e,load(p))
    result["elevationSidecarSha256"]=hashlib.sha256(p.read_bytes()).hexdigest()
    Path("world/data/terrain-v1.json").write_text(json.dumps(result,separators=(",",":")))
    print("Validated permanent IDs and terrain estimates:",len(result["tiles"]))
