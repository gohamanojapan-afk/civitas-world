import {saturateAquifer} from './dawn-lab-aquifer-saturation.mjs';
import {lakeAquiferExchange} from './dawn-lab-lake-aquifer.mjs';
import {soilWaterStep} from './dawn-lab-soil-water.mjs';
import {groundwaterStep} from './dawn-lab-groundwater.mjs';
import {basinGeometry,terrainSpillStep} from './dawn-lab-terrain-spill.mjs';
// Soil column retains fixed footprint; groundwater is held exclusively in aquifer.
// Pending surface transfers are explicit stocks. Lake seepage enters aquifer.
export function hydroNetworkStep(nodes,edges,dt,{bidirectional=false,headSeepage=false,unconfined=false}={}){
 const ids=new Map(nodes.map((x,i)=>[x.id,i]));
 if(ids.size!==nodes.length)throw RangeError('duplicate');
 let rain=0,evap=0,outlet=0;
 const total=xs=>xs.reduce((s,x)=>s+(x.soil.surface+x.soil.soil)*x.area*1000+x.volume+x.lake+x.pending,0);
 const next=nodes.map(x=>{
  const scale=x.area*1000,g=basinGeometry(x.bands,x.lake);
  if(g.area>x.area||x.bands.reduce((s,b)=>s+b.area,0)>x.area)throw RangeError('area');
  const f=g.area/x.area;
  const a=soilWaterStep({...x.soil,ground:0},{rain:x.rain*(1-f),pet:600*(1-f),surfaceEvap:200*(1-f),baseflow:0},dt);
  const runoff=Math.max(0,a.state.surface-50);a.state.surface-=runoff;
  let lake=x.lake+x.pending+x.rain*g.area*1000*dt+runoff*scale;
  const e=Math.min(lake,500*g.area*1000*dt);lake-=e;
  const seep=bidirectional?0:lake*(-Math.expm1(-x.seep*dt));lake-=seep;
  rain+=x.rain*scale*dt;evap+=e+(a.et+a.evaporation)*scale;
  return {...x,soil:{surface:a.state.surface,soil:a.state.soil},lake,pending:0,recharge:a.drained*scale+seep};
 });
 const z=groundwaterStep(next,edges,dt);
 const exchange=[],capDischarge=[];
 const state=z.state.map((x,i)=>{
  if(!bidirectional)return {...x,lake:x.lake+z.springs[i]};
  // Return threshold discharge to local pair before exchange; cap only once after exchange.
  const p=lakeAquiferExchange(x.bands,x.lake,x.volume+z.springs[i],x.base,x.area*1e6*x.yield,x.lakeK,dt);
  const cap=(x.surface-x.base)*x.area*1e6*x.yield;
  let excess=Math.max(0,p.ground-cap);
  if(headSeepage){
   // A finite-conductance seepage face, suppressed by lake backwater.
   const storage=x.area*1e6*x.yield;
   const threshold=Math.max(x.surface,basinGeometry(x.bands,p.lake).level);
   const k=x.springK??x.lakeK;
   if(!Number.isFinite(k)||k<0)throw RangeError('spring conductance');
   // Bounded by joint equilibrium, not merely the initial head difference.
   const q=lakeAquiferExchange(x.bands,p.lake,p.ground,x.base,storage,k,dt);
   excess=Math.min(Math.max(0,-q.flux),Math.max(0,p.ground-(threshold-x.base)*storage)*(-Math.expm1(-k*dt/storage)));
  }
  if(unconfined){
   const u=saturateAquifer(x.bands,p.lake+excess,p.ground-excess,x.base,x.surface,x.area*1e6*x.yield);
   exchange.push(p.flux);capDischarge.push(excess+u.overflow);
   return {...x,lake:u.lake,volume:u.ground};
  }
  exchange.push(p.flux);capDischarge.push(excess);
  return {...x,lake:p.lake+excess,volume:p.ground-excess};
 });
 const incoming=state.map(()=>0);
 for(let i=0;i<state.length;i++){
  const x=state[i];if(x.sill===null)continue;
  const q=terrainSpillStep(x.bands,x.lake,x.sill,dt);x.lake=q.volume;
  if(x.downstream===null)outlet+=q.spill;else{const j=ids.get(x.downstream);if(j===undefined||j===i)throw RangeError('downstream');incoming[j]+=q.spill;}
 }
 state.forEach((x,i)=>x.pending=incoming[i]);
 return {state,rain,evap,outlet,springs:bidirectional?null:z.springs,exchange,capDischarge,residual:total(nodes)+rain-evap-outlet-total(state)};
}
