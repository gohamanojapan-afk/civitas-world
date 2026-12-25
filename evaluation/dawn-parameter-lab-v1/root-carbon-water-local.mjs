import assert from 'node:assert/strict';
import {rootCarbonStep} from '../../engine/src/models/dawn-lab-root-carbon.mjs';
import {carbohydratePhotosynthesisStep as photo,carbohydrateOxidationStep as burn,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const water of [0,.1,2])for(const oxygen of [0,.1])for(const lightEnergy of [0,3900])for(const nutrients of [0,1]){
 // Synthetic CH2O-equivalent carbon only; nutrient assimilation chemistry excluded.
 const s={plant:.1,reserve:.05,atmosphericC:1,labileC:0,ammonium:nutrients,phosphate:nutrients};
 const a=photo({fuelC:s.reserve,co2C:s.atmosphericC,water,oxygen},{demand:.2,lightEnergy});
 const z=rootCarbonStep(s,{dt:1,assimilation:a.carbon,oxygenBudget:oxygen});
 const b=burn(a.state,{demand:z.maintenance});
 const errors=[z.fixed-a.carbon,z.maintenance-b.carbon,z.state.atmosphericC-b.state.co2C,z.state.reserve+z.state.plant+z.state.labileC-s.plant-b.state.fuelC,...Object.values(z.residual),a.stored+ a.unusedLight-lightEnergy,b.energy.released-b.energy.used-b.energy.dissipated];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(b.state).every(x=>Number.isFinite(x)&&x>=0));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
