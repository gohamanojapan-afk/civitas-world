import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodCommerceForecast,foodCommerceNeed,foodGoodsSettlement,createCommerceHandling} from '../../controller/prototype-food-commerce.mjs'
const group=(tileId,n)=>({tileId,cohorts:Array.from({length:101},(_,i)=>i===30?n:0)})
test('committed harvest forecast is conservative, year-specific, and never inventory',()=>{
 const tile={annualFoodEvidence:{year:7,openingPopulation:100,harvest:1000}}
 assert.equal(foodCommerceForecast(tile,80,7,.85),680)
 assert.equal(foodCommerceForecast(tile,150,7,.85),850)
 assert.equal(foodCommerceForecast(tile,80,8,.85),0)
 assert.equal(foodCommerceForecast({},80,7,.85),0)
 assert.equal(foodCommerceNeed(1000,100,850),50)
 assert.equal(foodCommerceNeed(1000,200,850),0)
 assert.equal(tile.annualFoodEvidence.harvest,1000)
})
test('food lots charge actual existing goods, more than one only as needed',()=>{
 assert.deepEqual(foodGoodsSettlement(3000000,2300000,4000000,3,1000000),{amount:2300000,goods:3})
 assert.deepEqual(foodGoodsSettlement(3000000,2300000,4000000,2,1000000),{amount:2000000,goods:2})
 assert.deepEqual(foodGoodsSettlement(3000000,2300000,500000,2,1000000),{amount:500000,goods:1})
 assert.deepEqual(foodGoodsSettlement(3000000,2300000,4000000,0,1000000),{amount:0,goods:0})
})
test('shared working-age handling budget, distance and both transit legs',()=>{
 const tiles=[{id:'a',lat:0,lon:0},{id:'b',lat:0,lon:1},{id:'c',lat:0,lon:2},{id:'d',lat:0,lon:3}]
 const world={tiles,entities:{populationGroups:[group('a',50),group('b',50),group('c',50),group('d',0)]}}
 const h=createCommerceHandling(world,{perWorkingAgeKcal:120000,distanceKmScale:100})
 assert.equal(h.budgets.get('a'),6000000)
 assert.ok(h.edgeBase(tiles[0],tiles[1],Infinity)<h.budgets.get('a'))
 assert.equal(h.edgeBase(tiles[0],tiles[1],500000),500000)
 assert.equal(h.edgeBase(tiles[2],tiles[3],Infinity),0)
 assert.equal(h.routeLimit(['a','b','c']),3000000)
 h.spend(['a','b','c'],2500000)
 assert.equal(h.used.get('b'),5000000)
 assert.equal(h.routeLimit(['a','b','c']),500000)
 assert.throws(()=>h.spend(['a','b','c'],500001),/exceeded/)
})
