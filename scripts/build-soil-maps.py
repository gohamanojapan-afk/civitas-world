import json, math
from pathlib import Path
from PIL import Image, ImageDraw
root=Path("world/data")
earth=json.loads((root/"earth-v1.json").read_text())["tiles"]
soil={t["id"]:t["soil"] for t in json.loads((root/"soil-vegetation-v1.json").read_text())["tiles"]}
cover={t["id"]:t["modernLandCoverFractions"] for t in json.loads((root/"landcover-v1.json").read_text())["tiles"]}
assert len(earth)==len(soil)==len(cover)==29136
assert set(soil)==set(cover)=={t["id"] for t in earth}
palette={"trees":(40,104,60),"grassland":(156,189,88),"shrubs":(135,148,75),"cropland":(217,187,88),"built":(184,94,86),"bare":(195,171,140),"snow":(188,216,232),"water":(70,138,194),"wetland":(88,156,153),"mangroves":(35,108,101),"moss":(167,174,139)}
def project(p):
    lon,lat=map(math.radians,p); r=348*(math.pi/2-lat)/math.pi
    return (360+r*math.sin(lon),360+r*math.cos(lon))
def ramp(x,lo,hi,a,b):
    f=max(0,min(1,(x-lo)/(hi-lo)))
    return tuple(round(u+(v-u)*f) for u,v in zip(a,b))
def land(v):
    if any(x is None for x in v.values()):return None
    assert abs(sum(v.values())-1)<1e-6
    return tuple(round(sum(v[k]*palette[k][i] for k in palette)) for i in range(3))
for mode,key,lo,hi,a,b in [("soil-ph","pH",3.5,9.5,(185,75,55),(65,110,180)),("soil-carbon","organicCarbonGKg",0,100,(215,190,150),(55,70,40)),("landcover",None,0,1,None,None)]:
    im=Image.new("RGB",(720,720),(23,62,88)); draw=ImageDraw.Draw(im); count=0
    for t in earth:
        v=soil[t["id"]][key] if key else None
        color=land(cover[t["id"]]) if key is None else None if v is None else ramp(v,lo,hi,a,b)
        count+=color is not None
        draw.polygon([project(p) for p in t["ring"]],fill=color if color is not None else (115,115,115))
    assert count>0
    p=Path("world/maps")/(mode+"-v1.png")
    im.save(p)
    with Image.open(p) as check:assert check.size==(720,720) and check.getpixel((0,0))==(23,62,88)
    print(mode,count,"missing",len(earth)-count)
