import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {dynamicSymbioticExchange} from './dawn-lab-symbiotic-dynamic.mjs';
import {plantUptakeDemand} from './dawn-lab-plant-uptake.mjs';
import {growthBudgetStep} from './dawn-lab-microbial-growth-budget.mjs';
import {plantSurvivalStep} from './dawn-lab-plant-survival.mjs';
export function strategyCompetitionStep(s,{dt,maintenance,rate=.2,moisture=1,targets={},storageBuildCost=0,storageMaintenance=0,scaleBids=false,tradeWidth=0,nutrientAccess=1,microbialGrowthRate=1,costs={ammonium:2,nitrate:4,phosphate:5}}){
 if(!Number.isFinite(nutrientAccess)||nutrientAccess<0||nutrientAccess>1)throw RangeError('nutrient access');
 const ids=Object.keys(s.plants).sort(),plants={...s.plants},r=s.resources,cost=8;
 const total=ids.reduce((v,id)=>v+plants[id].carbon,0);
 const bids=ids.map(id=>{const p=plants[id],f=scaleBids?Math.max(1e-15,p.carbon/.1):1;return {id,z:dynamicSymbioticExchange({...s,plant:p},{dt,rate:scaleBids?(total?rate*p.carbon/total:0):rate,cost,tradeWidth,nitrogenHalf:.001*f,reserveHalf:.01*f})};});
 const cap=rate*s.guilds.fixer.active*dt*r.oxygen/(.001+r.oxygen)*.01/(.01+r.oxygen);
 const a=allocateResources({capacity:cap,n2:r.n2,oxygen:r.oxygen},bids.map(({id,z})=>({id,demand:{capacity:z.nitrogen,n2:z.nitrogen,oxygen:z.nitrogen*cost*32/12}})));
 let fixed=0,paid=0;
 for(const {id,z} of bids){const n=a.allocations.find(x=>x.id===id).used.n2,c=n*z.price;plants[id]={...plants[id],reserveC:Math.max(0,plants[id].reserveC-c),nitrogen:plants[id].nitrogen+n};fixed+=n;paid+=c;}
 const resources={...r,n2:a.remaining.n2,oxygen:a.remaining.oxygen,co2:r.co2+fixed*cost,labileC:r.labileC+Math.max(0,paid-fixed*cost)};
 // Aggregate plant demands compete with microbial growth, then split realized uptake proportionally.
 const keys=['ammonium','nitrate','phosphate'],demands=ids.map(id=>{const p=plants[id],d=plantUptakeDemand({...s,resources,plant:p},{dt,moisture:moisture*nutrientAccess});const bill=keys.reduce((v,k)=>v+d[k]*costs[k],0),scale=bill?Math.min(1,Math.max(0,p.reserveC-(p.carbon+(p.supportC??0)+(p.rootC??0))*(.1+storageMaintenance*(targets[id]??0))*dt)/bill):1;return Object.fromEntries(keys.map(k=>[k,d[k]*scale]));});
 const demand=Object.fromEntries(keys.map(k=>[k,demands.reduce((v,d)=>v+d[k],0)]));
 const dummy={carbon:0,reserveC:0,nitrogen:0,phosphorus:0};
 const g=growthBudgetStep({...s,resources,plant:dummy},{dt,maintenance,maxGrowthRate:microbialGrowthRate,plantUptake:demand});
 let next={...g.state};delete next.plant;let spent=0;
 for(let i=0;i<ids.length;i++){const id=ids[i],p=plants[id],u=Object.fromEntries(keys.map(k=>[k,demand[k]?g.uptake[k]*demands[i][k]/demand[k]:0])),bill=keys.reduce((v,k)=>v+u[k]*costs[k],0);spent+=bill;
 const z=plantSurvivalStep({...next,plant:{...p,reserveC:Math.max(0,p.reserveC-bill),nitrogen:p.nitrogen+u.ammonium+u.nitrate,phosphorus:p.phosphorus+u.phosphate}},{dt,reserveCapacity:.6,reserveTarget:targets[id]??0,storageBuildCost,storageMaintenance});next=z.state;plants[id]=z.state.plant;delete next.plant;}
 next.resources.co2+=spent;
 return {state:{...next,plants},fixed,spent};
}

