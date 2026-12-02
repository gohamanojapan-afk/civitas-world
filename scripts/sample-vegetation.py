import json, hashlib
from pathlib import Path
import rasterio
from rasterio.warp import transform
import numpy as np
root=Path("world/data")
earth=root/"earth-v1.json"
tiles=json.loads(earth.read_text())["tiles"]
assert len(tiles)==len({t["id"] for t in tiles})==29136
# MODIS MCD12C1 annual land cover, IGBP classification, modern reference only.
p=Path("/tmp/landcover.tif")
classes={0:"water",1:"evergreen needleleaf forest",2:"evergreen broadleaf forest",3:"deciduous needleleaf forest",4:"deciduous broadleaf forest",5:"mixed forest",6:"closed shrublands",7:"open shrublands",8:"woody savannas",9:"savannas",10:"grasslands",11:"permanent wetlands",12:"croplands",13:"urban and built-up",14:"cropland natural vegetation mosaic",15:"snow and ice",16:"barren",17:"water"}
rows=[]
with rasterio.open(p) as ds:
    assert ds.crs and ds.count==1
    xs,ys=transform("EPSG:4326",ds.crs,[t["lon"] for t in tiles],[t["lat"] for t in tiles])
    for t,v in zip(tiles,ds.sample(zip(xs,ys),masked=True)):
        x=None if np.ma.getmaskarray(v)[0] else int(v[0])
        if x==255:x=None
        assert x is None or x in classes,x
        rows.append({"id":t["id"],"modernLandCoverCode":x,"modernLandCover":classes.get(x)})
assert len(rows)==29136
from collections import Counter
counts=Counter(str(r["modernLandCoverCode"]) for r in rows)
assert sum(v for k,v in counts.items() if k!="None")>0
out={"version":1,"status":"candidate","source":"MODIS MCD12C1 IGBP modern land cover via geodata","earthSha256":hashlib.sha256(earth.read_bytes()).hexdigest(),"rasterSha256":hashlib.sha256(p.read_bytes()).hexdigest(),"counts":dict(counts),"tiles":rows}
(root/"vegetation-candidate.json").write_text(json.dumps(out,separators=(",",":")))
print(dict(counts))
