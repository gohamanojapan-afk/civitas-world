import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {informalSellable,informalTransportQuote} from '../../controller/prototype-informal-commerce.mjs'
import {createRegionalPriceQuotes,commitRegionalPriceEvidence,validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
import {applyPrototypeCarrierHistory} from '../../controller/prototype-local-commerce.mjs'
const reserve=100*2200*360,pair=(a,b)=>JSON.stringify([a,b].sort())
function fixture({buyerGoods=4,owners=[null,null,null]}={}){
 const tiles=[...'abc'].map((id,i)=>({id,lat:0,lon:i*.1,neighbors:[...(i?['abc'[i-1]]:[]),...(i<2?['abc'[i+1]]:[])],legalOwnerId:owners[i],effectiveControllerId:owners[i],annualSocial:{government:{institutionTrust:.8}},regionalPriceEvidence:{foodQuote:[.6,1.7,5][i]},annualFoodEvidence:{year:1,openingPopulation:100,harvest:i===0?Math.ceil(reserve/.85):0}}))
 const world={year:1,tiles,entities:{nations:[...new Set(owners.filter(x=>x!==null))].map(id=>({id,status:'active'})),wars:[],institutions:[],populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===30?100:0)}))},internationalRelations:[],prototypeCommunityTrade:true,prototypeDomesticTrade:true,prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100},prototypeLocalCommerce:{mode:'caravan',localTrust:.25,stateTrust:.5,maxHops:3},prototypeRegionalPrices:{speed:.5,inventoryWeight:.2,transactionWeight:.15,minPrice:.125,maxPrice:8,serviceCostFactor:1,maxServiceGoods:8},prototypeInformalTrade:{protectedShare:.25,handlingShare:.5,transportRate:.1,priceFeedback:.3,frontierTrust:.25}}
 const ledger=new ConservationLedger({population:new Map(tiles.map(t=>[t.id,100])),food:new Map([['a',reserve/2],['b',0],['c',0]]),industrialInventory:new Map([['goods:a',0],['goods:b',buyerGoods],['goods:c',4]]),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map()})
 return {world,ledger}
}
test('informal supply protects physical reserve and projected annual need; distance raises freight',()=>{
 assert.equal(informalSellable(0,100,100,.25),0)
 assert.equal(informalSellable(50,80,100,.25),25)
 assert.equal(informalSellable(50,60,100,.25),10)
 assert.equal(informalSellable(50,40,100,.25),0)
 const {world}=fixture(),[a,b,c]=world.tiles
 assert.ok(informalTransportQuote(a,b,1,2,100,.1)>0)
 assert.ok(informalTransportQuote(a,c,1,2,100,.1)>informalTransportQuote(a,b,1,2,100,.1))
})
test('unregistered neighbors pay landed food price, move physical goods, share handling, and create no carriers',()=>{
 const {world,ledger}=fixture(),opening=ledger.snapshot(),control=structuredClone(world);delete control.prototypeInformalTrade
 assert.equal(planPrototypeBarter(control,opening,2200).exchanges.length,0)
 const audit=createBarterAudit(),before=structuredClone(world),p=planPrototypeBarter(world,opening,2200,audit)
 assert.deepEqual(p,planPrototypeBarter(world,opening,2200));assert.deepEqual(world,before)
 assert.equal(p.exchanges.length,1);const x=p.exchanges[0]
 assert.equal(x.donor,'a');assert.equal(x.recipient,'b');assert.equal(x.informalTrade,true)
 assert.ok(x.food>0&&x.goods>0&&x.goods<=4)
 assert.ok(x.informalTransportQuote>0);assert.equal(x.carrierFees,undefined);assert.equal(x.merchantTransit,undefined)
 const paid=x.goods*1000000/x.food
 assert.ok(paid>=x.informalFoodQuote+x.informalTransportQuote-1e-5&&paid<=p.priceQuotes.get('b').foodQuote+1e-5)
 assert.ok(x.food<=6000000&&x.food<=reserve/4)
 assert.equal(audit.direct.community.outcomes.exchanged,1)
 assert.equal(audit.openingAccess.rows.get('b').feasibleRoutes,1)
 ledger.commit('local-paid-delivery',p.operations);const after=ledger.snapshot(),sum=m=>[...m.values()].reduce((n,v)=>n+v,0)
 assert.equal(sum(after.food),sum(opening.food));assert.equal(sum(after.industrialInventory),sum(opening.industrialInventory));assert.equal(sum(after.inTransit),0)
 assert.equal(after.food.get('b'),x.food);assert.equal(after.food.get('c'),0);assert.equal(after.industrialInventory.get('goods:a'),x.goods)
 assert.ok(after.food.get('a')>=reserve/4)
 world.year=2;commitRegionalPriceEvidence(world,p.priceQuotes,p.exchanges,[],[],after);applyPrototypeCarrierHistory(world,p.exchanges)
 assert.equal((world.entities.merchantCarriers??[]).length,0);assert.equal((world.entities.merchantRoutes??[]).length,0)
 assert.equal(world.tiles[0].regionalPriceEvidence.informalFoodSold,x.food)
 assert.equal(world.tiles[1].regionalPriceEvidence.informalGoodsSpent,x.goods)
 validateRegionalPriceEvidence(world,after)
 const neutral=structuredClone(world);delete neutral.prototypeInformalTrade
 const q=createRegionalPriceQuotes(world,after,2200),n=createRegionalPriceQuotes(neutral,after,2200)
 assert.ok(q.get('a').foodQuote>n.get('a').foodQuote)
 assert.ok(q.get('b').foodQuote<n.get('b').foodQuote)
 assert.throws(()=>{const w=structuredClone(world);w.tiles[1].regionalPriceEvidence.informalGoodsSpent++;validateRegionalPriceEvidence(w,after)},/informal/)
 console.log(JSON.stringify({informalFixture:{food:x.food,goods:x.goods,foodQuote:x.informalFoodQuote,freight:x.informalTransportQuote,landed:paid,buyerPrice:p.priceQuotes.get('b').foodQuote,donorNext:q.get('a').foodQuote,donorWithoutFeedback:n.get('a').foodQuote,buyerNext:q.get('b').foodQuote,buyerWithoutFeedback:n.get('b').foodQuote}}))
})
test('no free food, no non-neighbor deliveries or illegal crossings; explicit capacity remains binding',()=>{
 for(const options of [{buyerGoods:0},{owners:['n','other',null]}]){
  const {world,ledger}=fixture(options)
  assert.equal(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.length,0)
 }
 const {world,ledger}=fixture({owners:['n','other',null]})
 world.internationalRelations=[{id:pair('n','other'),treatyId:'treaty:a-b'}]
 assert.ok(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.some(x=>x.informalTrade))
 world.entities.wars=[{pairId:pair('n','other'),status:'active'}]
 assert.equal(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.length,0)
 world.entities.wars=[];world.tiles[0].effectiveControllerId='other'
 assert.equal(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.length,0)
 const z=fixture();z.world.prototypeTransportLinks=[{id:pair('a','b'),a:'a',b:'b',capacity:2000000}]
 const x=planPrototypeBarter(z.world,z.ledger.snapshot(),2200).exchanges[0];assert.ok(x.food<=1000000)
 z.world.prototypeTransportLinks[0].capacity=0;assert.equal(planPrototypeBarter(z.world,z.ledger.snapshot(),2200).exchanges.length,0)
})
