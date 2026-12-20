import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const pair=(a,b)=>JSON.stringify([a,b].sort()),reserve=100*2200*360
function fixture(){
 const tiles=['a','b','c','d'].map((id,i)=>({id,lat:0,lon:i*.1,neighbors:[['b'],['a'],['d'],['c']][i],legalOwnerId:'n'+i%2,effectiveControllerId:'n'+i%2}))
 tiles[1].annualFoodEvidence={year:1,openingPopulation:100,harvest:100000000}
 const world={year:1,tiles,entities:{nations:[{id:'n0',status:'active'},{id:'n1',status:'active'}],wars:[],populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===30?100:0)}))},internationalRelations:[{id:pair('n0','n1'),treatyId:'p'}],prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100}}
 const ledger=new ConservationLedger({population:new Map(tiles.map(t=>[t.id,100])),food:new Map([['a',reserve+4000000],['b',0],['c',reserve+4000000],['d',0]]),industrialInventory:new Map(tiles.map(t=>['goods:'+t.id,t.id==='b'||t.id==='d'?3:0])),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map()})
 return {world,ledger}
}
test('treaty covers every reciprocal eligible border; urgent need precedes regular reserve replenishment',()=>{
 const {world,ledger}=fixture(),before=ledger.snapshot(),audit=createBarterAudit()
 const p=planPrototypeBarter(world,before,2200,audit)
 assert.deepEqual(p.exchanges,[{donor:'c',recipient:'d',food:3000000,goods:3,treatyId:'p'},{donor:'a',recipient:'b',food:3000000,goods:3,treatyId:'p'}])
 assert.equal(audit.commerce.handlingUsed,'12000000')
 assert.equal(BigInt(audit.commerce.forecastDeficitBefore)-BigInt(audit.commerce.forecastDeficitAfter),3000000n)
 assert.deepEqual(ledger.snapshot(),before)
 ledger.commit('barter',p.operations)
 const after=ledger.snapshot(),sum=m=>[...m.values()].reduce((a,b)=>a+b,0)
 assert.equal(sum(after.food),sum(before.food));assert.equal(sum(after.industrialInventory),sum(before.industrialInventory))
 assert.equal(sum(after.inTransit),0);assert.equal(after.industrialInventory.get('goods:d'),0);assert.equal(after.industrialInventory.get('goods:c'),3)
})
test('no treaty, occupation, war, lack of payment, explicit physical capacity remain hard constraints',()=>{
 const {world,ledger}=fixture(),snap=ledger.snapshot()
 for(const edit of [w=>w.internationalRelations=[],w=>w.tiles[3].effectiveControllerId='occupier',w=>w.entities.wars=[{pairId:pair('n0','n1'),status:'active'}]]){
  const copy=structuredClone(world);edit(copy);assert.ok(!planPrototypeBarter(copy,snap,2200).exchanges.some(x=>x.recipient==='d'))
 }
 const empty=structuredClone(snap);empty.industrialInventory.set('goods:d',0);assert.ok(!planPrototypeBarter(world,empty,2200).exchanges.some(x=>x.recipient==='d'))
 world.prototypeTransportLinks=[{id:pair('c','d'),a:'c',b:'d',capacity:500000}]
 world.tiles[2].infrastructure={transport:1};world.tiles[3].infrastructure={transport:1}
 assert.equal(planPrototypeBarter(world,snap,2200).exchanges[0].food,500000)
})
test('forecast-only experiment excludes productive buffer demand without creating food',()=>{
 const {world,ledger}=fixture();world.prototypeFoodCommerce.mode='need-aware'
 const p=planPrototypeBarter(world,ledger.snapshot(),2200)
 // Legacy one representative edge is productive: no need-only trade.
 assert.equal(p.exchanges.length,0)
})
