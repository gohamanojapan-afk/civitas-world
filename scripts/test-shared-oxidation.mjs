import {sharedOxidationStep} from '../engine/src/models/dawn-lab-shared-oxidation.mjs';
const C=.012011,H=.001008,O=.0159994,N=.014007,W=2*H+O;
const totals=s=>{const f=s.fuelC/C,l=s.lipidC/(51*C),g=s.organicN/N,n=s.nh3N/N,w=s.water/W;return [s.fuelC+s.lipidC+5*g*C+s.co2C,(2*f+98*l+9*g+3*n+2*w)*H,(f+6*l+4*g+2*s.co2C/C+w)*O+s.oxygen,s.organicN+s.nh3N]};
let count=0,max=0;
for(const oxygen of [0,.01,1,100])for(const fuelDemand of [0,.1,2])for(const lipidDemand of [0,.1,2])for(const glutamateDemandMol of [0,.1,2])for(const weights of [{},{fuel:2,lipid:1,glutamate:3}]){
 const s={fuelC:1,lipidC:1,organicN:.014007,oxygen,co2C:.2,water:1,nh3N:.01},x=sharedOxidationStep(s,{fuelDemand,lipidDemand,glutamateDemandMol,weights,workDemand:100}),a=totals(s),b=totals(x.state);
 for(const v of Object.values(x.state))if(!Number.isFinite(v)||v<0)throw Error('stock');
 for(let i=0;i<4;i++)max=Math.max(max,Math.abs(a[i]-b[i]));
 const used=x.allocation.allocations.reduce((v,row)=>v+row.used.oxygen,0);
 if(max>1e-10||Math.abs(s.oxygen-x.state.oxygen-used)>1e-10||Math.abs(x.energy.released-x.carbohydrate.carbon*39000)>1e-8||Math.abs(x.energy.released-x.energy.used-x.energy.dissipated)>1e-8)throw Error('balance');
 if(oxygen===100&&(Math.abs(x.carbohydrate.carbon-Math.min(1,fuelDemand))>1e-10||Math.abs(x.lipid.carbon-Math.min(1,lipidDemand))>1e-10||Math.abs(x.glutamate.extentMol-Math.min(1,glutamateDemandMol))>1e-10))throw Error('ample');
 count++;
}
console.log(JSON.stringify({count,max}));

import {allocateResources} from '../engine/src/models/dawn-lab-resource-allocation.mjs';
const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
let orderMax=0,orderCount=0;
for(const oxygen of [0,.01,1,5,100])for(const demands of [[1,1,1],[.01,2,3],[0,1,2]])for(const weights of [[1,1,1],[2,1,3]]){
 const stock={oxygen,fuelC:1,lipidC:1,organicN:1};
 const req=['fuelC','lipidC','organicN'].map((id,i)=>({id,weight:weights[i],demand:{[id]:demands[i]/10,oxygen:demands[i]}}));
 const base=Object.fromEntries(allocateResources(stock,req).allocations.map(x=>[x.id,x.used.oxygen]));
 for(const p of permutations){const a=allocateResources(stock,p.map(i=>req[i]));for(const row of a.allocations)orderMax=Math.max(orderMax,Math.abs(row.used.oxygen-base[row.id]));if(orderMax>1e-10)throw Error('order');orderCount++;}
 if(demands.every(x=>x===1)&&weights.every(x=>x===1))for(const v of Object.values(base))if(Math.abs(v-Math.min(1,oxygen/3))>1e-10)throw Error('equal reference');
}
console.log(JSON.stringify({orderCount,orderMax}));
