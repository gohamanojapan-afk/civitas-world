import assert from 'node:assert/strict';
import {stepSettlementYear as step} from '../engine/src/models/independent-settlement-v2.mjs';
const start=performance.now();
const base={N:20,K:20,S:1,R:[4.5,4.5,4.5],V:[20,20,20]};
const cases=[
 {name:'balanced',state:base},
 {name:'prosperity',state:{...base,V:[20,30,30]}},
 {name:'half food',state:{...base,V:[10,20,20]}},
 {name:'near total famine',state:{...base,V:[.02,20,20]}},
 {name:'extinction',state:{...base,V:[0,20,20]}},
 {name:'abandoned inventory',state:{...base,N:0,S:0,V:[4,5,6]}}
];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let maxGoodsResidual=0,maxPopulationResidual=0;
const results=cases.map(({name,state})=>{
 const before=JSON.stringify(state),y=step(state);
 near(y.next.N,state.N-y.starvationDeaths-y.naturalDeaths+y.births);
 for(let i=0;i<3;i++){near(y.next.V[i],state.V[i]-y.consumed[i]+y.production[i]);assert.ok(y.consumed[i]<=state.V[i]);}
 maxGoodsResidual=Math.max(maxGoodsResidual,...y.goodsResidual.map(Math.abs));maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(y.populationResidual));
 assert.ok([y.next.N,y.next.K,y.next.S,...y.next.V,y.starvationDeaths,y.naturalDeaths,y.births].every(v=>Number.isFinite(v)&&v>=0));
 assert.ok(y.starvationDeaths+y.naturalDeaths<=state.N+1e-10);
 assert.equal(JSON.stringify(state),before);assert.deepEqual(step(state),y);
 return {name,state,result:y};
});
const a=results[0].result;near(a.next.N,20);near(a.next.S,1);[20.4,34.8,34.8].forEach((v,i)=>near(a.next.V[i],v));
const b=results[1].result;near(b.next.K,30);near(b.next.S,2.25);near(b.births,.4*Math.tanh(1.25));near(b.forecast[0],b.next.N);
const c=results[2].result;near(c.starvationDeaths,5);near(c.naturalDeaths,-.4*Math.tanh(-.5));near(c.next.N,15+.4*Math.tanh(-.5));
const d=results[3].result;assert.equal(d.next.N,0);near(d.starvationDeaths+d.naturalDeaths,20);
const e=results[4].result;assert.equal(e.extinct,true);assert.equal(e.next.N,0);near(e.starvationDeaths,20);near(e.naturalDeaths,0);assert.deepEqual(step(e.next).next,e.next);
assert.deepEqual(results[5].result.next,cases[5].state);
const second=step(a.next);near(second.consumed[0],20);near(second.next.S,34.8**2/400);near(second.allocation.p[0],4.5);const third=step(second.next);near(third.allocation.p[0],4.5*second.next.S);
assert.throws(()=>step({...base,V:[-1,2,3]}),RangeError);
const elapsedMs=performance.now()-start;assert.ok(elapsedMs<2000,'budget exceeded');
console.log(JSON.stringify({results,maxGoodsResidual,maxPopulationResidual,threeYearDelayCheck:true,elapsedMs},null,2));
