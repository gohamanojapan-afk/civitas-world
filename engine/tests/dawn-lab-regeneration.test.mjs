import test from 'node:test';
import assert from 'node:assert/strict';
import {regenerationStep} from '../src/models/dawn-lab-regeneration.mjs';
const s={shoot:0,root:20,seed:10,litter:0,mineral:19.55};
test('regrowth from underground pools and conservation',()=>{const r=regenerationStep(s,{},1/48);assert.ok(r.state.shoot>0);assert.ok(r.mobilized>0&&r.sprout>0);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(Math.abs(r.dmResidual)<1e-10);});
test('dry dormancy and bounded harvest',()=>{const r=regenerationStep(s,{moisture:0,harvest:1e6},1);assert.equal(r.state.shoot,0);assert.ok(r.state.root>0&&r.state.seed>0);const h=regenerationStep(s,{harvest:1e6},1/48);assert.equal(h.state.shoot,0);assert.ok(Math.abs(h.nResidual)<1e-10);});
test('no spontaneous regeneration without living pools',()=>{const r=regenerationStep({...s,root:0,seed:0},{},1);assert.equal(r.production,0);});
