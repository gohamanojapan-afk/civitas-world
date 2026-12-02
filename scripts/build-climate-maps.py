import json, math
from pathlib import Path
from PIL import Image, ImageDraw
root=Path("world/data")
earth=json.loads((root/"earth-v1.json").read_text())
climate=json.loads((root/"climate-v1.json").read_text())
by={t["id"]:t for t in climate["tiles"]}
assert len(by)==len(climate["tiles"])==len(earth["tiles"])==29136
assert set(by)=={t["id"] for t in earth["tiles"]}
def color(x,mode):
    if x is None:return (115,115,115)
    stops=([(45,70,160),(245,245,220),(185,45,35)] if mode=="temp" else [(200,150,70),(110,185,150),(20,65,150)])
    f=max(0,min(1,(x+40)/80 if mode=="temp" else x/3000))*2
    i=min(1,int(f)); w=f-i
    return tuple(round(a+(b-a)*w) for a,b in zip(stops[i],stops[i+1]))
def project(p):
    lon,lat=map(math.radians,p); r=348*(math.pi/2-lat)/math.pi
    return (360+r*math.sin(lon),360+r*math.cos(lon))
for t in by.values():
    for k,annual,lo,hi in [("monthlyTemperatureC","annualTemperatureC",-90,65),("monthlyPrecipitationMm","annualPrecipitationMm",0,12000)]:
        v=t[k]; assert len(v)==12 and all(x is None or math.isfinite(x) and lo<=x<=hi for x in v)
        expected=None if None in v else round(sum(v)/(12 if k=="monthlyTemperatureC" else 1),2)
        assert (t[annual] is None if expected is None else abs(t[annual]-expected)<0.011)
for mode,key in [("temp","annualTemperatureC"),("rain","annualPrecipitationMm")]:
    im=Image.new("RGB",(720,720),(23,62,88)); draw=ImageDraw.Draw(im)
    for t in earth["tiles"]:
        draw.polygon([project(p) for p in t["ring"]],fill=color(by[t["id"]][key],mode))
    im.save("world/maps/climate-"+mode+"-v1.png")
    vals=[t[key] for t in by.values() if t[key] is not None]
    assert vals
    print(mode,len(vals),min(vals),max(vals),"missing",len(by)-len(vals))
print("Climate ID and annual aggregation validation passed")
