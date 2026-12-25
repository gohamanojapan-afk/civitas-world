import assert from 'node:assert/strict';
import {oxidation,carbohydrate,carbohydrateOxidationStep} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
import {processEC,oxidation as legacyOxidation} from '../../engine/src/models/dawn-lab-ec-processing.mjs';
const start=performance.now(),tol=1e-10;let maxResidual=0,cases=0;
assert.equal(legacyOxidation,oxidation);
const totals=s=>[s.fuelC+s.co2C,s.fuelC*carbohydrate.hydrogenPerC+s.water*2.016/(2.016+15.9994),
 s.fuelC*carbohydrate.boundOxygenPerC+s.oxygen+s.co2C*oxidation.oxygenPerC+s.water*15.9994/(2.016+15.9994)];
const check=(a,b)=>{const d=Math.abs(a-b);maxResidual=Math.max(maxResidual,d);assert.ok(d<tol,`residual ${d}`);};
for(const fuelC of [0,1])for(const oxygen of [0,.1,4])for(const demand of [0,.2,2])for(const efficiency of [0,.3,1]){
 const s={fuelC,oxygen,co2C:.1,water:.2};
 const z=carbohydrateOxidationStep(s,{demand,efficiency,workDemand:1000});
 const expected=Math.min(fuelC,oxygen/oxidation.oxygenPerC,demand);
 check(z.carbon,expected);check(z.water,expected*carbohydrate.waterPerC);
 totals(s).forEach((v,i)=>check(v,totals(z.state)[i]));
 check(z.energy.released,z.energy.used+z.energy.dissipated);
 assert.ok(z.energy.used<=z.energy.available&&z.energy.available<=z.energy.released);
 assert.ok(Object.values(z.state).every(v=>Number.isFinite(v)&&v>=0));cases++;
}
for(const oxygen of [0,.01,4])for(const strength of [0,.5,1]){
 const z=processEC({oxygen},{capacity:2,waste:{labileC:1},product:{}},{dt:1,strength});
 const carbon=Math.min(-Math.expm1(-4*strength),oxygen/oxidation.oxygenPerC);
 check(z.carbon,carbon);check(z.energy.released,carbon*39000);check(z.energy.available,z.energy.released*.3);
 assert.equal(z.energy.used,0);assert.equal(z.energy.dissipated,z.energy.released);
 assert.equal(Object.hasOwn(z.resources,'water'),false);cases++;
}
assert.throws(()=>carbohydrateOxidationStep({fuelC:1,oxygen:1,co2C:0},{demand:1}),RangeError);
assert.throws(()=>carbohydrateOxidationStep({fuelC:1,oxygen:1,co2C:0,water:0},{demand:1,efficiency:1.1}),RangeError);
const elapsed=performance.now()-start;assert.ok(elapsed<3000);
console.log(JSON.stringify({cases,maxResidual,elapsedMs:elapsed,heapBytes:process.memoryUsage().heapUsed,waterPerKgC:carbohydrate.waterPerC}));
