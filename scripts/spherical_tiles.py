import math
import numpy as np
from scipy.spatial import cKDTree
def unit(lon,lat):
    a,b=map(math.radians,(lon,lat))
    return np.array([math.cos(b)*math.cos(a),math.cos(b)*math.sin(a),math.sin(b)])
def build_index(tiles):
    centers=np.array([unit(t["lon"],t["lat"]) for t in tiles])
    tree=cKDTree(centers)
    normals=[]
    for t,center in zip(tiles,centers):
        ring=np.array([unit(*v) for v in t["ring"]])
        if np.linalg.norm(ring[0]-ring[-1])<1e-10: ring=ring[:-1]
        n=np.cross(ring,np.roll(ring,-1,axis=0))
        lengths=np.linalg.norm(n,axis=1)
        assert len(n)>=3 and np.all(lengths>1e-12),t["id"]
        n=n/lengths[:,None]
        n*=np.where(n@center>=0,1,-1)[:,None]
        assert np.all(n@center>1e-10),t["id"]
        assert np.min(n@ring.T)>-1e-7,("nonconvex ring",t["id"])
        normals.append(n)
    def hits_for(point):
        _,indices=tree.query(point,k=12)
        return [int(i) for i in indices if np.all(normals[int(i)]@point>=-1e-10)]
    for i,center in enumerate(centers):
        assert hits_for(center)==[i],("center membership",tiles[i]["id"])
    return centers, hits_for
