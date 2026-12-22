import test from 'node:test';
import assert from 'node:assert/strict';
import {nutrientStep} from '../src/models/dawn-lab-nutrients.mjs';
function run(mineral,extra={},n=48){let s={live:0,litter:0,mineral},peak=0,prod=0;for(let i=0;i<100*n;i++){const j=i%n;const r=nutrientStep(s,{capacity:600,moisture:j>=5*n/12&&j<9*n/12?1:0,...extra},1/n);assert.ok(Math.abs(r.nResidual)<1e-9);assert.ok(Math.abs(r.dmResidual)<1e-9);assert.ok(Object.values(r.state).every(x=>x>=0));s=r.state;if(i>=99*n){peak=Math.max(peak,s.live);prod+=r.production;}}return {s,peak,prod};}
test('closed nitrogen cycle limits production',()=>{const a=run(2),b=run(20);assert.ok(a.peak<=2/.015+1e-9);assert.ok(b.peak>a.peak);assert.ok(Math.abs((a.s.live+a.s.litter)*.015+a.s.mineral-2)<1e-8);});
test('open nitrogen ledger and zero nutrient case',()=>{assert.equal(run(0).peak,0);const a=run(2,{inputRate:.2,lossRate:.1});assert.ok(a.peak>0);});
test('no mineralization traps nitrogen in litter',()=>{assert.ok(run(2,{mineralization:0}).prod<1e-6);});
