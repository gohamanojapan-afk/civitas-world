import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs';
import {auditHydroGeography} from '../../engine/src/models/dawn-lab-hydro-geography.mjs';
import {regionalGeometry,regionalGroundStep} from '../../engine/src/models/dawn-lab-regional-geometry.mjs';
const scope=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-scope-v2.json',import.meta.url),'utf8'));
const {rows,edges:adj,summary}=auditHydroGeography(await loadFixedScenarioGeography(),scope);
const by=new Map(rows.map(r=>[r.id,r]));
const distance=(a,b)=>{const rad=Math.PI/180,p=a.lat*rad,q=b.lat*rad,h=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin((b.lon-a.lon)*rad/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.min(1,h)));};
// SI area, elevation and depth. Uniform provisional aquifer; no inferred lithology.
const nodes=rows.map(r=>({id:r.id,area:r.landAreaKm2*1e6,elevation:r.terrain?.elevationM,thickness:30,yield:.1,conductivity:1000,outlet:null}));
const links=adj.map(([a,b])=>({a,b,distance:distance(by.get(a),by.get(b)),width:Math.sqrt(Math.min(by.get(a).landAreaKm2,by.get(b).landAreaKm2)*1e6)}));
const {geometry,edges}=regionalGeometry(nodes,links);
const sum=d=>nodes.reduce((a,n)=>a+d[n.id]*n.area,0);
const results=[];
for(const n of [96,192,384]){
 let d=Object.fromEntries(nodes.map(v=>[v.id,.3])),initial=sum(d),rain=0,overflow=0,error=0,exchanged=0;
 for(let i=0;i<n;i++){
  for(const r of rows){const g=geometry[r.id],p=r.climate?.annualPrecipitationMm;assert.ok(Number.isFinite(p)&&p>=0);const input=p*.001/n*.1;rain+=input*g.area;const next=d[r.id]+input;overflow+=Math.max(0,next-g.deepCapacity)*g.area;d[r.id]=Math.min(next,g.deepCapacity);}
  const z=regionalGroundStep(d,geometry,edges,1/n);d=z.depth;exchanged+=z.exchanged;
  error=Math.max(error,Math.abs(sum(d)+overflow-initial-rain));assert.ok(Object.entries(d).every(([id,v])=>Number.isFinite(v)&&v>=-1e-12&&v<=geometry[id].deepCapacity+1e-12));
 }
 const relativeError=error/Math.max(1,initial+rain);assert.ok(relativeError<1e-10);assert.ok(exchanged>0);
 results.push({n,depth:d,exchanged});console.log(JSON.stringify({n,summary,initial,rain,overflow,final:sum(d),error,relativeError,exchanged,min:Math.min(...Object.values(d)),max:Math.max(...Object.values(d))}));
}
for(let i=1;i<results.length;i++){const a=results[i-1],b=results[i];console.log(JSON.stringify({from:a.n,to:b.n,weightedDepthDifference:nodes.reduce((s,v)=>s+Math.abs(a.depth[v.id]-b.depth[v.id])*v.area,0)/nodes.reduce((s,v)=>s+v.area,0),exchangeRelativeDifference:Math.abs(a.exchanged-b.exchanged)/a.exchanged}));}
