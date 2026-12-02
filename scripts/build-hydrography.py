import hashlib,json,math,sys,zipfile
from pathlib import Path
import geopandas as gpd
from PIL import Image,ImageDraw
from shapely.geometry import mapping, MultiLineString, MultiPolygon
from shapely import make_valid
from shapely.validation import explain_validity

def parts(g, target):
    if g.geom_type==target: return [g] if not g.is_empty else []
    return [p for child in getattr(g,'geoms',[]) for p in parts(child,target)]
def read_archive(path,kind):
    with zipfile.ZipFile(path) as z:
        shp=[n for n in z.namelist() if n.endswith(".shp")]
        if len(shp)!=1: raise ValueError("Expected one shapefile")
    g=gpd.read_file("zip://"+str(Path(path).resolve())).to_crs(4326)
    out=[]; audit=[]; seen=set()
    for idx,row in g.iterrows():
        geom=row.geometry
        if geom is None or geom.is_empty:
            audit.append({"row":str(idx),"action":"excluded","reason":"missing or empty"})
            continue
        if not geom.is_valid:
            reason=explain_validity(geom)
            repaired=make_valid(geom)
            pp=parts(repaired,"LineString" if kind=="river" else "Polygon")
            if not pp:
                audit.append({"row":str(idx),"action":"excluded","reason":reason})
                continue
            geom=pp[0] if len(pp)==1 else (MultiLineString(pp) if kind=="river" else MultiPolygon(pp))
            if not geom.is_valid:
                audit.append({"row":str(idx),"action":"excluded","reason":reason+"; repair invalid"})
                continue
            audit.append({"row":str(idx),"action":"repaired","reason":reason})
        allowed=("LineString","MultiLineString") if kind=="river" else ("Polygon","MultiPolygon")
        if geom.geom_type not in allowed: raise ValueError(geom.geom_type)
        name=row.get("name")
        name=name if isinstance(name,str) and name.strip() else None
        geometry=json.loads(json.dumps(mapping(geom)))
        key=hashlib.sha256(json.dumps(geometry,sort_keys=True,separators=(",",":")).encode()).hexdigest()
        if key in seen:
            audit.append({"row":str(idx),"action":"excluded","reason":"duplicate geometry"})
            continue
        seen.add(key)
        out.append({"type":"Feature","id":kind+":"+key,"properties":{"kind":kind,"name":name},"geometry":geometry})
    if not out or len({f["id"] for f in out})!=len(out): raise ValueError("Empty or duplicate geometry")
    print(kind, 'source',len(g),'retained',len(out),'audit',json.dumps(audit),flush=True)
    return out, {"kind":kind,"sourceCount":len(g),"retainedCount":len(out),"events":audit}
def project(lon,lat):
    a=math.radians(lon); r=348*(90-lat)/180
    return (360+r*math.sin(a),360+r*math.cos(a))
def line(coords):
    return [project(*p[:2]) for p in coords]
def render(features):
    im=Image.new("RGBA",(720,720)); d=ImageDraw.Draw(im)
    for f in features:
        g=f["geometry"]; c=g["coordinates"]; t=g["type"]
        if t in ("LineString","MultiLineString"):
            for l in ([c] if t=="LineString" else c):
                d.line(line(l),fill=(73,150,211,220),width=1)
        else:
            for poly in ([c] if t=="Polygon" else c):
                mask=Image.new("L",im.size); md=ImageDraw.Draw(mask)
                md.polygon(line(poly[0]),fill=255)
                for hole in poly[1:]: md.polygon(line(hole),fill=0)
                im.paste((50,117,180,230),(0,0,720,720),mask)
    if not im.getbbox(): raise ValueError("Empty overlay")
    return im
if __name__=="__main__":
    assert project(0,90)==(360,360)
    assert project(0,0)==(360,534)
    paths=sys.argv[1:3]
    rivers,ra=read_archive(paths[0],"river")
    lakes,la=read_archive(paths[1],"lake")
    features=rivers+lakes
    meta={"source":"Natural Earth 1:50m","archives":[{"file":Path(p).name,"sha256":hashlib.sha256(Path(p).read_bytes()).hexdigest()} for p in paths],"geometryAudit":[ra,la],"limitations":"Cartographic geometry only; no flow topology or basin inference"}
    Path("world/data/hydrography-v1.json").write_text(json.dumps({"type":"FeatureCollection","metadata":meta,"features":features},ensure_ascii=False,separators=(",",":")))
    render(features).save("world/maps/hydrography-v1.png")
    print("Hydrography features",len(features))
