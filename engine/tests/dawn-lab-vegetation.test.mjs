import test from 'node:test';
import assert from 'node:assert/strict';
import {environments,vegetationRun} from '../src/models/dawn-lab-vegetation.mjs';
const last=r=>r.history.at(-1);
test('healthy climates preserve distinct biomass without soil degradation',()=>{for(const [environment,k] of Object.entries(environments)){const r=vegetationRun({environment,years:1000});assert.equal(last(r).biomass,k);assert.equal(last(r).state.soil,1);}});
test('moderate vegetation disturbance recovers',()=>{const r=vegetationRun({initial:{v:.8,soil:1},years:300});assert.ok(last(r).state.v>.99);assert.ok(last(r).state.soil>.99);});
test('seasonal forcing and pressure are bounded; timestep refinement',()=>{const config={years:100,forcing:t=>({moisture:.6+.4*Math.sin(2*Math.PI*t),pressure:.02})};const a=vegetationRun({...config,stepsPerYear:48}),b=vegetationRun({...config,stepsPerYear:192});for(const r of [a,b])for(const {state} of r.history)for(const v of Object.values(state))assert.ok(v>=0&&v<=1);assert.ok(Math.abs(last(a).state.v-last(b).state.v)<.002);assert.ok(Math.abs(last(a).state.soil-last(b).state.soil)<.002);});
test('zero climate capacity has zero absolute biomass',()=>{assert.equal(last(vegetationRun({years:1,overrides:{capacity:0}})).biomass,0);});
