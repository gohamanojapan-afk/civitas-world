"""Extract pre-QC, scaled source rasters using exact fractional pixel overlap.
Manifest entries: metric, source, version, year, path or https url, sha256,
land_mask (aligned raster, 1 land / 0 water), scope, unit.
LAI must already be day-weighted annual composite with temporal QC.
"""
import argparse,json,hashlib,pathlib,urllib.request
import numpy as np
import rasterio
from rasterio.windows import from_bounds
from shapely.geometry import Polygon,box
from shapely.ops import transform
from pyproj import Transformer

def extract(ds,mask,poly,signed=False):
    assert ds.crs==mask.crs and ds.transform==mask.transform and ds.shape==mask.shape
    assert ds.crs.is_projected and ds.transform.b==ds.transform.d==0
    w=from_bounds(*poly.bounds,transform=ds.transform).round_offsets().round_lengths()
    # Expand one pixel to include all partial boundary cells.
    w=rasterio.windows.Window(w.col_off-1,w.row_off-1,w.width+3,w.height+3)
    w=w.intersection(rasterio.windows.Window(0,0,ds.width,ds.height))
    v=ds.read(1,window=w,masked=True); land=mask.read(1,window=w,masked=True)
    tr=ds.window_transform(w); total=valid=weighted=0.
    for i,j in np.ndindex(v.shape):
        if np.ma.is_masked(land[i,j]) or land[i,j]!=1: continue
        x,y=tr*(j,i); X,Y=tr*(j+1,i+1)
        a=poly.intersection(box(min(x,X),min(y,Y),max(x,X),max(y,Y))).area
        total+=a
        if not np.ma.is_masked(v[i,j]) and np.isfinite(v[i,j]) and (signed or v[i,j]>=0):
            valid+=a;weighted+=a*float(v[i,j])
    return weighted/valid if valid else None,valid,total

def main():
    p=argparse.ArgumentParser();p.add_argument('geometry');p.add_argument('manifest');p.add_argument('output');p.add_argument('--global-cohort',action='store_true');a=p.parse_args()
    rows=json.load(open(a.geometry)); entries=json.load(open(a.manifest)); out=[]
    units={'agb':'Mg/ha','npp':'kg C/m2/year','lai':'m2/m2','cover':'percent'}
    for e in entries:
        assert e['year']==2020 and e['unit']==units[e['metric']] and e['qcApplied'] is True
        path=pathlib.Path(e['path'])
        if not path.exists() and e.get('url'):
            assert e['url'].startswith('https://')
            path.parent.mkdir(parents=True,exist_ok=True)
            urllib.request.urlretrieve(e['url'],path)
        assert hashlib.file_digest(open(path,'rb'),'sha256').hexdigest()==e['sha256']
        with rasterio.open(path) as ds,rasterio.open(e['land_mask']) as mask:
            # Require equal-area projected input; source preprocessing must preserve area.
            assert 'equal area' in ds.crs.to_wkt().lower() or 'sinusoidal' in ds.crs.to_wkt().lower()
            project=Transformer.from_crs('EPSG:4326',ds.crs,always_xy=True).transform
            for r in rows:
                if not a.global_cohort and r['role']!='primary':continue
                ring=r['ring']; assert all(isinstance(x,list) and len(x)==2 for x in ring)
                poly=transform(project,Polygon(ring)); assert poly.is_valid and poly.area>0
                try: value,valid,total=extract(ds,mask,poly,e['metric']=='npp')
                except rasterio.errors.WindowError: continue
                expected=poly.area*r['landFraction']
                coverage=min(1,valid/expected) if expected else 0
                if value is not None:out.append(dict(id=r['id'],metric=e['metric'],year=e['year'],source=e['source'],version=e['version'],scope=e['scope'],areaBasis='land',method='polygon-area-weighted',value=value,validFraction=coverage,validAreaM2=valid,maskedLandAreaM2=total))
    json.dump(out,open(a.output,'w'),indent=2)
if __name__=='__main__':main()
