import assert from 'node:assert/strict';
import {carbohydratePhotosynthesisStep as photo,carbohydrateOxidationStep as burn,carbohydrate as c,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const t=performance.now();let maxResidual=0,cases=0;
for(const water of [0,.1,2])for(const co2C of [0,.2,1])for(const lightEnergy of [0,3900,39000])for(const demand of [0,.3,2]){
 const s={fuelC:0,oxygen:0,co2C,water};
 const a=photo(s,{demand,lightEnergy});
 const expected=Math.min(demand,co2C,water/c.waterPerC,lightEnergy/o.energyPerC);
 const b=burn(a.state,{demand:a.carbon,efficiency:.3,workDemand:1000});
 const errors=[a.carbon-expected,a.stored+a.unusedLight-lightEnergy,b.energy.released-a.stored,b.energy.used+b.energy.dissipated-b.energy.released,...Object.keys(s).map(k=>b.state[k]-s[k])];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(a.state).every(x=>Number.isFinite(x)&&x>=0));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
