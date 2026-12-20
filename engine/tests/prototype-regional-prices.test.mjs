import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {createLocalCommerceGate,localCaravanPaths,applyPrototypeCarrierHistory,validatePrototypeCarrierHistory} from '../../controller/prototype-local-commerce.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {regionalPriceAfter,createRegionalPriceQuotes,pricedFoodSettlement,commitRegionalPriceEvidence,validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
import {industrialProductionProposal} from '../src/engine/industrial-production-proposal.mjs'
const reserve=100*2200*360,buffer=Math.ceil(reserve*1.25),pair=(a,b)=>JSON.stringify([a,b].sort())
function fixture({mode='caravan',owners=[null,null,null,null],buyerGoods=0}={}){
 const tiles=[...'abcd'].map((id,i)=>({id,lat:0,lon:i*.1,neighbors:[...(i?['abcd'[i-1]]:[]),...(i<3?['abcd'[i+1]]:[])],legalOwnerId:owners[i],effectiveControllerId:owners[i],annualSocial:{government:{institutionTrust:owners[i]===null?.3:.8}}}))
 const world={year:1,tiles,entities:{nations:[...new Set(owners.filter(x=>x!==null))].map(id=>({id,status:'active'})),wars:[],institutions:tiles.map(t=>({kind:'prototype-community',tileId:t.id})),populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===30?100:0)}))},internationalRelations:[],prototypeCommunityTrade:true,prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100},...(mode==='legacy'?{}:{prototypeLocalCommerce:{mode,localTrust:.25,stateTrust:.5,maxHops:3}})}
 world.prototypeRegionalPrices={speed:.5,inventoryWeight:.2,transactionWeight:.15,minPrice:.125,maxPrice:8,serviceCostFactor:1,maxServiceGoods:8}
 for(const [i,t] of tiles.entries())t.regionalPriceEvidence={foodQuote:[.25,2,2,8][i]}
 const ledger=new ConservationLedger({population:new Map(tiles.map(t=>[t.id,100])),food:new Map([['a',buffer+10000000],['b',buffer],['c',buffer],['d',0]]),industrialInventory:new Map([...tiles.map(t=>['goods:'+t.id,t.id==='d'?buyerGoods:0]),['ore-stock:d',8]]),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map()})
 return {world,ledger}
}

test('regional quotes respond to scarcity and reserve stocks; actual exchange respects landed margin',()=>{
 const {world,ledger}=fixture(),p=world.prototypeRegionalPrices
 const quote=(demand,supply,inventorySignal)=>regionalPriceAfter({prior:1,demand,supply,inventorySignal},p)
 assert.ok(quote(100,10,1)>1);assert.ok(quote(100,200,-1)<1)
 const t=createRegionalPriceQuotes(world,ledger.snapshot(),2200)
 assert.ok(t.get('a').foodQuote<t.get('b').foodQuote&&t.get('b').foodQuote<t.get('d').foodQuote)
 const params={surplus:10000000,demand:10000000,capacity:10000000,availableGoods:8,feeGoods:4,baseLot:1000000,sellerPrice:.25,buyerPrice:8}
 assert.ok(pricedFoodSettlement(params).amount>0)
 assert.equal(pricedFoodSettlement({...params,availableGoods:4}).reason,'no-payment-goods')
 assert.equal(pricedFoodSettlement({...params,buyerPrice:.25}).reason,'no-price-margin')
})
test('a resource-rich food-poor tile buys food with actual production, intermediary fees rise with local prices',()=>{
 const {world,ledger}=fixture(),opening=ledger.snapshot()
 assert.equal(planPrototypeBarter(world,opening,2200).exchanges.length,0)
 const recipes=[{id:'refine-d',potential:8,facility:8,laborLimit:8,transportLimit:8,fundingLimit:8,inputs:[{id:'ore-stock:d',perBatch:1}],outputs:[{id:'goods:d',perBatch:1}]}]
 const production=industrialProductionProposal(opening,recipes)
 assert.equal(production.next.industrialInventory.get('ore-stock:d'),0)
 assert.equal(production.next.industrialInventory.get('goods:d'),8)
 const before=structuredClone(world),plan=planPrototypeBarter(world,production.next,2200)
 assert.deepEqual(plan,planPrototypeBarter(world,production.next,2200));assert.deepEqual(world,before)
 assert.equal(plan.exchanges.length,1);const x=plan.exchanges[0]
 assert.deepEqual(x.routeTileIds,['a','b','c','d']);assert.ok(x.food>1000000)
 assert.ok(x.carrierFees.every(f=>f.goods>1))
 const paid=x.goods+x.carrierFees.reduce((n,f)=>n+f.goods,0)
 assert.ok(paid<=8)
 ledger.commit('actual-production-and-purchase',[...production.operations,...plan.operations])
 const after=ledger.snapshot(),sum=m=>[...m.values()].reduce((n,v)=>n+v,0)
 assert.equal(sum(after.food),sum(opening.food));assert.equal(sum(after.inTransit),0)
 assert.equal(sum(after.industrialInventory),8);assert.equal(after.food.get('d'),x.food)
 assert.equal(after.industrialInventory.get('goods:d'),8-paid)
 world.year=2;commitRegionalPriceEvidence(world,plan.priceQuotes,plan.exchanges,recipes,production.results,after)
 applyPrototypeCarrierHistory(world,plan.exchanges);validatePrototypeCarrierHistory(world);validateRegionalPriceEvidence(world)
 assert.equal(world.tiles[3].regionalPriceEvidence.mineralGoodsProduced,8)
 assert.equal(world.tiles[3].regionalPriceEvidence.goodsSpentOnFood,paid)
 assert.equal(world.tiles[1].regionalPriceEvidence.goodsFromCarrierServices,x.carrierFees[0].goods)
 assert.ok(createRegionalPriceQuotes(world,after,2200).get('a').foodQuote>=createRegionalPriceQuotes(world,production.next,2200).get('a').foodQuote)
 assert.throws(()=>{const w=structuredClone(world);w.tiles[3].regionalPriceEvidence.goodsSpentOnFood++;validateRegionalPriceEvidence(w)},/mismatch/)
})
