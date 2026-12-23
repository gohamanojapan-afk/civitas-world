import {soilWaterStep} from './dawn-lab-soil-water.mjs';
// Fixed total soil footprint; inundation suppresses exposed-land ET and redirects rain.
// Closed basin has no river outlet; excess above reference volume expands to max area,
// then deepens. No artificial clipping of water.
export function partitionedBasinStep(s,p,dt){
 const {area,basinArea,referenceVolume,closed=true,rain=0,upstream=0,lakeEvap=500,seepRate=.5,outletRate=2,land={}}=p;
 if(![area,basinArea,referenceVolume,rain,upstream,lakeEvap,seepRate,outletRate,dt,s.lake,s.pending].every(v=>Number.isFinite(v)&&v>=0)||!area||!referenceVolume||!dt||basinArea>area)throw RangeError('basin inputs');
 const scale=area*1000,wetArea=basinArea*Math.min(1,Math.sqrt(s.lake/referenceVolume)),f=wetArea/area;
 const a=soilWaterStep({...s.land,surface:s.land.surface+s.pending/scale},{...land,rain:rain*(1-f),pet:(land.pet??600)*(1-f),surfaceEvap:(land.surfaceEvap??200)*(1-f)},dt);
 const runoff=Math.max(0,a.state.surface-(land.surfaceCapacity??50));a.state.surface-=runoff;
 let lake=s.lake+upstream+rain*wetArea*1000*dt+(runoff+a.out)*scale;
 const evaporation=Math.min(lake,lakeEvap*wetArea*1000*dt);lake-=evaporation;
 const pending=lake*(-Math.expm1(-seepRate*dt));lake-=pending;
 const outlet=closed?0:Math.max(0,lake-referenceVolume)*(-Math.expm1(-outletRate*dt));lake-=outlet;
 const state={land:a.state,lake,pending};
 const total=x=>scale*(x.land.surface+x.land.soil+x.land.ground)+x.lake+x.pending;
 const input=rain*scale*dt+upstream,evap=evaporation+(a.evaporation+a.et)*scale;
 return {state,input,evaporation:evap,outlet,wetArea,landArea:area-wetArea,residual:total(s)+input-evap-outlet-total(state)};
}
