import test from 'node:test';
import assert from 'node:assert/strict';
import {regenerationPredatorStep} from '../src/models/dawn-lab-regeneration-predator.mjs';
const s={shoot:100,root:100,seed:10,litter:100,mineral:10,dryGrass:50,animals:.5,reserve:5,wasteN:0,predators:.02,predatorReserve:0,carcassN:0};
test('regeneration predator conserves nitrogen and bounds prey removal',()=>{const r=regenerationPredatorStep(s,{animal:{energy:{reserveDays:60}}},1/48);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(r.kills>0&&r.state.animals>=0);assert.ok(r.state.dryGrass<=r.state.litter);assert.ok(Math.abs(r.predatorEnergy.energyResidual)<1e-10);});
test('zero predators do not spontaneously appear',()=>{const r=regenerationPredatorStep({...s,predators:0},{},1/48);assert.equal(r.kills,0);assert.equal(r.state.predators,0);});
