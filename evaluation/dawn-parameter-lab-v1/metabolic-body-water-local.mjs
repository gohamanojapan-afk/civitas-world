import assert from 'node:assert/strict';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
import {carbohydrateOxidationStep as burn,carbohydrate as c,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const fuelC of [0,.1])for(const oxygen of [0,.1,1])for(const body of [0,.2])for(const loss of [0,.2,2]){
 const a=burn({fuelC,oxygen,co2C:0,water:body},{demand:fuelC,workDemand:100});
 const b=waterTransferStep({body:a.state.water,soil:0,air:0},[{from:'body',to:'soil',rate:loss},{from:'body',to:'air',rate:loss}],1);
 const total=Object.values(b.state).reduce((x,y)=>x+y,0);
 const errors=[total-body-a.water,total+a.state.fuelC*c.waterPerC-body-fuelC*c.waterPerC,a.state.fuelC+a.state.co2C-fuelC,a.state.oxygen+a.carbon*o.oxygenPerC-oxygen,b.residual,a.energy.released-a.energy.used-a.energy.dissipated];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(b.state).every(x=>Number.isFinite(x)&&x>=-1e-12));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
