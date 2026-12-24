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
import {strategyCompetitionStep} from '../../engine/src/models/dawn-lab-plant-strategy-competition.mjs';
import {necromassStep} from '../../engine/src/models/dawn-lab-microbial-necromass.mjs';
import {autonomousSurvivalStep} from '../../engine/src/models/dawn-lab-microbial-autonomous-survival.mjs';
const area=nodes.reduce((a,v)=>a+v.area,0);
const names=['decomposer','ammonia','nitrite','denitrifier','fixer','solubilizer'],frames=[];
const total=s=>{const p=s.plants.p,r=s.resources,b=Object.values(s.guilds).reduce((a,g)=>a+g.active+g.dormant,0);return [p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0)+r.co2+r.labileC+b+s.deadC,p.nitrogen+r.n2+r.ammonium+r.nitrite+r.nitrate+b*.1+s.deadN,p.phosphorus+r.phosphate+b*.01+s.deadP]};
for(const n of [192,384]){
 const states=Object.fromEntries(nodes.map(v=>[v.id,{water:{surface:.02,deep:.3,runoff:0,vapor:0},plants:{p:{carbon:.01,reserveC:.002,rootC:.004,nitrogen:.0005,phosphorus:.00005}},guilds:Object.fromEntries(names.map(k=>[k,{active:.001,dormant:0}])),deadC:.03,deadN:.003,deadP:.0003,resources:{n2:1,oxygen:.003,labileC:.01,ammonium:.001,nitrite:0,nitrate:.001,phosphate:.003,co2:1}}]));
 const initial=Object.fromEntries(nodes.map(v=>[v.id,total(states[v.id])])),water=()=>nodes.reduce((a,v)=>a+Object.values(states[v.id].water).reduce((s,x)=>s+x,0)*v.area,0),w0=water();let rain=0,error=0,cError=0;const errors=[0,0,0];
 const snap=month=>({month,ground:nodes.map(v=>states[v.id].water.deep*1000),soil:nodes.map(v=>states[v.id].water.surface*1000),vegetation:nodes.map(v=>{const p=states[v.id].plants.p;return (p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0))*1000}),microbes:nodes.map(v=>Object.values(states[v.id].guilds).reduce((a,g)=>a+g.active+g.dormant,0)*1000),litter:nodes.map(v=>states[v.id].deadC*1000)});
 if(n===384)frames.push(snap(0));
 for(let i=0;i<10*n;i++){
  const dt=1/n;
  for(const r of rows){const id=r.id,g=geometry[id],input=r.climate.annualPrecipitationMm*.001*dt*(i%n>=n/2&&i%n<3*n/4?4:0);rain+=input*g.area;
   const z=rootWaterStep(states[id],{dt,rain:input,traits:{p:{rootTarget:.4}},surfaceCapacity:.1,deepCapacity:g.deepCapacity,percolation:1,demandRate:4,evaporationRate:.5,transmission:.7,simultaneous:true,infiltrationMode:'bounded',hydrology:{...g,capillaryRate:.1,capillaryLength:.5}});
   let s=z.state,p=s.plants.p;const assimilation=Math.min(s.resources.co2,p.carbon*.8*dt*z.moisture.p);s.resources={...s.resources,co2:s.resources.co2-assimilation,oxygen:.003};p.reserveC+=assimilation;
   const moisture=Math.min(1,z.preUptakeSurface/.05),h=necromassStep(s,{dt,moisture}),m=autonomousSurvivalStep(h.state,{dt});s=strategyCompetitionStep(m.state,{dt,maintenance:m.maintenance,moisture,scaleBids:true}).state;
   total(s).forEach((v,k)=>{errors[k]=Math.max(errors[k],Math.abs(v-initial[id][k]));});cError=Math.max(...errors);states[id]=s;
  }
  const z=regionalGroundStep(Object.fromEntries(nodes.map(v=>[v.id,states[v.id].water.deep])),geometry,edges,dt);for(const v of nodes)states[v.id].water.deep=z.depth[v.id];
  error=Math.max(error,Math.abs(water()-w0-rain));if((i+1)%n===0){const a=snap((i+1)/n*12);console.log(JSON.stringify({n,year:(i+1)/n,means:Object.fromEntries(['vegetation','microbes','litter','ground','soil'].map(k=>[k,nodes.reduce((s,v,j)=>s+a[k][j]*v.area,0)/area])),errors,waterError:error/(w0+rain)}));}if(n===384&&(i+1)%(n/12)===0)frames.push(snap((i+1)/(n/12)));
 }
 assert.ok(cError<1e-10&&error/(w0+rain)<1e-10);const end=snap(120);console.log(JSON.stringify({n,cError,waterError:error/(w0+rain),biomass:nodes.reduce((a,v,i)=>a+end.vegetation[i]*v.area,0)/nodes.reduce((a,v)=>a+v.area,0)}));
}
assert.equal(frames.length,121);for(const f of frames)for(const k of ['ground','soil','vegetation','microbes','litter'])assert.ok(f[k].length===457&&f[k].every(v=>Number.isFinite(v)&&v>=0));
await writeFile('regional-cnp.json',JSON.stringify({schema:1,scenario:'10-year experimental CNP / prescribed oxygen / synthetic wet season',ids:nodes.map(v=>v.id),layers:[{key:'ground',label:'地下水',unit:'mm'},{key:'soil',label:'表層土壌水',unit:'mm'},{key:'vegetation',label:'植物炭素',unit:'gC/m²'},{key:'microbes',label:'微生物炭素',unit:'gC/m²'},{key:'litter',label:'枯死有機物炭素',unit:'gC/m²'}],frames}));
