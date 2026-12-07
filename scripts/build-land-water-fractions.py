"""GEO-01/07: spherical area-weighted land/lake/ocean fraction estimates.
Natural Earth polygon rasterization is a numerical approximation, not exact
coastline-clipped area. Retain permanent mesh and full cell area.
"""
import json,hashlib,sys
from pathlib import Path
import numpy as np
import geopandas as gpd
from rasterio.features import rasterize
from rasterio.transform import from_bounds

def xyz(lonlat):
    l,p=np.deg2rad(np.asarray(lonlat,dtype=float)).T
    return np.column_stack((np.cos(p)*np.cos(l),np.cos(p)*np.sin(l),np.sin(p)))
def unit(v): return v/np.linalg.norm(v,axis=-1,keepdims=True)
def area(a,b,c):
    return 2*np.arctan2(np.abs(np.sum(a*np.cross(b,c),axis=-1)),1+np.sum(a*b,axis=-1)+np.sum(b*c,axis=-1)+np.sum(c*a,axis=-1))
def refine(tris):
    a,b,c=tris[:,0],tris[:,1],tris[:,2]
    ab,bc,ca=unit(a+b),unit(b+c),unit(c+a)
    return np.concatenate([np.stack(v,axis=1) for v in ((a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca))])
def sample(tris,mask):
    a,b,c=tris[:,0],tris[:,1],tris[:,2]
    weights=area(a,b,c)
    p=unit(a+b+c)
    lon=np.rad2deg(np.arctan2(p[:,1],p[:,0]))
    lat=np.rad2deg(np.arcsin(np.clip(p[:,2],-1,1)))
    h,w=mask.shape
    col=np.clip(((lon+180)*w/360).astype(int),0,w-1)
    row=np.clip(((90-lat)*h/180).astype(int),0,h-1)
    flags=mask[row,col]
    # code 1 land only, 2 or 3 lake, 4 ocean only, otherwise unresolved.
    classes=np.zeros(len(flags),dtype=np.uint8)
    classes[flags==1]=1
    classes[(flags==2)|(flags==3)]=2
    classes[flags==4]=3
    sums=np.bincount(classes,weights=weights,minlength=4)
    return sums/sums.sum(),float(weights.sum())
def path_surface(mask,edges,coords,ends):
    # Sample the shorter great-circle arc by normalized chord interpolation.
    # This is evidence of sampled surface only, not continuous clearance.
    h,w=mask.shape
    weights=np.linspace(0,1,17)[None,:,None]
    totals={k:0 for k in ("land","lake","ocean","unresolved")}
    for offset in range(0,len(edges),4096):
        batch=edges[offset:offset+4096]
        a=np.array([coords[e[ends[0]]] for e in batch])[:,None,:]
        b=np.array([coords[e[ends[1]]] for e in batch])[:,None,:]
        v=unit(a*(1-weights)+b*weights)
        lon=np.rad2deg(np.arctan2(v[:,:,1],v[:,:,0]))
        lat=np.rad2deg(np.arcsin(np.clip(v[:,:,2],-1,1)))
        col=np.clip(((lon+180)*w/360).astype(int),0,w-1)
        row=np.clip(((90-lat)*h/180).astype(int),0,h-1)
        flags=mask[row,col]
        classes={"land":flags==1,"lake":(flags==2)|(flags==3),"ocean":flags==4}
        classes["unresolved"]=~(classes["land"]|classes["lake"]|classes["ocean"])
        counts={k:np.sum(v,axis=1) for k,v in classes.items()}
        for i,e in enumerate(batch):
            e["arcSurfaceSamples"]={k:int(v[i]) for k,v in counts.items()}
            assert sum(e["arcSurfaceSamples"].values())==17
            for k,n in e["arcSurfaceSamples"].items():totals[k]+=n
    return totals

def layer(path,shape,transform):
    g=gpd.read_file(path).to_crs(4326)
    return rasterize(((geom,1) for geom in g.geometry if geom is not None and not geom.is_empty),out_shape=shape,transform=transform,dtype="uint8")
