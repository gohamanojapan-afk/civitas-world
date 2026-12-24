import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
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
const frames=[];
for(const n of [96,192]){
 const states=Object.fromEntries(nodes.map(v=>[v.id,{water:{surface:.02,deep:.3,runoff:0,vapor:0},plants:{p:{carbon:.01,reserveC:.002,rootC:.004}}}]));
 const total=()=>nodes.reduce((a,v)=>a+Object.values(states[v.id].water).reduce((s,x)=>s+x,0)*v.area,0);
 const flux=Object.fromEntries(nodes.map(v=>[v.id,{uptake:0,evaporation:0,infiltration:0}]));
 const snapshot=month=>({month,ground:nodes.map(v=>states[v.id].water.deep*1000),soil:nodes.map(v=>states[v.id].water.surface*1000),uptake:nodes.map(v=>flux[v.id].uptake*1000),evaporation:nodes.map(v=>flux[v.id].evaporation*1000),infiltration:nodes.map(v=>flux[v.id].infiltration*1000)});if(n===192)frames.push(snapshot(0));
 const initial=total();let rain=0,error=0,exchanged=0,uptake=0,runoff=0;
 for(let i=0;i<n;i++){
  for(const r of rows){const id=r.id,g=geometry[id],input=r.climate.annualPrecipitationMm*.001/n;rain+=input*g.area;const z=rootWaterStep(states[id],{dt:1/n,rain:input,traits:{p:{rootTarget:.4}},surfaceCapacity:.1,deepCapacity:g.deepCapacity,percolation:1,demandRate:4,evaporationRate:.5,infiltrationMode:'bounded',hydrology:{...g,capillaryRate:.1,capillaryLength:.5}});runoff+=(z.state.water.runoff-states[id].water.runoff)*g.area;uptake+=z.used*g.area;flux[id].uptake+=z.used;flux[id].evaporation+=z.evaporation;flux[id].infiltration+=z.infiltration;states[id]=z.state;}
  const z=regionalGroundStep(Object.fromEntries(nodes.map(v=>[v.id,states[v.id].water.deep])),geometry,edges,1/n);exchanged+=z.exchanged;for(const v of nodes)states[v.id].water.deep=z.depth[v.id];
  error=Math.max(error,Math.abs(total()-initial-rain));if(n===192&&(i+1)%16===0)frames.push(snapshot((i+1)/16));
 }
 assert.ok(error/(initial+rain)<1e-10);console.log(JSON.stringify({n,rain,uptake,runoff,exchanged,error,relativeError:error/(initial+rain)}));
}

assert.equal(frames.length,13);
for(const f of frames)for(const k of ['ground','soil','uptake','evaporation','infiltration'])assert.ok(f[k].length===457&&f[k].every(v=>Number.isFinite(v)&&v>=0));
await writeFile('regional-time.json',JSON.stringify({schema:1,scenario:'457 tiles / root water / fixed vegetation / uniform annual rain',ids:nodes.map(v=>v.id),layers:[{key:'ground',label:'地下水貯留相当水深',unit:'mm'},{key:'soil',label:'表層土壌水貯留相当水深',unit:'mm'},{key:'uptake',label:'累積植物吸水',unit:'mm'},{key:'evaporation',label:'累積蒸発',unit:'mm'},{key:'infiltration',label:'累積地下水浸透',unit:'mm'}],frames}));
