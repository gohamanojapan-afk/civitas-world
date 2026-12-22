import test from 'node:test';
import assert from 'node:assert/strict';
import {ecosystemStep} from '../src/models/dawn-lab-ecosystem.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:20,soil:1,animals:.1,wasteN:0};
test('100 year seasonal ecosystem nitrogen ledger',()=>{let s={...initial};for(let i=0;i<4800;i++){const j=i%48;const r=ecosystemStep(s,{moisture:j>=20&&j<36?1:0},1/48);assert.ok(Math.abs(r.nResidual)<1e-9);assert.ok(Object.values(r.state).every(x=>Number.isFinite(x)&&x>=0));s=r.state;}assert.ok(s.animals>0);});
test('zero animals remains zero and waste returns',()=>{const r=ecosystemStep({...initial,animals:0,wasteN:2},{},.25);assert.equal(r.state.animals,0);assert.ok(r.state.wasteN<2);});
