import test from 'node:test'
import assert from 'node:assert/strict'
import {settleCapital} from '../src/models/dawn-capital.mjs'
import {settleProcessing} from '../src/models/dawn-processing.mjs'
import {settleChain} from '../../controller/dawn-chain.mjs'
test('fractional investment and expansion',()=>{const a=settleCapital({investment:.1,hours:100,wood:100});assert.equal(a.capital,.1);assert.equal(a.constructionWood,8);const b=settleCapital({capital:a.capital,investment:.2,hours:100,wood:100});assert.ok(Math.abs(b.capital-.3)<1e-9)})
test('unfunded and unmaintained capital',()=>{assert.equal(settleCapital({investment:1,hours:0,wood:100}).capital,0);const a=settleCapital({capital:1,hours:0,wood:0});assert.equal(a.capital,.95);assert.equal(a.retiredWood,4)})
test('small facility increases processing rate',()=>{const a=settleProcessing({opening:{freshKg:60,freshKcal:84000,materials:{wood:100}},investment:.25,hours:100,days:0});assert.equal(a.rate,1.75);assert.equal(a.capital,.25);assert.ok(Math.abs(a.massResidual)<1e-8)})
test('chain preserves embodied capital and decay',()=>{const base={site:{inventory:{materials:{wood:100}},tools:{}},stock:7472,areaKm2:224,workers:10,hoursPerWorker:60,allocations:{hunt:240,process:180,craft:60,transport:120}};const a=settleChain({...base,investment:.1});const b=settleChain({...base,site:a.site,stock:a.stock,maintain:false});assert.ok(Math.abs(a.residual)<1e-7);assert.ok(Math.abs(b.residual)<1e-7);assert.ok(b.capital<a.capital)})
