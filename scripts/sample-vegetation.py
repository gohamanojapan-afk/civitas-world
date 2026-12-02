import json, hashlib, subprocess, math
from pathlib import Path
import rasterio
from rasterio.warp import transform
import numpy as np
root=Path("world/data")
earth=root/"earth-v1.json"
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==len({t["id"] for t in tiles})==29136
classes="trees grassland shrubs cropland built bare snow water wetland mangroves moss".split()
rows=[{"id":t["id"],"modernLandCoverRaw":{}} for t in tiles]
sources=[]
for k in classes:
    p=Path("/tmp/landcover-"+k+".tif")
    subprocess.run(["Rscript","-e",f'library(geodata); x <- landcover("{k}",path=tempdir()); print(x); stopifnot(terra::nlyr(x)==1); terra::writeRaster(x,"{p}",overwrite=TRUE)'],check=True)
    vals=[]
    with rasterio.open(p) as ds:
        assert ds.crs and ds.count==1
        xs,ys=transform("EPSG:4326",ds.crs,[t["lon"] for t in tiles],[t["lat"] for t in tiles])
        for row,v in zip(rows,ds.sample(zip(xs,ys),masked=True)):
            x=None if np.ma.getmaskarray(v)[0] or not math.isfinite(float(v[0])) else float(v[0])
            assert x is None or 0<=x<=100,(k,x)
            row["modernLandCoverRaw"][k]=x
            if x is not None:vals.append(x)
        assert vals
        print(k,len(vals),min(vals),max(vals),flush=True)
    h=hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda:f.read(1048576),b""):h.update(chunk)
    sources.append({"class":k,"sha256":h.hexdigest()})
    p.unlink()
sums=[sum(r["modernLandCoverRaw"].values()) for r in rows if all(v is not None for v in r["modernLandCoverRaw"].values())]
print("complete",len(sums),"sum quantiles",np.quantile(sums,[0,.1,.5,.9,1]).tolist() if sums else [],flush=True)
out={"version":1,"status":"candidate-raw-units-pending","source":"ESA WorldCover 10 m 2020 v100 via geodata 30 arcsecond aggregation","license":"CC-BY-4.0","attribution":"Zanaga et al. 2021, doi:10.5281/zenodo.5571936","earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"sources":sources,"tiles":rows}
(root/"vegetation-candidate.json").write_text(json.dumps(out,separators=(",",":"),allow_nan=False))
