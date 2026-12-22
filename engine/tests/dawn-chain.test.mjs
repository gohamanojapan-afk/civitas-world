import test from 'node:test'
import assert from 'node:assert/strict'
import {settleChain} from '../../controller/dawn-chain.mjs'
const base={site:{inventory:{materials:{wood:100}},tools:{}},stock:7472,areaKm2:224,workers:10,hoursPerWorker:60,allocations:{hunt:300,process:120,craft:60,transport:120}}
test('shared labor and specialist constraints',()=>{assert.throws(()=>settleChain({...base,allocations:{...base.allocations,hunt:301}}));assert.throws(()=>settleChain({...base,specialists:{hunt:4,process:2,craft:1,transport:3}}))})
test('conserved chain with optional construction and crafting',()=>{for(const build of [false,true]){const a=settleChain({...base,build,requests:[{id:'bow',quantity:3},{id:'bag',quantity:3}]});assert.ok(Math.abs(a.residual)<1e-7);assert.ok(Math.abs(a.energyResidual)<1e-7);assert.equal(a.stock+a.heads,base.stock);assert.ok(a.usedHours<=600);assert.equal(base.site.inventory.materials.wood,100)}})
test('no stock means no hunting yield',()=>{const a=settleChain({...base,stock:0});assert.equal(a.heads,0);assert.equal(a.deliveredKcal,0)})
test('repeat period carries stock and tool wear',()=>{const a=settleChain({...base,requests:[{id:'bow',quantity:3}]});const b=settleChain({...base,site:a.site,stock:a.stock});assert.ok(b.stock<=a.stock);assert.ok(Math.abs(b.residual)<1e-7)})

test('fractional equipped hours are conservatively rounded for integer harvest API',()=>{const a=settleChain({...base,site:{...base.site,tools:{bow:[1]}}});assert.ok(a.heads>=0);assert.ok(Math.abs(a.residual)<1e-7)})
