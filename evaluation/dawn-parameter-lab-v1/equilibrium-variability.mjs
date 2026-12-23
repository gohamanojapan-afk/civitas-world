import {equilibriumDiagnostics} from './equilibrium-diagnostics.mjs';
export function variabilityDiagnostics(annual,{window=10,tolerance=.01,variabilityTolerance=.01,driftTolerance=.01,floor=1e-9}={}){
 if(window<2||![variabilityTolerance,driftTolerance].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('variability settings');
 const base=equilibriumDiagnostics(annual,{window,tolerance,floor});
 if(!base.ready)return base;
 const recent=annual.slice(-2*window),maps=recent.map(y=>new Map(y.tiles.map(t=>[t.id,t])));
 const metrics={ground:t=>t.ground,soil:t=>t.soil,live:t=>t.organic.live,detritus:t=>t.organic.detritus,humus:t=>t.organic.humus,microbes:t=>t.organic.microbes,N:t=>t.coupledNutrients.mineral.N,P:t=>t.coupledNutrients.mineral.P};
 for(let i=0;i<recent[0].tiles[0].cover.length;i++)metrics['cover'+i]=t=>t.cover[i];
 const stats=v=>{const mean=v.reduce((a,b)=>a+b,0)/v.length;const sd=Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length);const center=(v.length-1)/2;const slope=v.reduce((a,b,i)=>a+(i-center)*(b-mean),0)/v.reduce((a,b,i)=>a+(i-center)**2,0);return {mean,sd,slope};};
 for(const [k,get] of Object.entries(metrics)){
  let scale=0,sdChange=0,drift=0,amplitude=0,unstable=0;
  for(const id of maps[0].keys()){
   const v=maps.map(m=>get(m.get(id))),a=stats(v.slice(0,window)),b=stats(v.slice(window)),s=Math.max(a.mean,b.mean,a.sd,b.sd,floor);
   const d=Math.abs(a.sd-b.sd),trend=Math.abs(b.slope)*(window-1);
   scale+=s;sdChange+=d;drift+=trend;amplitude+=b.sd;
   if(d/s>variabilityTolerance||trend/s>driftTolerance)unstable++;
  }
  Object.assign(base.metrics[k],{variabilityChange:sdChange/scale,lateWindowDrift:drift/scale,lateWindowVariability:amplitude/scale,unstableTileFraction:unstable/maps[0].size});
 }
 return {...base,meanStable:base.stable,stable:base.stable&&Object.values(base.metrics).every(m=>m.variabilityChange<=variabilityTolerance&&m.lateWindowDrift<=driftTolerance&&m.unstableTileFraction<=.05)};
}
