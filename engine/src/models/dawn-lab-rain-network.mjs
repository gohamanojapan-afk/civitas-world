import {waterVegetationStep} from './dawn-lab-water-vegetation.mjs';
import {rootGroundwaterUptake} from './dawn-lab-root-groundwater.mjs';
import {capillaryTransfer} from './dawn-lab-capillary.mjs';
import {soilWaterStep,refinedSoilWaterStep} from './dawn-lab-soil-water.mjs';
import {distributedNetworkStep} from './dawn-lab-distributed-network.mjs';
// Fixed land and basin footprints; dry basin rain goes to basin storage, not soil.
export function rainNetworkStep(nodes,edges,dt){
 let rain=0,landEvap=0,et=0,soilEvaporation=0,transpiration=0,rootGroundwater=0,drain=0,runoff=0,capillary=0;
 const sum=xs=>xs.reduce((s,x)=>s+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 const next=nodes.map(original=>{
 let x=original;if(x.capillary&&x.capillaryMaxStep===undefined){const u=capillaryTransfer(x,dt);capillary+=u.q;x={...x,ground:u.ground,soil:u.soil};}
 const basin=x.lb.reduce((s,b)=>s+b.area,0),area=x.bands.reduce((s,b)=>s+b.area,0);
 if(!Number.isFinite(x.landArea)||x.landArea<=0||Math.abs(x.landArea+basin-area)>1e-9||!Number.isFinite(x.rain)||x.rain<0)throw RangeError('area or rain');
 const scale=x.landArea*1000;
 const params={...x.soilParams,rain:x.rain,baseflow:0};
 let z;if(x.capillary&&x.capillaryMaxStep!==undefined){
 const max=x.capillaryMaxStep;if(!Number.isFinite(max)||max<=0)throw RangeError('capillary step');const n=Math.ceil(dt/Math.min(max,x.soilMaxStep??max));if(n>1000000)throw RangeError('capillary substeps');const h=dt/n;let state={...x.soil},ground=x.ground;z={evaporation:0,et:0,soilEvaporation:0,transpiration:0,drained:0,runoff:0};
 for(let i=0;i<n;i++){const u=capillaryTransfer({...x,ground,soil:state},h);ground=u.ground;capillary+=u.q;const v=soilWaterStep({...u.soil,ground:0},params,h);state={surface:v.state.surface,soil:v.state.soil};if(params.rootDepth){const root=rootGroundwaterUptake({...x,ground},v.transpiration,h);ground=root.ground;rootGroundwater+=root.q;v.transpiration+=root.q/scale;v.et+=root.q/scale;}const overflow=Math.max(0,state.surface-50);state.surface-=overflow;z.runoff+=overflow;for(const k of ['evaporation','et','soilEvaporation','transpiration','drained'])z[k]+=v[k];}z.state=state;x={...x,ground};
 }else z=x.soilMaxStep===undefined?soilWaterStep({...x.soil,ground:0},params,dt):refinedSoilWaterStep({...x.soil,ground:0},{...params,maxStep:x.soilMaxStep,surfaceCapacity:50},dt);
 if(params.rootDepth&&!(x.capillary&&x.capillaryMaxStep!==undefined)){const root=rootGroundwaterUptake(x,z.transpiration,dt);x={...x,ground:root.ground};rootGroundwater+=root.q;z.transpiration+=root.q/scale;z.et+=root.q/scale;}
 const overflow=Math.max(0,z.state.surface-50);z.state.surface-=overflow;const q=(z.runoff??0)+overflow;
 rain+=x.rain*area*1000*dt;landEvap+=z.evaporation*scale;et+=z.et*scale;soilEvaporation+=z.soilEvaporation*scale;transpiration+=z.transpiration*scale;drain+=z.drained*scale;runoff+=q*scale;
 const vegetation=x.vegetationDynamics?waterVegetationStep(params.vegetationCover??0,z.transpiration,params.pet??600,dt,{...x.vegetationDynamics,seedMoisture:z.state.soil/(params.capacity??100)}):null;
 return {...x,...(vegetation?{soilParams:{...x.soilParams,vegetationCover:vegetation.cover},vegetationObservation:vegetation}:{}),soil:{surface:z.state.surface,soil:z.state.soil},recharge:z.drained*scale/dt,lake:x.lake+q*scale+x.rain*basin*1000*dt};
 });
 const z=distributedNetworkStep(next,edges,dt,{bounded:true});
 return {...z,rain,landEvap,et,soilEvaporation,transpiration,rootGroundwater,drain,runoff,capillary,residual:sum(nodes)+rain-landEvap-et-z.evap-z.outlet-sum(z.state)};
}
