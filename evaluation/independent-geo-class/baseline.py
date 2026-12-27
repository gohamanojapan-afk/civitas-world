"""Independent GEO-CLASS static watershed baseline (2026-12-28).
Base 1fb0a7c7c720c7e92633baac2e99c25e50b6ada6; previous oxidation CI
52128021533/52128021555/52128021595 success, not watershed verification.
Run: python evaluation/independent-geo-class/baseline.py world/data
  <local-water-connectivity-local.json> <local-output-directory>
Use original existing build-water-connectivity.mjs to generate local graph.
Budget 10s, warn 15s, stop 20s. Local snapshot 9c722ed: Earth SHA256
98bd044882f540713a59c25b8eb110e5161ac671e7ef1babb68847f292226c66,
ETOPO sidecar 3f8fcaee38d67a84289fdaa0012fc7298931374d98d90e63fb4c61fc3267f63e.
No official model changes; no local output or licensed data published.
Result: all 29,136 IDs retained; 8 missing heights remain unknown; corrected
river/lake tile counts 4261/1237, 25410 land-downstream edges. 3726 terminal
IDs incl 8 missing. Provisional sea outlets 2726, inland sinks 851, ambiguous
coastal sinks 141; associated land tiles 10115/16962/2051 respectively.
Divide candidate edges 27894, tiles 21284 (73.05%); missing height edges
excluded. Uniform unit tracer residual 0, strictly descending edges verified.
Largest basin 222 tiles. First run failed from local spherical-vector typo
(corrected cos(latitude)*cos(longitude)); rerun 2.447s calculation, repeat
same counts. No verified river direction provided, thus entirely elevation
baseline; each sea-exit land tile is distinct root. Sinks are local minima,
NOT proven closed basins. Coastal provisional candidate count 2747 using
positive ocean fraction and components 0,1,2; components assumed open seas,
not certified actual mouth. Sea height zero. Virtual strait edges accepted
as design candidate (e.g. Gibraltar), not implemented or needed for this
static outlet classification. Caspian excluded. Boundary flags at differing
land terminal IDs; multi-basin membership and neighbor-proportional runoff
not yet applied. Next: visualize and compare flow/basin morphology, then
test depression/flat handling preserving real closed basins; river-priority
only when independently confirmed direction available.
"""
import json, math, time, argparse
from collections import Counter, defaultdict
from pathlib import Path
s=time.perf_counter()
parser=argparse.ArgumentParser()
parser.add_argument('data',type=Path)
parser.add_argument('water_graph',type=Path)
parser.add_argument('out',type=Path)
args=parser.parse_args()
p=args.data; out=args.out; out.mkdir(parents=True,exist_ok=True)
def read(path): return json.loads(path.read_bytes())
T={t['id']:t for t in read(p/'earth-v1.json')['tiles']}
Z={t['id']:t['landElevationM'] for t in read(p/'elevation-v1.json')['tiles']}
F={t['id']:t for t in read(p/'surface-fractions-v1.json')['tiles']}
H={t['id']:t for t in read(p/'hydro-links-v1.json')['tiles']}
assert set(T)==set(Z)==set(F)==set(H) and len(T)==29136
pole='hex:44225'; assert T[pole]['lat']==-90 and len(H[pole]['riverIds'])==477 and len(H[pole]['lakeIds'])==406
H[pole]={**H[pole],'riverIds':[],'lakeIds':[]}
W=read(args.water_graph)
wids={t['id'] for t in W['nodes']}; adj={i:[] for i in wids}
for e in W['edges']:adj[e['a']].append(e['b']);adj[e['b']].append(e['a'])
left=set(wids); groups=[]
while left:
 q=[left.pop()]
 for i in q:
  for j in adj[i]:
   if j in left:left.remove(j);q.append(j)
 groups.append(q)
