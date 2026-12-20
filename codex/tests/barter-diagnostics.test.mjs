import test from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit,observeFinishedGoods,summarizeBarter} from '../../controller/barter-diagnostics.mjs'
const pair=(a,b)=>JSON.stringify([a,b].sort())
function fixture(){
 const tiles=['a','b'].map((id,i)=>({id,neighbors:[i?'a':'b'],legalOwnerId:'n'+i,effectiveControllerId:'n'+i}))
 const w={year:4,tiles,entities:{nations:['n0','n1'].map(id=>({id,status:'active'}))}}
 const s={population:new Map(tiles.map(t=>[t.id,1])),food:new Map([['a',800],['b',0]]),industrialInventory:new Map([['goods:a',1],['goods:b',1]]),inTransit:new Map([['barter:a',0],['barter:b',0]])}
 return {w,s}
}
test('politically excluded viable barter is observed but never executed or charged',()=>{
 const {w,s}=fixture(),before=structuredClone({w,s}),audit=createBarterAudit()
 const actual=planPrototypeBarter(w,s,1,audit)
 assert.deepEqual(actual,planPrototypeBarter(w,s,1))
 assert.deepEqual({w,s},before)
 assert.equal(actual.exchanges.length,0)
 assert.deepEqual(audit.routes.international,{evaluated:1,outcomes:{'no-treaty':1}})
 assert.deepEqual(audit.excludedViable.international,{evaluated:1,outcomes:{'no-treaty':1}})
 assert.equal(audit.direct.international.evaluated,0)
 assert.equal(audit.opening.deficitWithGoods,1)
 assert.doesNotThrow(()=>JSON.stringify(summarizeBarter(audit)))
})
test('permitted barter counts actual directed first exits and distinguishes missing payment',()=>{
 const {w,s}=fixture()
 w.internationalRelations=[{id:pair('n0','n1'),treatyId:'t'}]
 const a=createBarterAudit(),ordinary=planPrototypeBarter(w,s,1),observed=planPrototypeBarter(w,s,1,a)
 assert.deepEqual(observed,ordinary)
 assert.equal(observed.exchanges.length,1)
 assert.deepEqual(a.direct.international,{evaluated:2,outcomes:{exchanged:1,'no-donor-food-surplus':1}})
 s.industrialInventory.set('goods:b',0)
 const b=createBarterAudit(),blocked=planPrototypeBarter(w,s,1,b)
 assert.equal(blocked.exchanges.length,0)
 assert.deepEqual(b.direct.international,{evaluated:2,outcomes:{'no-payment-goods':1,'no-donor-food-surplus':1}})
 assert.equal(b.opening.deficitWithoutGoods,1)
})
test('zero transport capacity and absent demand remain distinct first-exit reasons',()=>{
 const {w,s}=fixture()
 w.internationalRelations=[{id:pair('n0','n1'),treatyId:'t'}]
 w.prototypeTransportLinks=[{id:pair('a','b'),a:'a',b:'b',capacity:0}]
 const a=createBarterAudit();assert.equal(planPrototypeBarter(w,s,1,a).exchanges.length,0)
 assert.equal(a.direct.international.outcomes['no-transport-capacity'],1)
 s.food.set('b',360)
 const b=createBarterAudit();assert.equal(planPrototypeBarter(w,s,1,b).exchanges.length,0)
 assert.equal(b.direct.international.outcomes['no-recipient-food-demand'],1)
})
test('two-edge transit is measured separately with the same bounded operations',()=>{
 const tiles=['a','b','c'].map((id,i)=>({id,neighbors:[...(i?['abc'[i-1]]:[]),...(i<2?['abc'[i+1]]:[])],legalOwnerId:'n',effectiveControllerId:'n'}))
 const w={tiles,entities:{nations:[{id:'n',status:'active'}]},prototypeDomesticTrade:true,prototypeTransportLinks:[{id:pair('a','b'),a:'a',b:'b',capacity:40},{id:pair('b','c'),a:'b',b:'c',capacity:25}]}
 const s={population:new Map(tiles.map(t=>[t.id,1])),food:new Map([['a',420],['b',360],['c',0]]),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),industrialInventory:new Map(tiles.map(t=>['goods:'+t.id,1]))}
 const audit=createBarterAudit(),plan=planPrototypeBarter(w,s,1,audit)
 assert.deepEqual(plan,planPrototypeBarter(w,s,1))
 assert.equal(plan.exchanges[0].food,25)
 assert.deepEqual(audit.transit,{evaluated:1,outcomes:{exchanged:1}})
 assert.equal(audit.direct.domestic.outcomes.exchanged,undefined)
})
test('finished goods snapshot counts only tile-owned goods and existing currency origin stocks',()=>{
 const {w,s}=fixture();s.industrialInventory.set('goods:a',5);s.industrialInventory.set('goods:b',0);s.industrialInventory.set('capital-reserve',100)
 w.entities.currencies=[{id:'c',kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:3,originTileId:'b'}]
 const before=structuredClone(s)
 assert.deepEqual(observeFinishedGoods(w,s),{distribution:{zero:1,one:0,twoOrMore:1,missing:0},total:'5',currencyOrigins:{zero:1,one:0,twoOrMore:0,missing:0}})
 assert.deepEqual(s,before)
})