if __name__=="__main__":
    earth_path=Path("world/data/earth-v1.json")
    earth=json.loads(earth_path.read_bytes())
    land,lakes,ocean=map(Path,sys.argv[1:])
    # One arc-minute raster; polygon boundaries sampled at pixel centers.
    shape=(10800,21600); transform=from_bounds(-180,-90,180,90,shape[1],shape[0])
    mask=layer(land,shape,transform)
    for p,bit in [(lakes,2),(ocean,4)]:
        v=layer(p,shape,transform); v*=bit; mask|=v; del v
    rows=[]; maximum=0
    fields=("unresolvedFraction","landFraction","lakeFraction","oceanFraction")
    for t in earth["tiles"]:
        ring=xyz(t["ring"][:-1]);center=xyz([(t["lon"],t["lat"])])[0]
        tris=np.stack((np.broadcast_to(center,ring.shape),ring,np.roll(ring,-1,axis=0)),axis=1)
        coarse=refine(tris); fine=refine(coarse)
        f0,_=sample(coarse,mask); f1,steradians=sample(fine,mask)
        assert abs(float(f1.sum())-1)<1e-12 and np.all(f1>=0)
        assert abs(steradians*6371**2-t["areaKm2"])<max(.0001,t["areaKm2"]*1e-7)
        change=float(np.max(np.abs(f1-f0)));maximum=max(maximum,change)
        rows.append({"id":t["id"],**dict(zip(fields,map(float,f1))),"coarseFineMaxDelta":change,"sampleCount":len(fine)})
    assert len(rows)==len({r["id"] for r in rows})==29136
    out={"version":1,"earthSha256":hashlib.sha256(earth_path.read_bytes()).hexdigest(),"sources":{p.name:hashlib.file_digest(p.open("rb"),"sha256").hexdigest() for p in (land,lakes,ocean)},"method":"Natural Earth 10m polygon raster at 1 arc-minute; spherical triangle area weighted centroid samples; 2 subdivision levels; coarse/fine delta is diagnostic not confidence interval; overlap and uncovered points unresolved; modern lakes may include reservoirs","tiles":rows}
    Path("land-water-fractions-local.json").write_text(json.dumps(out,separators=(",",":")))
    physical_path=Path("physical-connectivity-local.json")
    water_path=Path("water-surface-connectivity-local.json")
    if physical_path.exists() and water_path.exists():
        physical=json.loads(physical_path.read_bytes())
        water=json.loads(water_path.read_bytes())
        assert physical["earthSha256"]==water["earthSha256"]==out["earthSha256"]
        nodes=earth["tiles"]+water["nodes"]
        vectors=xyz([(n["lon"],n["lat"]) for n in nodes])
        coords={n["id"]:v for n,v in zip(nodes,vectors)}
        assert len(coords)==100002
        totals={}
        for name,edges,ends in [("land",physical["edges"],("a","b")),("water",water["edges"],("a","b")),("transition",water["shore"],("land","water"))]:
            totals[name]=path_surface(mask,edges,coords,ends)
        assert sum(len(e) for e in (physical["edges"],water["edges"],water["shore"]))==300000
        for path,doc in ((physical_path,physical),(water_path,water)):
            doc["arcSurfaceMethod"]="17 samples on normalized chord along shorter great-circle arc; Natural Earth 1 arc-minute raster; counts not path fractions or navigability; narrow crossings may be missed"
            doc["arcSurfaceSources"]=out["sources"]
            path.write_text(json.dumps(doc,separators=(",",":")))
        print(json.dumps({"arcSurfaceSampleTotals":totals,"edges":300000,"samplesPerEdge":17}))
    print(json.dumps({"tiles":len(rows),"mixedSurfaceTiles":sum(sum(r[k]>0 for k in fields)>1 for r in rows),"meanFractions":{k:float(np.mean([r[k] for r in rows])) for k in fields},"maxCoarseFineDelta":maximum}))
