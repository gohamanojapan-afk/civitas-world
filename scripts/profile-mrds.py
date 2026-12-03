import csv,io,json,zipfile,math,hashlib
from collections import Counter
from pathlib import Path
p=Path("/tmp/mrds.zip")
assert hashlib.sha256(p.read_bytes()).hexdigest()=="31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477"
values={k:Counter() for k in ("commod1","commod2","commod3","country","dev_stat")}
ids=Counter(); invalid=0; zero=0; total=0
with zipfile.ZipFile(p) as z, z.open("mrds.csv") as f:
    for row in csv.DictReader(io.TextIOWrapper(f,encoding="utf-8-sig",errors="replace",newline="")):
        total+=1
        ids[row["dep_id"].strip()]+=1
        for k,v in values.items(): v[row[k].strip()]+=1
        try:
            lat,lon=float(row["latitude"]),float(row["longitude"])
            assert math.isfinite(lat) and math.isfinite(lon) and -90<=lat<=90 and -180<=lon<=180
            zero+=lat==0 and lon==0
        except (ValueError,TypeError,AssertionError): invalid+=1
assert total==304632
out={"rows":total,"missingId":ids.get("",0),"duplicateIdRows":sum(n-1 for k,n in ids.items() if k),"invalidCoordinates":invalid,"zeroCoordinates":zero,"distinctValues":{k:len(v) for k,v in values.items()},"frequencies":{k:v.most_common(150) for k,v in values.items()}}
Path("mrds-profile-summary.json").write_text(json.dumps(out,indent=2))
print(json.dumps(out))
