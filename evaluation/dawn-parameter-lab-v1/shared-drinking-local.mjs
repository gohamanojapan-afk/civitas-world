import assert from 'node:assert/strict';
import {allocateResources} from '../../engine/src/models/dawn-lab-resource-allocation.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const source of [0,.05,.5,5])for(const initial of [0,.05,.2])for(const gradient of [0,.1]){
 const stocks={source};const requests=[];
 for(let i=0;i<7;i++)for(let j=0;j<3;j++){
  const id='c'+i+'g'+j;stocks[id]=Math.min(.2,initial+gradient*(i+j)/8);
  requests.push({id,demand:{water:.2-stocks[id]}});
 }
 const a=allocateResources({water:source},requests);
 assert.deepEqual(a,allocateResources({water:source},[...requests].reverse()));
 const b=waterTransferStep(stocks,a.allocations.map(x=>({from:'source',to:x.id,rate:source?x.used.water/source:0})),1);
 const totalDemand=requests.reduce((v,x)=>v+x.demand.water,0);
 const errors=[b.residual,b.state.source-a.remaining.water,source-b.state.source-Math.min(source,totalDemand),a.residual.water];
 for(const x of a.allocations){errors.push(b.state[x.id]-stocks[x.id]-x.used.water);assert.ok(b.state[x.id]<=.2+1e-12);}
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(b.state).every(x=>x>=-1e-12));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
