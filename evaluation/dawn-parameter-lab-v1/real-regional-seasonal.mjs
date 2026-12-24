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
for(const n of [96,192])for(const seasonal of [false,true])for(const simultaneous of [false,true])for(const dynamic of [false,true]){
 const states=Object.fromEntries(nodes.map(v=>[v.id,{water:{surface:.02,deep:.3,runoff:0,vapor:0},plants:{p:{carbon:.01,reserveC:.002,rootC:.004}},litter:0,co2:1}]));
 const total=()=>nodes.reduce((a,v)=>a+Object.values(states[v.id].water).reduce((s,x)=>s+x,0)*v.area,0);
 const carbon=()=>nodes.reduce((a,v)=>{const s=states[v.id],p=s.plants.p;return a+(p.carbon+p.reserveC+p.rootC+s.litter+s.co2)*v.area},0);
 const initial=total(),initialC=carbon();let rain=0,error=0,cError=0,uptake=0,evaporation=0,wet=0;
 if(dynamic&&!(simultaneous&&seasonal))continue;
 const snap=month=>({month,ground:nodes.map(v=>states[v.id].water.deep*1000),soil:nodes.map(v=>states[v.id].water.surface*1000),vegetation:nodes.map(v=>{const p=states[v.id].plants.p;return (p.carbon+p.rootC+p.reserveC)*1000})});
 if(n===192&&dynamic&&seasonal&&simultaneous)frames.push(snap(0));
 for(let i=0;i<n;i++){
  for(const r of rows){const id=r.id,g=geometry[id],dt=1/n,input=r.climate.annualPrecipitationMm*.001*dt*(seasonal?(i>=n/2&&i<3*n/4?4:0):1);rain+=input*g.area;
   const z=rootWaterStep(states[id],{dt,rain:input,traits:{p:{rootTarget:.4}},surfaceCapacity:.1,deepCapacity:g.deepCapacity,percolation:1,demandRate:4,evaporationRate:.5,transmission:.7,simultaneous,infiltrationMode:'bounded',hydrology:{...g,capillaryRate:.1,capillaryLength:.5}});
   const s=z.state,p=s.plants.p;uptake+=z.used*g.area;evaporation+=z.evaporation*g.area;wet+=s.water.surface>1e-9?1:0;
   if(dynamic){const assimilation=Math.min(s.co2,p.carbon*.8*dt*z.moisture.p);s.co2-=assimilation;p.reserveC+=assimilation;const respiration=Math.min(p.reserveC,(p.carbon+p.rootC)*.1*dt);p.reserveC-=respiration;s.co2+=respiration;const growth=Math.min(p.reserveC,p.carbon*.5*dt);p.reserveC-=growth;p.carbon+=growth;const mortality=-Math.expm1(-(.02+.5*(1-z.moisture.p))*dt);for(const k of ['carbon','rootC','reserveC']){const dead=p[k]*mortality;p[k]-=dead;s.litter+=dead;}}
   states[id]=s;
  }
  const z=regionalGroundStep(Object.fromEntries(nodes.map(v=>[v.id,states[v.id].water.deep])),geometry,edges,1/n);for(const v of nodes)states[v.id].water.deep=z.depth[v.id];
  error=Math.max(error,Math.abs(total()-initial-rain));cError=Math.max(cError,Math.abs(carbon()-initialC));
  if(n===192&&dynamic&&seasonal&&simultaneous&&(i+1)%16===0)frames.push(snap((i+1)/16));
 }
 assert.ok(error/(initial+rain)<1e-10&&cError/initialC<1e-10);console.log(JSON.stringify({n,seasonal,simultaneous,dynamic,rain,uptake,evaporation,wetFraction:wet/(n*nodes.length),relativeError:error/(initial+rain),carbonError:cError/initialC,biomass:nodes.reduce((a,v)=>{const p=states[v.id].plants.p;return a+(p.carbon+p.rootC+p.reserveC)*v.area},0)/nodes.reduce((a,v)=>a+v.area,0)*1000}));
}
assert.equal(frames.length,13);for(const f of frames)for(const k of ['ground','soil','vegetation'])assert.ok(f[k].length===457&&f[k].every(v=>Number.isFinite(v)&&v>=0));
await writeFile('regional-seasonal.json',JSON.stringify({schema:1,scenario:'457 tiles / synthetic wet season / experimental carbon-only vegetation',ids:nodes.map(v=>v.id),layers:[{key:'ground',label:'地下水貯留相当水深',unit:'mm'},{key:'soil',label:'表層土壌水',unit:'mm'},{key:'vegetation',label:'植物炭素在庫（試験モデル）',unit:'gC/m²'}],frames}));
