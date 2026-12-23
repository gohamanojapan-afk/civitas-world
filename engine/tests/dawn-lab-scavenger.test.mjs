import test from 'node:test';
import assert from 'node:assert/strict';
import {scavengerStep} from '../src/models/dawn-lab-scavenger.mjs';
const s={shoot:100,root:100,seed:10,litter:100,mineral:10,dryGrass:50,animals:.5,reserve:5,wasteN:0,predators:.02,predatorReserve:0,carcassN:1,carcassEnergy:50,scavengers:.1,scavengerReserve:0};
test('carcass and animal nitrogen and energy ledgers close',()=>{const r=scavengerStep(s,{animal:{energy:{reserveDays:60}}},1/48);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(Math.abs(r.energyResidual)<1e-10);assert.ok(r.foodEnergy>0);assert.ok(r.state.carcassEnergy>=0);assert.ok(r.state.carcassN>=0);});
test('no spontaneous scavenger population',()=>{const r=scavengerStep({...s,scavengers:0},{animal:{energy:{}}},1/48);assert.equal(r.foodEnergy,0);assert.equal(r.state.scavengers,0);});
