import csv,hashlib,json,zipfile,io
from pathlib import Path
p=Path("/tmp/mrds.zip")
h=hashlib.sha256()
with p.open("rb") as f:
    for chunk in iter(lambda:f.read(4194304),b""): h.update(chunk)
with zipfile.ZipFile(p) as z:
    members=[n for n in z.namelist() if n.lower().endswith(".csv")]
    assert members, "No CSV in candidate archive"
    tables=[]
    for n in members:
        with z.open(n) as f:
            reader=csv.reader(io.TextIOWrapper(f,encoding="utf-8-sig",errors="replace",newline=""))
            header=next(reader)
            assert header and len(header)==len(set(header)), n
            count=0; malformed=0
            for row in reader:
                count+=1
                malformed+=len(row)!=len(header)
            tables.append({"member":n,"columns":header,"rows":count,"malformed":malformed})
    assert any(t["rows"] for t in tables)
summary={"candidateUrl":"https://mrdata.usgs.gov/mrds/mrds-csv.zip","sha256":h.hexdigest(),"bytes":p.stat().st_size,"tables":tables,"status":"unverified source identity and license; schema probe only"}
Path("mrds-schema-summary.json").write_text(json.dumps(summary,indent=2))
print(json.dumps(summary))
