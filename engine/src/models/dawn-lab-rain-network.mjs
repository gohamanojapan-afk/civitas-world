import {coupledNutrientStep} from './dawn-lab-coupled-nutrients.mjs';
import {microbialCycleStep} from './dawn-lab-microbial-cycle.mjs';
import {nutrientCycleStep} from './dawn-lab-nutrient-cycle.mjs';
import {humusWaterCapacity,resizeSoilWater} from './dawn-lab-humus-water.mjs';
import {organicCycleStep} from './dawn-lab-organic-cycle.mjs';
import {plantCompetitionStep} from './dawn-lab-plant-competition.mjs';
import {waterVegetationStep} from './dawn-lab-water-vegetation.mjs';
import {rootGroundwaterUptake} from './dawn-lab-root-groundwater.mjs';
import {capillaryTransfer} from './dawn-lab-capillary.mjs';
import {soilWaterStep,refinedSoilWaterStep} from './dawn-lab-soil-water.mjs';
import {distributedNetworkStep} from './dawn-lab-distributed-network.mjs';
// Fixed land and basin footprints; dry basin rain goes to basin storage, not soil.
export function rainNetworkStep(nodes,edges,dt,{trace=false}={}){
 const soilDrain=[],capillaryRise=[];
 let infiltration=0,rain=0,landEvap=0,et=0,soilEvaporation=0,transpiration=0,rootGroundwater=0,drain=0,runoff=0,capillary=0;
 const sum=xs=>xs.reduce((s,x)=>s+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil+(x.plantGuilds??[]).reduce((a,p)=>a+(p.bodyWater??0),0))*x.landArea*1000,0);
 const next=nodes.map((original,i)=>{
 if(trace&&(original.soilMaxStep!==undefined||original.capillaryMaxStep!==undefined||original.plantGuilds))throw RangeError("trace currently requires standard soil bucket");
 let x=original;
 const baseSoilParams=x.soilParams;
 if(x.humusWater){if(!x.organic)throw Error('humus water requires organic state');const capacity=humusWaterCapacity(baseSoilParams.capacity??100,x.organic.humus,x.humusWater);x={...x,soilParams:{...baseSoilParams,capacity},soil:resizeSoilWater(x.soil,capacity)};}
 if(x.capillary&&x.capillaryMaxStep===undefined){const u=capillaryTransfer(x,dt);capillary+=u.q;if(trace&&u.q>0)capillaryRise.push({from:i,to:i,source:"ground",target:"soil",q:u.q,donorWater:x.ground});x={...x,ground:u.ground,soil:u.soil};}
 const basin=x.lb.reduce((s,b)=>s+b.area,0),area=x.bands.reduce((s,b)=>s+b.area,0);
 if(!Number.isFinite(x.landArea)||x.landArea<=0||Math.abs(x.landArea+basin-area)>1e-9||!Number.isFinite(x.rain)||x.rain<0)throw RangeError('area or rain');
 const scale=x.landArea*1000;
 const params={...x.soilParams,rain:x.rain,baseflow:0};
 // Competition replaces the vegetated share of ET; bare soil retains its share.
 const competing=Array.isArray(x.plantGuilds);
 if(competing){if(x.vegetationDynamics)throw Error('exclusive vegetation modes');params.vegetationCover=x.plantGuilds.reduce((a,p)=>a+p.cover,0);params.rootAccess=0;params.rootDepth=0;}
 let moistureIntegral=0;
 let z;if(x.capillary&&x.capillaryMaxStep!==undefined){
 const max=x.capillaryMaxStep;if(!Number.isFinite(max)||max<=0)throw RangeError('capillary step');const n=Math.ceil(dt/Math.min(max,x.soilMaxStep??max));if(n>1000000)throw RangeError('capillary substeps');const h=dt/n;let state={...x.soil},ground=x.ground;z={infiltrated:0,evaporation:0,et:0,soilEvaporation:0,transpiration:0,drained:0,runoff:0};
 for(let i=0;i<n;i++){const u=capillaryTransfer({...x,ground,soil:state},h);ground=u.ground;capillary+=u.q;const v=soilWaterStep({...u.soil,ground:0},params,h);moistureIntegral+=(u.soil.soil+v.state.soil)/2*h;state={surface:v.state.surface,soil:v.state.soil};if(params.rootDepth){const root=rootGroundwaterUptake({...x,ground},v.transpiration,h);ground=root.ground;rootGroundwater+=root.q;v.transpiration+=root.q/scale;v.et+=root.q/scale;}const overflow=Math.max(0,state.surface-50);state.surface-=overflow;z.runoff+=overflow;for(const k of ['infiltrated','evaporation','et','soilEvaporation','transpiration','drained'])z[k]+=v[k];}z.state=state;x={...x,ground};
 }else z=x.soilMaxStep===undefined?soilWaterStep({...x.soil,ground:0},params,dt):refinedSoilWaterStep({...x.soil,ground:0},{...params,maxStep:x.soilMaxStep,surfaceCapacity:50},dt);
 if(params.rootDepth&&!(x.capillary&&x.capillaryMaxStep!==undefined)){const root=rootGroundwaterUptake(x,z.transpiration,dt);x={...x,ground:root.ground};rootGroundwater+=root.q;z.transpiration+=root.q/scale;z.et+=root.q/scale;}
 const prePlantMoisture=z.state.soil;
 let guilds=x.plantGuilds,organic=x.organic,organicObservation,nutrients=x.nutrients,nutrientObservation,coupledObservation;
 if(competing){
 const pet=params.pet??600;
 const plants=guilds.map(p=>({...p,access:p.rootDepth?rootGroundwaterUptake({...x,soilParams:{...params,rootDepth:p.rootDepth,rootAccess:1,vegetationCover:1}},0,dt).weight:0}));
 const ratios={N:.025,P:.002};
 if(nutrients&&!organic)throw Error('nutrients require carbon state');
 const coupled=x.coupledNutrients;
 if(coupled&&(!organic||nutrients))throw Error('exclusive coupled mode');
 const capacity=params.capacity??100;
 const mode=x.organicParams?.moistureMode??'end';
 const exposure=Math.min(1,Math.max(0,(x.capillary&&x.capillaryMaxStep!==undefined?moistureIntegral/dt:(x.soil.soil+prePlantMoisture)/2)/capacity));
 const growthLimit=coupled? (gains,losses)=>{const plantDemand=gains.reduce((a,g,i)=>a+g*plants[i].carbonDensity,0);const plantDeath=Math.min(coupled.plant,losses.reduce((a,g,i)=>a+g*plants[i].carbonDensity,0));const moisture=exposure;const m=microbialCycleStep({detritus:coupled.detritus.C,microbes:coupled.microbes},{litter:plantDeath,moisture,dt});coupledObservation=coupledNutrientStep(coupled,{plantDemand,plantDeath,microbialDeath:m.death,consumption:m.consumed,humification:.2,humusDecayFraction:-Math.expm1(-.02*moisture*dt)});return plantDemand?Math.min(1,coupledObservation.assimilation/plantDemand):1;}:nutrients?gains=>{const demand=gains.reduce((a,g,i)=>a+g*plants[i].carbonDensity,0);return demand?Math.min(1,nutrients.N.mineral/(demand*ratios.N),nutrients.P.mineral/(demand*ratios.P)):1;}:undefined;
 const result=plantCompetitionStep(plants,{growthLimit,soilWater:z.state.soil,groundWater:x.ground/scale,pet,dt,seedMoisture:z.state.soil/(params.capacity??100)});
 z.state.soil=Math.min(result.soilWater,params.capacity??100);
 z.state.surface+=result.soilWater-z.state.soil;
 const qGround=x.ground-result.groundWater*scale;
 x={...x,ground:result.groundWater*scale};
 rootGroundwater+=qGround;z.transpiration+=result.transpiration;z.et+=result.transpiration;
 guilds=result.plants;
 if(organic){
 const density=p=>{if(!Number.isFinite(p.carbonDensity)||p.carbonDensity<0)throw RangeError('carbon density');return p.carbonDensity;};
 const live=plants.reduce((a,p)=>a+p.cover*density(p),0);
 if(Math.abs(live-organic.live)>1e-9)throw Error('live carbon mismatch');
 const litter=guilds.reduce((a,p)=>a+p.loss*density(p),0);
 const assimilation=guilds.reduce((a,p,i)=>a+Math.max(0,p.cover-plants[i].cover+p.loss)*density(p),0);
 const moisture=mode==='exposure'?Math.min(1,Math.max(0,(x.capillary&&x.capillaryMaxStep!==undefined?moistureIntegral/dt:(x.soil.soil+prePlantMoisture)/2)/capacity)):z.state.soil/capacity;
 organicObservation=coupledObservation?{...coupledObservation,state:{live:coupledObservation.state.plant,detritus:coupledObservation.state.detritus.C,humus:coupledObservation.state.humus.C,microbes:coupledObservation.state.microbes}}:organicCycleStep(organic,{...x.organicParams,assimilation,litter,moisture,dt});
 if(nutrients){
 // Only respired carbon releases nutrients; stabilized organic matter retains them.
 const mineralizedFraction=organic.detritus+organic.humus+litter>0?organicObservation.respiration/(organic.detritus+organic.humus+litter):0;
 nutrientObservation=nutrientCycleStep(nutrients,{growthDemand:assimilation,litterFraction:live?Math.min(1,litter/live):0,decayFraction:Math.min(1,mineralizedFraction),ratios});
 if(Math.abs(nutrientObservation.growth-assimilation)>1e-10)throw Error('nutrient growth mismatch');
 nutrients=nutrientObservation.state;
 }
 organic=organicObservation.state;
 }
 }
 if(trace&&z.drained>0)soilDrain.push({from:i,to:i,source:"soil",target:"ground",q:z.drained*scale,donorWater:(z.state.soil+z.drained)*scale});
 const overflow=Math.max(0,z.state.surface-50);z.state.surface-=overflow;const q=(z.runoff??0)+overflow;
 infiltration+=z.infiltrated*scale;rain+=x.rain*area*1000*dt;landEvap+=z.evaporation*scale;et+=z.et*scale;soilEvaporation+=z.soilEvaporation*scale;transpiration+=z.transpiration*scale;drain+=z.drained*scale;runoff+=q*scale;
 const vegetation=x.vegetationDynamics?waterVegetationStep(params.vegetationCover??0,z.transpiration,params.pet??600,dt,{...x.vegetationDynamics,seedMoisture:z.state.soil/(params.capacity??100)}):null;
 return {...x,...(x.humusWater?{soilParams:baseSoilParams,effectiveCapacity:params.capacity}:{}),...(organicObservation?{organic,organicObservation}:{}),...(coupledObservation?{coupledNutrients:coupledObservation.state}:{}),...(nutrientObservation?{nutrients,nutrientObservation}:{}),...(competing?{plantGuilds:guilds}:{}),...(vegetation?{soilParams:{...x.soilParams,vegetationCover:vegetation.cover},vegetationObservation:vegetation}:{}),soil:{surface:z.state.surface,soil:z.state.soil},recharge:z.drained*scale/dt,lake:x.lake+q*scale+x.rain*basin*1000*dt};
 });
 const z=distributedNetworkStep(next,edges,dt,{bounded:true,trace});
 return {...z,...(trace?{soilDrain,capillaryRise}:{}),infiltration,rain,landEvap,et,soilEvaporation,transpiration,rootGroundwater,drain,runoff,capillary,residual:sum(nodes)+rain-landEvap-et-z.evap-z.outlet-sum(z.state)};
}

