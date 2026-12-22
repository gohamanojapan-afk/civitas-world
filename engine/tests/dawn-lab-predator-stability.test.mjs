import test from 'node:test';
import assert from 'node:assert/strict';
import {predatorStep} from '../src/models/dawn-lab-predator.mjs';
const s={grass:100,dryGrass:50,wood:100,leaf:10,litter:0,litterN:0,mineral:10,soil:1,animals:1,wasteN:0,reserve:5,predators:.1,predatorReserve:0,carcassN:0};
test('optional mechanisms conserve nitrogen and bound kills',()=>{const a=predatorStep(s,{},.25);const b=predatorStep(s,{predator:{interference:30}},.25);assert.ok(b.kills<a.kills);for(const predator of [{responsePower:2},{limitHunting:true},{interference:30,responsePower:2,limitHunting:true}]){const r=predatorStep(s,{predator},.25);assert.ok(r.state.animals>=0);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(Math.abs(r.predatorEnergy.energyResidual)<1e-10);}});
