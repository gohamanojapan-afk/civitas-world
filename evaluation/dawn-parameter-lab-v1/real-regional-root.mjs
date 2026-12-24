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
import {rootWaterStep} from '../../engine/src/models/dawn-lab-root-water.mjs';
for(const n of [96,192]){
 const states=Object.fromEntries(nodes.map(v=>[v.id,{water:{surface:.02,deep:.3,runoff:0,vapor:0},plants:{p:{carbon:.01,reserveC:.002,rootC:.004}}}]));
 const total=()=>nodes.reduce((a,v)=>a+Object.values(states[v.id].water).reduce((s,x)=>s+x,0)*v.area,0);
 const initial=total();let rain=0,error=0,exchanged=0,uptake=0,runoff=0;
 for(let i=0;i<n;i++){
  for(const r of rows){const id=r.id,g=geometry[id],input=r.climate.annualPrecipitationMm*.001/n;rain+=input*g.area;const z=rootWaterStep(states[id],{dt:1/n,rain:input,traits:{p:{rootTarget:.4}},surfaceCapacity:.1,deepCapacity:g.deepCapacity,percolation:1,demandRate:4,evaporationRate:.5,infiltrationMode:'bounded',hydrology:{...g,capillaryRate:.1,capillaryLength:.5}});runoff+=(z.state.water.runoff-states[id].water.runoff)*g.area;uptake+=z.used*g.area;states[id]=z.state;}
  const z=regionalGroundStep(Object.fromEntries(nodes.map(v=>[v.id,states[v.id].water.deep])),geometry,edges,1/n);exchanged+=z.exchanged;for(const v of nodes)states[v.id].water.deep=z.depth[v.id];
  error=Math.max(error,Math.abs(total()-initial-rain));
 }
 assert.ok(error/(initial+rain)<1e-10);console.log(JSON.stringify({n,rain,uptake,runoff,exchanged,error,relativeError:error/(initial+rain)}));
}
