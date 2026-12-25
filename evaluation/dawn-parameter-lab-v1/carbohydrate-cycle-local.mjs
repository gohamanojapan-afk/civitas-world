import assert from 'node:assert/strict';
import {feed,move} from './road-layer.mjs';
import {carbohydratePhotosynthesisStep as photo,carbohydrateOxidationStep as burn,carbohydrate as c,oxidation as o} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const water of [0,.1,2])for(const lightEnergy of [0,3900,39000])for(const strength of [0,.5,1]){
 const a=photo({fuelC:0,co2C:1,water,oxygen:0},{demand:1,lightEnergy});
 const g={nodes:[{parent:0},{parent:1}],edges:[{u:0,v:1,cost:1}],roads:{none:new Set()},key:e=>[Math.min(e.u,e.v),Math.max(e.u,e.v)].join(':')};
 const s={parents:[{plant:[a.carbon,0,0],soil:[0,0,0]},{plant:[0,0,0],soil:[0,0,0]}],animals:[{body:[1,0,0],reserve:[0,0,0]},{body:[0,0,0],reserve:[0,0,0]}]};
 feed(g,s,.5);move(g,s,'none',[{u:0,v:1,f:.5}],0);
 const x=burn({...a.state,fuelC:s.animals[1].reserve[0],water:0},{demand:s.animals[1].reserve[0]*.5});
 const dead=x.state.fuelC; // explicit residual fuel transferred once to carrion
 const micro=burn({...x.state,fuelC:dead,water:0},{demand:dead*.5});
 const ec=burn({...micro.state,water:0},{demand:micro.state.fuelC*strength});
 const w=waterTransferStep({source:a.state.water,body:x.state.water,soil:micro.state.water,ec:ec.state.water,air:0},[{from:'body',to:'air',rate:.5},{from:'ec',to:'soil',rate:.5}],1);
 const remaining=s.parents[0].plant[0]+s.animals[0].reserve[0]+ec.state.fuelC;
 const released=x.energy.released+micro.energy.released+ec.energy.released;
 const errors=[remaining+ec.state.co2C-1,Object.values(w.state).reduce((u,v)=>u+v,0)+remaining*c.waterPerC-water,ec.state.oxygen-remaining*o.oxygenPerC,a.stored-released-remaining*o.energyPerC,w.residual];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(remaining>=-1e-12&&Object.values(w.state).every(v=>v>=-1e-12));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