groups.sort(key=lambda c:(-len(c),min(c)))
assert [len(c) for c in groups[:4]]==[70172,522,75,68]
# Provisional open-sea components (world ocean, Mediterranean, Black Sea).
# No new transport edges or hydrodynamic strait parameters are added.
sea=set().union(*map(set,groups[:3]))
S=defaultdict(list); shore=set()
for e in W['shore']:
 shore.add(e['land'])
 if e['water'] in sea and F[e['land']]['oceanFraction']>0:S[e['land']].append(e)
def unit(t):
 a,b=map(math.radians,(t['lon'],t['lat']))
 return math.cos(b)*math.cos(a),math.cos(b)*math.sin(a),math.sin(b)
V={i:unit(t) for i,t in T.items()}
def km(i,j):
 d=sum(a*b for a,b in zip(V[i],V[j]));return 6371*math.acos(min(1,max(-1,d)))
D={}; term={}; sea_out={}
for i,t in T.items():
 z=Z[i]
 if z is None: D[i]=None;term[i]='missing_elevation';continue
 choices=[((z-Z[j])/km(i,j),j) for j in t['neighbors'] if j in T and Z[j] is not None and Z[j]<z]
 best=max(choices,default=(0,None))
 se=max(((z/e['distanceKm'],e['water']) for e in S.get(i,[]) if z>0),default=(0,None))
 if se[0]>best[0]:
  D[i]=None;term[i]='provisional_sea';sea_out[i]=se[1]
 elif best[1] is not None:D[i]=best[1]
 else:D[i]=None;term[i]='unresolved_coastal_sink' if i in shore or F[i]['oceanFraction']>0 else 'inland_sink'
# Strictly descending DAG. Memoized terminal assignment in ascending z order.
C={i:i for i in T if Z[i] is None}
for i in sorted((i for i in T if Z[i] is not None),key=lambda i:(Z[i],i)):
 j=D[i];C[i]=C[j] if j else i
 assert j is None or Z[j]<Z[i]
assert len(C)==len(T)
roots=Counter(C.values());boundary=set();edges=[]
for i,t in T.items():
 for j in t['neighbors']:
  if j in T and i<j and Z[i] is not None and Z[j] is not None and C[i]!=C[j]:
   boundary.update((i,j));edges.append((i,j))
# Conservative uniform unit tracer; no dynamic runoff partition applied yet.
acc={i:1 for i in T}
for i in sorted((i for i in T if Z[i] is not None),key=lambda i:(Z[i],i),reverse=True):
 if D[i]:acc[D[i]]+=acc[i]
assert all(acc[k]==v for k,v in roots.items()) and sum(roots.values())==len(T)
classes=Counter(term[k] for k in roots)
mass=Counter()
for k,n in roots.items():mass[term[k]]+=n
result={'land_tiles':len(T),'missing_elevation':sum(z is None for z in Z.values()),'river_tiles_corrected':sum(bool(h['riverIds']) for h in H.values()),'lake_tiles_corrected':sum(bool(h['lakeIds']) for h in H.values()),'provisional_ocean_candidate_land_tiles':len(S),'land_downstream_edges':sum(v is not None for v in D.values()),'terminal_counts':dict(classes),'tiles_by_terminal_type':dict(mass),'divide_edges':len(edges),'divide_tiles':len(boundary),'largest_basins':[{'tile':k,'tiles':n,'type':term[k],'lat':T[k]['lat'],'lon':T[k]['lon']} for k,n in roots.most_common(10)],'tracer_residual':sum(acc[k] for k in roots)-len(T),'elapsed_seconds':time.perf_counter()-s}
(out/'summary.json').write_text(json.dumps(result,indent=2))
(out/'baseline.json').write_text(json.dumps({'tiles':[{'id':i,'downstream':D[i],'basin':C[i],'boundary':i in boundary,'terminal_type':term[C[i]],'sea_receiver':sea_out.get(i)} for i in T],'divide_edges':edges},separators=(',',':')))
print(json.dumps(result,indent=2))
