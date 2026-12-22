import test from 'node:test';
import assert from 'node:assert/strict';
import {seasonalForageRun} from '../src/models/dawn-lab-seasonal.mjs';
test('seasonal cycle and biomass ledger',()=>{const a=seasonalForageRun({capacity:600});const x=a.at(-1),y=a.at(-2);assert.ok(x.peak>550&&x.minimum<20);assert.ok(Math.abs(x.closing.live-y.closing.live)<1e-8);assert.ok(Math.abs(x.closing.dead-y.closing.dead)<1e-8);assert.ok(x.maxResidual<1e-9);assert.equal(x.peakPhase,.75);});
test('refinement and scale',()=>{const a=seasonalForageRun({capacity:600}).at(-1),b=seasonalForageRun({capacity:600,stepsPerYear:192}).at(-1),c=seasonalForageRun({capacity:2400}).at(-1);assert.ok(Math.abs(a.production-b.production)<1e-8);assert.ok(Math.abs(a.closing.dead-b.closing.dead)/b.closing.dead<.02);assert.ok(Math.abs(c.production-4*a.production)<1e-8);});
test('drought and recovery',()=>{const a=seasonalForageRun({years:30,moisture:t=>t>=20&&t<21?0:(t%1>=5/12&&t%1<9/12?1:0)});assert.equal(a[20].production,0);assert.ok(a[21].production>0);assert.ok(Math.abs(a[29].production-a[19].production)<1e-6);});
