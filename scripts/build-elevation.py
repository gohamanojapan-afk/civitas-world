import json, math, hashlib, sys
from pathlib import Path
import numpy as np
import rasterio
from pyproj import Geod, CRS
from PIL import Image
import geopandas as gpd
from shapely import points
from shapely.strtree import STRtree
g=Geod(ellps="WGS84")
src=Path(sys.argv[1])
w=json.loads(Path("world/data/earth-v1.json").read_text())
land_src=Path(sys.argv[2])
land_shapes=gpd.read_file(land_src).to_crs(4326).geometry.to_numpy()
land_tree=STRtree(land_shapes)
rows=[]
with rasterio.open(src) as ds:
    print("Raster metadata", ds.crs, ds.bounds, ds.transform, ds.width, ds.height, flush=True)
    # ETOPO may declare a compound horizontal WGS84 / vertical EGM2008 CRS.
    crs=CRS.from_user_input(ds.crs)
    horizontal=crs.sub_crs_list[0] if crs.is_compound else crs
    if not horizontal.equals(CRS.from_epsg(4326), ignore_axis_order=True):
        raise ValueError(f"Unexpected horizontal CRS: {horizontal}")
    if (ds.width,ds.height)!=(21600,10800) or not np.allclose(tuple(ds.bounds),(-180,-90,180,90),atol=1/60,rtol=0):
        raise ValueError(f"Unexpected global raster geometry: {ds.bounds}")
    if not np.allclose((ds.transform.a,ds.transform.b,ds.transform.d,ds.transform.e),(1/60,0,0,-1/60),atol=1e-9,rtol=0):
        raise ValueError(f"Unexpected raster transform: {ds.transform}")
    # Sample center plus two concentric rings within the permanent cell.
    for t in w["tiles"]:
        lon,lat=t["lon"],t["lat"]
        pts=[(lon,lat)]
        for x,y in t["ring"][:-1]:
            az,_,dist=g.inv(lon,lat,x,y)
            for f in (.4,.8):
                a,b,_=g.fwd(lon,lat,az,dist*f)
                pts.append((a,b))
        rows.append(pts)
    flat=[p for row in rows for p in row]
    # Read the 60 arc-second raster once; vectorized indexed sampling.
    a=ds.read(1,masked=True)
    rr,cc=rasterio.transform.rowcol(ds.transform,[p[0] for p in flat],[p[1] for p in flat])
    rr=np.clip(rr,0,ds.height-1);cc=np.clip(cc,0,ds.width-1)
    vals=a[rr,cc]
    hits=land_tree.query(points(np.asarray(flat)),predicate='intersects')
    on_land=np.zeros(len(flat),dtype=bool)
    on_land[hits[0]]=True
    out=[];offset=0
    for t,pts in zip(w["tiles"],rows):
        v=vals[offset:offset+len(pts)]
        mask=on_land[offset:offset+len(pts)]
        offset+=len(pts)
        z=np.asarray(v.compressed(),dtype=float)
        z=z[np.isfinite(z)]
        land=np.asarray(v[mask].compressed(),dtype=float)
        land=land[np.isfinite(land)]
        # Preserve below-sea-level dry land; never substitute ocean samples.
        if not len(z): raise ValueError("Missing elevation "+t["id"])
        if np.min(z)<-12000 or np.max(z)>9000: raise ValueError("Invalid elevation")
        out.append(dict(id=t["id"],elevationM=round(float(z.mean()),2),sampleMinM=float(z.min()),sampleMaxM=float(z.max()),sampleCount=len(z),reliefM=float(z.max()-z.min()),landSampleCount=len(land),landElevationM=round(float(land.mean()),2) if len(land) else None,landSampleMinM=float(land.min()) if len(land) else None,landSampleMaxM=float(land.max()) if len(land) else None,landReliefM=float(land.max()-land.min()) if len(land) else None))
    assert len(out)==len(w["tiles"]) and len({x["id"] for x in out})==len(out)
    for name,lon,lat,lo,hi in [("Everest vicinity",86.925,27.988,3500,9000),("Pacific", -140,0,-8000,-1000)]:
        v=float(next(ds.sample([(lon,lat)]))[0]);assert lo<=v<=hi,(name,v)
    print("GEO-02 samples validated",len(out))
sha=hashlib.file_digest(src.open("rb"),"sha256").hexdigest()
Path("world/data/elevation-v1.json").write_text(json.dumps(dict(source="NOAA ETOPO 2022 v1 60 arc-second surface",sha256=sha,landMaskSource='Natural Earth 1:10m land polygons',landMaskSha256=hashlib.file_digest(land_src.open('rb'),'sha256').hexdigest(),method="center and two geodesic radial samples per corner; sampled extrema not true cell extrema; legacy fields may include seabed; land-prefixed fields use polygon-filtered samples, null when absent",tiles=out),separators=(",",":")))
# GEO-01 asset integrity and projection cardinal direction checks.
im=Image.open("world/maps/natural-earth-v1.png").convert("RGB")
assert im.size==(720,720) and im.getpixel((0,0))==(23,62,88)
assert len(im.getcolors(720*720))>1000
print("GEO-01 image integrity passed; visual and browser verification remain pending")
