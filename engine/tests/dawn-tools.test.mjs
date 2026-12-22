import test from 'node:test'
import assert from 'node:assert/strict'
import {craftTools,useTools} from '../src/models/dawn-tools.mjs'
import {craftAtSite,equippedActivity} from '../../controller/dawn-tools.mjs'
test('no free tools and shared labor',()=>{const a=craftTools({materials:{bone:1},hours:5,requests:[{id:'hook',quantity:10}]});assert.equal(a.receipts[0].made,2);assert.equal(a.remainingHours,1);assert.equal(a.materials.bone,.8);assert.equal(craftTools({hours:100,requests:[{id:'bow',quantity:1}]}).receipts[0].made,0)})
test('coverage capped and wear creates replacement demand',()=>{const a=useTools({tools:{hook:[120]},id:'hook',hours:240,workers:2});assert.equal(a.coveredHours,120);assert.equal(a.effectiveHours,300);assert.equal(a.broken,1);assert.equal(useTools({tools:a.tools,id:'hook',hours:240,workers:2}).multiplier,1)})
test('site crafting debits stock without mutation',()=>{const site={inventory:{materials:{hide:4,tendon:1}}};const a=craftAtSite({site,hours:16,requests:[{id:'bag',quantity:2}]});assert.equal(a.site.inventory.materials.hide,0);assert.equal(a.site.tools.bag.length,2);assert.equal(site.inventory.materials.hide,4)})
test('equipped hunting bounded by actual stock',()=>{const a=equippedActivity({tools:{bow:[240]},id:'bow',hours:100,workers:1,stock:1000,areaKm2:1,hunt:{searchKm2PerHour:.004,success:.15,maxFraction:.15}});assert.ok(a.yieldAmount>=a.baseline);assert.ok(a.yieldAmount<=150);assert.equal(a.multiplier,1.6)})
