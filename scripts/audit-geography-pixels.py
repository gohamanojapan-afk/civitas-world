import json,math
from pathlib import Path
from PIL import Image,ImageDraw
root=Path("world/data")
tiles=json.loads((root/"earth-v1.json").read_bytes())["tiles"]
soil={t["id"]:t["soil"] for t in json.loads((root/"soil-vegetation-v1.json").read_bytes())["tiles"]}
def project(lon,lat):
    r=348*(90-lat)/180
    a=math.radians(lon)
    return 360+r*math.sin(a),360+r*math.cos(a)
# Reproduce polygon ownership independently of the color map.
owner=Image.new("I",(720,720),0)
draw=ImageDraw.Draw(owner)
for i,t in enumerate(tiles,1):
    draw.polygon([project(*p) for p in t["ring"]],fill=i)
for mode,key,lo,hi,a,b in [("soil-ph","pH",3.5,9.5,(185,75,55),(65,110,180)),("soil-carbon","organicCarbonGKg",0,100,(215,190,150),(55,70,40))]:
    im=Image.open(Path("world/maps")/(mode+"-v1.png")).convert("RGB")
    colors=[(23,62,88)]
    for t in tiles:
        v=soil[t["id"]][key]
        f=0 if v is None else max(0,min(1,(v-lo)/(hi-lo)))
        colors.append((115,115,115) if v is None else tuple(round(u+(w-u)*f) for u,w in zip(a,b)))
    # Only compare interiors; rounding at polygon edges can differ.
    checked=0;bad=0
    for y in range(1,719):
        for x in range(1,719):
            i=owner.getpixel((x,y))
            if not i or any(owner.getpixel((x+dx,y+dy))!=i for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))):continue
            checked+=1
            bad+=im.getpixel((x,y))!=colors[i]
    print(json.dumps({"map":mode,"interiorPixels":checked,"mismatches":bad}))
    assert checked>1000 and bad==0


palette={"trees":(40,104,60),"grassland":(156,189,88),"shrubs":(135,148,75),"cropland":(217,187,88),"built":(184,94,86),"bare":(195,171,140),"snow":(188,216,232),"water":(70,138,194),"wetland":(88,156,153),"mangroves":(35,108,101),"moss":(167,174,139)}
cover={t["id"]:t["modernLandCoverFractions"] for t in json.loads((root/"landcover-v1.json").read_bytes())["tiles"]}
colors=[(23,62,88)]
for t in tiles:
    v=cover[t["id"]]
    assert set(v)==set(palette)
    if any(x is None for x in v.values()):
        colors.append((115,115,115))
    else:
        assert all(0<=x<=1 for x in v.values()) and abs(sum(v.values())-1)<1e-6
        colors.append(tuple(round(sum(v[k]*palette[k][j] for k in palette)) for j in range(3)))
im=Image.open("world/maps/landcover-v1.png").convert("RGB")
checked=bad=0
for y in range(1,719):
    for x in range(1,719):
        i=owner.getpixel((x,y))
        if not i or any(owner.getpixel((x+dx,y+dy))!=i for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))):continue
        checked+=1
        bad+=im.getpixel((x,y))!=colors[i]
print(json.dumps({"map":"landcover","interiorPixels":checked,"mismatches":bad}))
assert checked>1000 and bad==0


climate={t["id"]:t for t in json.loads((root/"climate-v1.json").read_bytes())["tiles"]}
for mode,key,stops in [("temp","annualTemperatureC",[(45,70,160),(245,245,220),(185,45,35)]),("rain","annualPrecipitationMm",[(200,150,70),(110,185,150),(20,65,150)])]:
    colors=[(23,62,88)]
    for t in tiles:
        v=climate[t["id"]][key]
        if v is None:
            colors.append((115,115,115));continue
        f=max(0,min(1,(v+40)/80 if mode=="temp" else v/3000))*2
        j=min(1,int(f));w=f-j
        colors.append(tuple(round(a+(b-a)*w) for a,b in zip(stops[j],stops[j+1])))
    im=Image.open("world/maps/climate-"+mode+"-v1.png").convert("RGB")
    checked=bad=0
    for y in range(1,719):
        for x in range(1,719):
            i=owner.getpixel((x,y))
            if not i or any(owner.getpixel((x+dx,y+dy))!=i for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))):continue
            checked+=1
            bad+=im.getpixel((x,y))!=colors[i]
    print(json.dumps({"map":"climate-"+mode,"interiorPixels":checked,"mismatches":bad}))
    assert checked>1000 and bad==0


# Reconstruct the transparent hydrography overlay from retained geometries.
from PIL import ImageChops
features=json.loads((root/"hydrography-v1.json").read_bytes())["features"]
assert len(features)==len({f["id"] for f in features})==883
overlay=Image.new("RGBA",(720,720))
counts={"river":0,"lake":0}
for f in features:
    g=f["geometry"];typ=g["type"];coords=g["coordinates"]
    kind=f["properties"]["kind"];counts[kind]+=1
    if kind=="river":
        assert typ in ("LineString","MultiLineString")
        for line in ([coords] if typ=="LineString" else coords):
            ImageDraw.Draw(overlay).line([project(*p[:2]) for p in line],fill=(73,150,211,220),width=1)
    else:
        assert kind=="lake" and typ in ("Polygon","MultiPolygon")
        for poly in ([coords] if typ=="Polygon" else coords):
            mask=Image.new("L",overlay.size)
            md=ImageDraw.Draw(mask)
            md.polygon([project(*p[:2]) for p in poly[0]],fill=255)
            for hole in poly[1:]:
                md.polygon([project(*p[:2]) for p in hole],fill=0)
            overlay.paste((50,117,180,230),(0,0,720,720),mask)
assert counts=={"river":477,"lake":406}
actual=Image.open("world/maps/hydrography-v1.png").convert("RGBA")
assert actual.size==overlay.size
bad=sum(a!=b for a,b in zip(actual.getdata(),overlay.getdata()))
visible=sum(p[3]>0 for p in overlay.getdata())
print(json.dumps({"map":"hydrography","pixels":720*720,"visiblePixels":visible,"mismatches":bad,"features":counts}))
assert visible>0 and bad==0
