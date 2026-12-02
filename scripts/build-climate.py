import json, hashlib, sys, zipfile, tempfile, math
from pathlib import Path
import numpy as np
import rasterio
root=Path("world/data")
ep=root/"earth-v1.json"
tiles=json.loads(ep.read_text())["tiles"]
assert len(tiles)==29136 and len({t["id"] for t in tiles})==len(tiles)
coords=[(t["lon"],t["lat"]) for t in tiles]
def read_months(path, variable):
    with zipfile.ZipFile(path) as z, tempfile.TemporaryDirectory() as tmp:
        result=[]
        for month in range(1,13):
            suffix=f"_{variable}_{month:02d}.tif"
            names=[n for n in z.namelist() if n.lower().endswith(suffix)]
            assert len(names)==1,(variable,month,names)
            p=Path(tmp)/Path(names[0]).name
            p.write_bytes(z.read(names[0]))
            with rasterio.open(p) as ds:
                assert ds.crs.to_epsg()==4326
                assert ds.width==4320 and ds.height==2160
                vals=[]
                for v in ds.sample(coords,masked=True):
                    x=v[0]
                    vals.append(None if np.ma.is_masked(x) or not math.isfinite(float(x)) else float(x))
                result.append(vals)
            p.unlink()
        return result
tp,pp=map(Path,sys.argv[1:])
temps=read_months(tp,"tavg"); prec=read_months(pp,"prec")
rows=[]
for i,t in enumerate(tiles):
    a=[m[i] for m in temps]; b=[m[i] for m in prec]
    assert all(x is None or -90<=x<=65 for x in a)
    assert all(x is None or 0<=x<=12000 for x in b)
    rows.append({"id":t["id"],"monthlyTemperatureC":a,"monthlyPrecipitationMm":b,"annualTemperatureC":round(sum(a)/12,2) if None not in a else None,"annualPrecipitationMm":round(sum(b),2) if None not in b else None})
stats={"tiles":len(rows),"completeTemperature":sum(r["annualTemperatureC"] is not None for r in rows),"completePrecipitation":sum(r["annualPrecipitationMm"] is not None for r in rows)}
assert stats["completeTemperature"]>0 and stats["completePrecipitation"]>0
out={"version":1,"source":"WorldClim 2.1, 1970–2000, 5 arc-minute monthly climatology","method":"Tile center raster sampling; annual temperature arithmetic mean of monthly means; annual precipitation sum; missing samples remain null","sources":{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (ep,tp,pp)},"stats":stats,"tiles":rows}
(root/"climate-v1.json").write_text(json.dumps(out,separators=(",",":"),allow_nan=False))
print(json.dumps(stats))
