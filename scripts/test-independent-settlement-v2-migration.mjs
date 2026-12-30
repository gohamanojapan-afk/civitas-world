import assert from 'node:assert/strict';
import {stepSettlementYearWithMigration as step} from '../engine/src/models/independent-settlement-v2.mjs';
import {performance} from 'node:perf_hooks';
const start=performance.now();
const base={N:60,K:60,S:1,R:[4.5,9,9],V:[60,60,60],migrationCandidates:20,cumulativeMigrants:0};
const cases=[
 ['departure',base,20],
 ['blocked industrial',{...base,R:[4.5,0,9]},0],
 ['blocked food',{...base,R:[0,9,9]},0],
 ['blocked luxury',{...base,R:[4.5,9,0]},0],
 ['multi group',{N:100,K:100,S:1,R:[4.5,18,18],V:[100,100,100],migrationCandidates:80,cumulativeMigrants:20},80],
 ['candidate growth',{N:20,K:20,S:1,R:[4.5,4.5,4.5],V:[20,30,30]},0],
 ['candidate decline',{...base,V:[30,60,60],migrationCandidates:20},0],
 ['extinction',{...base,V:[0,60,60]},0],
];
const results=[];
for(const [name,input,expected] of cases){
 const y=step(input);
 assert.equal(y.migrants,expected,name);
 assert.ok(Math.abs(y.populationResidual)<1e-9,name);
 assert.ok(y.goodsResidual.every(x=>Math.abs(x)<1e-9),name);
 assert.ok(y.next.migrationCandidates>=0&&y.next.migrationCandidates<=y.next.N,name);
 assert.ok(y.next.V.every(x=>x>=0),name);
 assert.equal(y.next.cumulativeMigrants,(input.cumulativeMigrants??0)+expected,name);
 if(expected>0){assert.ok(y.next.V.every((v,i)=>v>=y.homeDemand[i]),name);assert.deepEqual(y.cargo,[expected,expected,expected],name);}
 if(name==='departure')assert.equal(y.next.N,40);
 if(name.startsWith('blocked'))assert.equal(y.next.migrationCandidates,20);
 if(name==='candidate growth')assert.ok(Math.abs(y.next.migrationCandidates-(y.next.N-input.N)/2)<1e-10);
 if(name==='candidate decline')assert.ok(Math.abs(y.next.migrationCandidates-Math.max(0,20+y.next.N-input.N))<1e-10);
 if(name==='extinction')assert.equal(y.next.migrationCandidates,0);
 results.push({name,input,next:y.next,migrants:y.migrants,cargo:y.cargo,homeDemand:y.homeDemand,populationResidual:y.populationResidual,goodsResidual:y.goodsResidual});
}
const blocked=step(cases[1][1]);
const retry=step({...blocked.next,R:[4.5,18,18],V:[60,60,60]});
assert.equal(retry.migrants,20);
assert.throws(()=>step({...base,migrationCandidates:61}),RangeError);
assert.deepEqual(step(base),step(base));
console.log(JSON.stringify({results,retryMigrants:retry.migrants,maxPopulationResidual:Math.max(...results.map(r=>Math.abs(r.populationResidual))),maxGoodsResidual:Math.max(...results.flatMap(r=>r.goodsResidual.map(Math.abs))),elapsedMs:performance.now()-start},null,2));
