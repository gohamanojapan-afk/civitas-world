import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {validateBiomassCompositionInput as validate} from '../engine/src/models/dawn-lab-biomass-composition.mjs';

const start = performance.now();
let cases = 0;
const bulkKeys = ['C', 'N', 'P'];
const poolKeys = ['carbohydrateC', 'tripalmitinC', 'biomassOrganicN', 'biomassAssociatedP'];
const base = () => ({compartmentId:'cell-1',unit:'kg',bulk:{C:0,N:0,P:0},subpools:{}});
function pass(x, expected) {
  const before = structuredClone(x);
  const normalized = validate(x);
  assert.deepEqual(normalized, expected);
  assert.deepEqual(x, before);
  assert.notEqual(normalized.bulk, x.bulk);
  if (x.subpools) assert.notEqual(normalized.subpools, x.subpools);
  cases++;
}
function fail(x) {
  assert.throws(() => validate(x), {name:/^(TypeError|RangeError)$/});
  cases++;
}
pass(base(),base());
const missing = base(); delete missing.subpools; pass(missing,base());
for (let mask=0; mask<16; mask++) {
  const x=base();
  poolKeys.forEach((k,i)=>{if(mask & (1<<i)) x.subpools[k]=i/4;});
  pass(x,structuredClone(x));
}
for (const field of [...bulkKeys,...poolKeys]) {
  const group=bulkKeys.includes(field)?'bulk':'subpools';
  for (const mass of [-1,NaN,Infinity,-Infinity,'1',null,undefined,true,{},1n]) {
    const x=base(); x[group][field]=mass; fail(x);
  }
  for (const mass of [Number.MIN_VALUE,0,0.25,Number.MAX_VALUE]) {
    const x=base(); x[group][field]=mass; pass(x,structuredClone(x));
  }
  const x=base(); x[group][field]=-0;
  const expected=structuredClone(x); expected[group][field]=0; pass(x,expected);
}
for (const field of bulkKeys) {const x=base(); delete x.bulk[field]; fail(x);}
for (const field of ['compartmentId','unit','bulk']) {const x=base(); delete x[field]; fail(x);}
for (const value of ['', ' ', null, 1, undefined]) fail({...base(),compartmentId:value});
for (const unit of ['g','kg/m2','mol',null,undefined]) fail({...base(),unit});
for (const v of [null,[],1,undefined,new Date()]) {
  fail(v); fail({...base(),bulk:v}); fail({...base(),subpools:v});
}
fail({...base(),other:1});
fail({...base(),bulk:{...base().bulk,H:0}});
fail({...base(),subpools:{genericC:0}});
fail({...base(),subpools:{carbohydrateC:{compartmentId:'other',kg:0}}});
const accessor=base(); Object.defineProperty(accessor.bulk,'C',{get(){throw Error('getter must not run');}}); fail(accessor);
const inherited=base(); inherited.bulk=Object.create({C:0,N:0,P:0}); fail(inherited);
const symbol=base(); symbol.subpools[Symbol('unknown')]=0; fail(symbol);
const frozen=base(); Object.freeze(frozen.bulk); Object.freeze(frozen.subpools); Object.freeze(frozen); pass(frozen,base());
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
assert(elapsedMs<3000,'3s local budget exceeded');
