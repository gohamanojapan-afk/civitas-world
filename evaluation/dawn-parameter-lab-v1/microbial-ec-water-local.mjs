import assert from 'node:assert/strict';
import {allocateResources} from '../../engine/src/models/dawn-lab-resource-allocation.mjs';
import {carbohydrateOxidationStep as burn,carbohydrate as c,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const fuel of [0,.1,1])for(const oxygen of [0,.1,4])for(const strength of [0,.5,1]){
 // Explicit CH2O-only pools, not generic microbial or EC labileC.
 const requests=[{id:'microbe',demand:{oxygen:fuel*o.oxygenPerC}},{id:'ec',demand:{oxygen:fuel*strength*o.oxygenPerC}}];
 const a=allocateResources({oxygen},requests);
 const b=a.allocations.map(x=>burn({fuelC:fuel,oxygen:x.used.oxygen,co2C:0,water:0},{demand:x.id==='ec'?fuel*strength:fuel}));
 const stocks={soil:0,ec:0};a.allocations.forEach((x,i)=>stocks[x.id==='ec'?'ec':'soil']=b[i].state.water);
 const w=waterTransferStep(stocks,[{from:'ec',to:'soil',rate:.5}],1);
 const sum=k=>b.reduce((v,x)=>v+x.state[k],0);
 const errors=[sum('fuelC')+sum('co2C')-2*fuel,oxygen-a.remaining.oxygen-sum('oxygen')-sum('co2C')*o.oxygenPerC,w.state.soil+w.state.ec+sum('fuelC')*c.waterPerC-2*fuel*c.waterPerC,w.residual];
 for(const x of b)errors.push(x.energy.released-x.energy.used-x.energy.dissipated);
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(w.state).every(x=>x>=0));if(strength===0)assert.equal(w.state.ec,0);cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
