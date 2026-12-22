import test from 'node:test';
import assert from 'node:assert/strict';
import {integratedPlantStep} from '../src/models/dawn-lab-integrated-plants.mjs';
const initial={grass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:10,soil:1};
function run(n=48,extra={},start=initial){let s={...start},production=0;for(let i=0;i<100*n;i++){const j=i%n;const r=integratedPlantStep(s,{moisture:j>=5*n/12&&j<9*n/12?1:0,...extra},1/n);assert.ok(Math.abs(r.nResidual)<1e-9);assert.ok(Math.abs(r.dmResidual)<1e-8);assert.ok(Object.values(r.state).every(x=>x>=0));s=r.state;if(i>=99*n)production+=r.production;}return {s,production};}
test('shared nitrogen and distinct tissue concentrations',()=>{const r=run();assert.ok(r.s.wood>0&&r.s.leaf>0&&r.s.grass>0);assert.ok(Math.abs(r.s.grass*.015+r.s.wood*.003+r.s.leaf*.02+r.s.litterN+r.s.mineral-10)<1e-8);const z=run(48,{}, {...initial,mineral:0});assert.equal(z.production,0);});
test('external inputs, disturbance and healthy seasonal soil',()=>{assert.equal(run().s.soil,1);const r=run(48,{inputRate:.2,lossRate:.1,disturbance:.02});assert.ok(r.s.soil<.3);assert.ok(r.production>0);});
test('simultaneous allocation is proportional to nitrogen demand',()=>{const r=integratedPlantStep({...initial,wood:100,mineral:.001},{moisture:1},1/48);assert.ok(r.scale<1);assert.ok(r.growth.every(x=>x>0));});
