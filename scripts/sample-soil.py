import json, subprocess, hashlib, math
from pathlib import Path
import rasterio
from rasterio.warp import transform
root=Path("world/data")
earth=root/"earth-v1.json"
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==len({t["id"] for t in tiles})==29136
rows=[{"id":t["id"],"soil":{},"vegetation":None,"agriculturalSuitability":None} for t in tiles]
sources=[]
for prop,key,lo,hi in [("phh2o","pH",0,14),("soc","organicCarbonGKg",0,1000),("sand","sandPercent",0,100),("clay","clayPercent",0,100)]:
    # geodata soil_world returns converted physical units, not original integer encoding.
    subprocess.run(["Rscript","-e",f'library(geodata); x <- soil_world("{prop}",5,path=tempdir()); terra::writeRaster(x,"/tmp/soil-{prop}.tif",overwrite=TRUE)'],check=True)
    p=Path(f"/tmp/soil-{prop}.tif")
    with rasterio.open(p) as ds:
        assert ds.crs and ds.count==1
        xs,ys=transform("EPSG:4326",ds.crs,[t["lon"] for t in tiles],[t["lat"] for t in tiles])
        vals=[]
        for row,sample in zip(rows,ds.sample(zip(xs,ys),masked=True)):
            v=sample[0]
            n=None if bool(__import__('numpy').ma.getmaskarray(sample)[0]) or not math.isfinite(float(v)) else float(v)
            assert n is None or lo<=n<=hi,(prop,n)
            row["soil"][key]=None if n is None else round(n,3)
            if n is not None: vals.append(n)
        assert vals
        print(prop,len(vals),min(vals),max(vals),flush=True)
    h=hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda:f.read(1048576),b""):h.update(chunk)
    sources.append({"property":prop,"sha256":h.hexdigest(),"depthCm":[0,5]})
    p.unlink()
out={"version":1,"status":"candidate","source":"ISRIC SoilGrids, aggregated by geodata soil_world, 30 arcseconds, mean predictions","license":"CC-BY-4.0","attribution":"ISRIC World Soil Information; geodata processing; Poggio et al. (2021), doi:10.5194/soil-7-217-2021","earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"sources":sources,"tiles":rows}
(root/"soil-vegetation-v1.json").write_text(json.dumps(out,separators=(",",":"),allow_nan=False))
