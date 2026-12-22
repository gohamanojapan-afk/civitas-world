import test from 'node:test';
import assert from 'node:assert/strict';
import {predatorStep} from '../src/models/dawn-lab-predator.mjs';
const s={grass:100,dryGrass:50,wood:100,leaf:10,litter:0,litterN:0,mineral:10,soil:1,animals:1,wasteN:0,reserve:5,predators:.1,predatorReserve:0,carcassN:0};
test('bounded predation and nitrogen ledger',()=>{for(const killRate of [0,12,1e6]){const r=predatorStep(s,{animal:{energy:{}},predator:{killRate}},.25);assert.ok(r.state.animals>=0);assert.ok(r.state.reserve>=0);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(Math.abs(r.predatorEnergy.energyResidual)<1e-10);}});
test('zero predators remain zero',()=>{const r=predatorStep({...s,predators:0},{},.25);assert.equal(r.kills,0);assert.equal(r.state.predators,0);});
