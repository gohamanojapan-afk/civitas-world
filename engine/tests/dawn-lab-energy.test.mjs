import test from 'node:test';
import assert from 'node:assert/strict';
import {energyDemography} from '../src/models/dawn-lab-energy.mjs';
test('reserve buffers shortage and ledger closes',()=>{const a=energyDemography({animals:1,reserve:30,foodEnergy:0,foodN:0},{},.1),b=energyDemography({animals:1,reserve:0,foodEnergy:0,foodN:0},{},.1);assert.ok(a.animals>b.animals);assert.equal(a.births,0);assert.ok(a.draw>0);assert.ok(Math.abs(a.energyResidual)<1e-10);});
test('surplus pays reproduction and bounded reserve',()=>{for(const reserveDays of [0,30,60]){const a=energyDemography({animals:1,reserve:0,foodEnergy:365,foodN:5},{reserveDays},1);assert.ok(a.births>0);assert.ok(a.reserve<=a.animals*.7*reserveDays+1e-10);assert.ok(Math.abs(a.energyResidual)<1e-10);}});
