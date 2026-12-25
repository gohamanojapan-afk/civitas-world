import assert from 'node:assert/strict';
import {feed} from './road-layer.mjs';
import {carbohydratePhotosynthesisStep as photo,carbohydrateOxidationStep as burn,carbohydrate as c,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const water of [0,.1,2])for(const lightEnergy of [0,3900,39000])for(const rate of [0,.2,20]){
 const initial={fuelC:0,co2C:1,water,oxygen:0};
 const a=photo(initial,{demand:1,lightEnergy});
 // Only explicitly synthesized carbohydrate is offered as food.
 const s={parents:[{plant:[a.carbon,0,0]}],animals:[{body:[.1,0,0],reserve:[0,0,0]},{body:[.2,0,0],reserve:[0,0,0]}]};
 feed({nodes:[{parent:0},{parent:0}]},s,rate);
 const eaten=s.animals.reduce((v,x)=>v+x.reserve[0],0);
 const b=burn({...a.state,fuelC:eaten},{demand:eaten,workDemand:1000});
 const remaining=s.parents[0].plant[0]+b.state.fuelC;
 const errors=[remaining+b.state.co2C-initial.co2C,b.state.water+remaining*c.waterPerC-water,b.state.oxygen-remaining*o.oxygenPerC,a.stored-remaining*o.energyPerC-b.energy.released,b.energy.released-b.energy.used-b.energy.dissipated,eaten-Math.min(a.carbon,.3*rate)];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(remaining>=-1e-12);cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
