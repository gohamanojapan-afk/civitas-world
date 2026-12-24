import {rainNetworkStep} from './dawn-lab-rain-network.mjs';
import {waterTransferStep} from './dawn-lab-water-compartments.mjs';
export const landWater=nodes=>nodes.reduce((s,x)=>s+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil+(x.plantGuilds??[]).reduce((a,p)=>a+(p.bodyWater??0),0))*x.landArea*1000,0);
// Rates per year, stocks m3. Prescribed precipitation weights, no spatial atmospheric transport.
export function oceanNetworkStep(state,edges,dt,{evapRate=.1,rainRate=2,weights=state.nodes.map(()=>1),trace=false}={}){
 const {nodes,ocean,air}=state;
 if(weights.length!==nodes.length||!weights.every(x=>Number.isFinite(x)&&x>=0)||!weights.some(x=>x>0)||!Number.isFinite(rainRate)||rainRate<0)throw RangeError('rain weights/rate');
 const total=landWater(nodes)+ocean+air;
 const e=waterTransferStep({ocean,air},[{from:'ocean',to:'air',rate:evapRate}],dt);
 const precipitation=e.state.air*(-Math.expm1(-rainRate*dt)),w=weights.reduce((a,b)=>a+b,0);
 const z=rainNetworkStep(nodes.map((x,i)=>({...x,rain:precipitation*weights[i]/w/(x.landArea+x.lb.reduce((a,b)=>a+b.area,0))/1000/dt})),edges,dt,{trace});
 const next={nodes:z.state,ocean:e.state.ocean+z.outlet,air:e.state.air-precipitation+z.landEvap+z.et+z.evap};
 return {...z,state:next,oceanEvap:e.flows[0].q,precipitation,residual:total-landWater(next.nodes)-next.ocean-next.air};
}

