import assert from 'node:assert/strict';
import {evaluatePhases1234 as run} from '../engine/src/models/independent-settlement-v2.mjs';
const start=performance.now();
const baseline={N:20,K:20,S:1,R:[4.5,4.5,4.5],V:[20,20,20]};
const cases=[
  {name:'balanced',input:baseline,expected:[20,1,1]},
  {name:'industrial and luxury abundance',input:{...baseline,V:[20,30,30]},expected:[30,1,2.25]},
  {name:'food shortage',input:{...baseline,V:[10,20,20]},expected:[20,.5,.5]},
  {name:'zero resource and stocks',input:{...baseline,R:[0,0,0],V:[0,0,0]},expected:[0,0,0]},
  {name:'current happiness above one',input:{...baseline,S:2},expected:[20,1,1]}
];
let maxGoodsResidual=0,maxPopulationResidual=0;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} != ${b}`);
const results=cases.map(({name,input,expected})=>{
  const before=JSON.stringify(input),y=run(input);
  near(y.Knext,expected[0]);near(y.f,expected[1]);near(y.Snext,expected[2]);
  near(y.B+y.U,input.N);near(y.Lbase.reduce((a,b)=>a+b,0),y.B);
  maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(y.B+y.U-input.N),Math.abs(y.Lbase.reduce((a,b)=>a+b,0)-y.B));
  for(let i=0;i<3;i++){
    near(y.Lbase[i],2*input.N/9);near(y.Pbase[i],input.R[i]*2*input.N/9*input.S);
    near(y.C[i]+y.remaining[i],input.V[i]);
    near(y.D[i]-Math.min(y.C[i],y.D[i]),y.unmet[i]);
    assert.ok([y.C[i],y.remaining[i],y.unmet[i],y.Pbase[i]].every(v=>Number.isFinite(v)&&v>=0));
    maxGoodsResidual=Math.max(maxGoodsResidual,Math.abs(y.C[i]+y.remaining[i]-input.V[i]));
  }
  assert.equal(JSON.stringify(input),before);assert.deepEqual(run(input),y);
  return {name,input,result:y};
});
assert.throws(()=>run({...baseline,N:0}),RangeError);
assert.throws(()=>run({...baseline,V:[-1,20,20]}),RangeError);
const elapsedMs=performance.now()-start;assert.ok(elapsedMs<2000,'budget exceeded');
console.log(JSON.stringify({cases:results,maxGoodsResidual,maxPopulationResidual,boundaryRejections:2,elapsedMs},null,2));
