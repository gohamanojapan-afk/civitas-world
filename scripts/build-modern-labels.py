"""Modern reference labels only; no historical ownership or settlement inference."""
import json,hashlib,sys
from pathlib import Path
import numpy as np
import geopandas as gpd
from scipy.spatial import cKDTree
from shapely import points,make_valid
from shapely.strtree import STRtree

def xyz(coords):
    l,p=np.deg2rad(np.asarray(coords,dtype=float)).T
    return np.column_stack((np.cos(p)*np.cos(l),np.cos(p)*np.sin(l),np.sin(p)))
def value(row,*keys):
    for k in keys:
        v=row.get(k)
        if isinstance(v,str) and v.strip() and v!="-99":return v
    return None
def read(p):
    g=gpd.read_file(p).to_crs(4326)
    g.columns=[str(c).upper() if c!="geometry" else c for c in g.columns]
    return g
if __name__=="__main__":
    ep=Path("world/data/earth-v1.json");earth=json.loads(ep.read_bytes())
    cp,pp=map(Path,sys.argv[1:])
    countries,cities=read(cp),read(pp)
    geoms=[make_valid(g) if not g.is_valid else g for g in countries.geometry]
    tree=STRtree(geoms)
    coords=np.array([(t["lon"],t["lat"]) for t in earth["tiles"]])
    hits=tree.query(points(coords),predicate="intersects")
    labels=[[] for _ in coords]
    for i,j in zip(*hits):
        row=countries.iloc[int(j)]
        labels[int(i)].append({"name":value(row,"ADMIN","NAME"),"nameJa":value(row,"NAME_JA"),"continent":value(row,"CONTINENT"),"region":value(row,"SUBREGION"),"sourceCode":value(row,"ADM0_A3")})
    city_records=[]
    for _,row in cities.iterrows():
        g=row.geometry
        name=value(row,"NAME","NAMEASCII")
        if g is None or g.is_empty or g.geom_type!="Point" or name is None:continue
        city_records.append({"name":name,"nameJa":value(row,"NAME_JA"),"lon":float(g.x),"lat":float(g.y),"country":value(row,"ADM0NAME")})
    assert city_records
    d,nearest=cKDTree(xyz([(r["lon"],r["lat"]) for r in city_records])).query(xyz(coords))
    rows=[]
    for i,t in enumerate(earth["tiles"]):
        city=city_records[int(nearest[i])]
        rows.append({"id":t["id"],"modernAdminCandidates":labels[i],"nearestReferenceCity":{**city,"distanceKm":float(12742*np.arcsin(min(1,d[i]/2)))}})
    assert len(rows)==len({r["id"] for r in rows})==29136
    out={"version":1,"earthSha256":hashlib.sha256(ep.read_bytes()).hexdigest(),"source":"Natural Earth 1:10m administrative countries and populated places, modern cartographic reference","sources":{p.name:hashlib.file_digest(p.open("rb"),"sha256").hexdigest() for p in (cp,pp)},"method":"Point intersection; ambiguous and unmatched countries retained; nearest mapped city by spherical distance, not necessarily in same country; no historical ownership inferred","tiles":rows}
    Path("world/data/modern-labels-v1.json").write_text(json.dumps(out,separators=(",",":"),ensure_ascii=False))
    print(json.dumps({"tiles":len(rows),"matched":sum(bool(r["modernAdminCandidates"]) for r in rows),"ambiguous":sum(len(r["modernAdminCandidates"])>1 for r in rows),"referenceCities":len(city_records)}))
