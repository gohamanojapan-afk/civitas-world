import {runExperiment} from './dawn-parameter-lab.mjs';
// Relative vegetation v=V/K and soil condition S. K is climate potential, not soil health.
// Exact frozen-coefficient subflows preserve [0,1]; first-order splitting.
export const environments=Object.freeze({desert:10,steppe:40,savanna:100,river:180});
export function vegetationStep(state,p,dt,f={}){
 const {v,soil}=state;
 if(![v,soil].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||!Number.isFinite(dt)||dt<=0)throw RangeError('state or time');
 const moisture=f.moisture??1,pressure=f.pressure??0;
 if(!Number.isFinite(moisture)||moisture<0||moisture>1||!Number.isFinite(pressure)||pressure<0)throw RangeError('forcing');
 // Regrowth toward soil-dependent potential; seed term permits recolonization.
 const rate=moisture*(p.growth*v+p.seed);
 const grown=soil+(v-soil)*Math.exp(-rate*dt);
 const nextV=grown*Math.exp(-pressure*dt);
 const recovery=p.naturalRecovery+p.soilRecovery*nextV;
 const damage=p.soilDamage*(1-nextV)**2;
 const total=recovery+damage;
 const nextSoil=total?recovery/total+(soil-recovery/total)*Math.exp(-total*dt):soil;
 return {v:nextV,soil:nextSoil};
}
export function vegetationRun({environment='desert',initial={v:1,soil:1},years=300,stepsPerYear=48,forcing,overrides={}}={}){
 if(!Object.hasOwn(environments,environment))throw RangeError('environment');
 const result=runExperiment({id:'vegetation-soil-v1/'+environment,initial,years,stepsPerYear,forcing,step:vegetationStep,overrides:{capacity:environments[environment],...overrides}});
 return {...result,history:result.history.map(row=>({...row,biomass:row.state.v*result.parameters.capacity}))};
}
