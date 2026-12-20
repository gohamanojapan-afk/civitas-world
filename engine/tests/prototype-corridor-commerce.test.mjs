import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {corridorSettlement,corridorCandidates,corridorFreightQuotes,terrainDifficulty,freightFundAllocation,roadFundId} from '../../controller/prototype-corridor-commerce.mjs'
import {planPrototypeInvestment,applyPrototypeInvestment} from '../../controller/prototype-investment.mjs'
import {commitRegionalPriceEvidence,validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
const reserve=100*2200*360,pair=(a,b)=>JSON.stringify([a,b].sort())
const total=m=>[...m.values()].reduce((n,v)=>n+v,0)
function fixture(){
 const tiles=[...'abcd'].map((id,i)=>({id,lat:0,lon:i*.1,neighbors:[...(i?['abcd'[i-1]]:[]),...(i<3?['abcd'[i+1]]:[])],legalOwnerId:null,effectiveControllerId:null,annualSocial:{government:{institutionTrust:.8}},infrastructureCondition:.5,corridorTerrainDifficulty:[1,1,4,1][i],regionalPriceEvidence:{foodQuote:[.4,.8,1.7,5][i]},annualFoodEvidence:{year:1,openingPopulation:100,harvest:i===0?Math.ceil(reserve/.85):0}}))
 const world={year:1,tiles,entities:{nations:[],wars:[],institutions:[],populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===30?100:0)}))},internationalRelations:[],prototypeCommunityTrade:true,prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100},prototypeRegionalPrices:{speed:.5,inventoryWeight:.2,transactionWeight:.15,minPrice:.125,maxPrice:8,serviceCostFactor:1,maxServiceGoods:8},prototypeInformalTrade:{protectedShare:.25,handlingShare:.5,transportRate:.1,priceFeedback:.3,frontierTrust:.25},prototypeCorridorTrade:{maxHops:4,freightRate:.1,roadShare:.2},prototypeInvestment:true,prototypeTransportLinks:['ab','bc','cd'].map((s,i)=>({id:pair(...s),a:s[0],b:s[1],capacity:i===2?5000000:12000000}))}
 const ledger=new ConservationLedger({population:new Map(tiles.map(t=>[t.id,100])),food:new Map([['a',reserve*1.5],['b',0],['c',0],['d',0]]),industrialInventory:new Map([...tiles.map(t=>['goods:'+t.id,t.id==='d'?60:0]),...tiles.map(t=>[roadFundId(t.id),0])]),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map()})
 return {world,ledger}
}
test('local spread chooses cheapest feasible seller and highest net buyer; terrain and roads price freight',()=>{
 const ids=['a','b','c','d','e'],tiles=ids.map((id,i)=>({id,lat:0,lon:id==='b'?0:(i+1)*.001,legalOwnerId:null,infrastructureCondition:.5,corridorTerrainDifficulty:1}))
 const by=new Map(tiles.map(t=>[t.id,t])),links=new Map([['b',new Set(['a','c','d','e'])],...['a','c','d','e'].map(id=>[id,new Set(['b'])])]),quotes=new Map(ids.map((id,i)=>[id,{foodQuote:[.3,1,1.2,7,6][i]}])),settings={maxHops:2,freightRate:.1,roadShare:.2}
 const paths=corridorCandidates({world:{tiles},by,links,quotes,settings,remainingCapacity:()=>10000000,hasSupply:t=>['a','c'].includes(t.id)?10000000:0,hasDemand:t=>['d','e'].includes(t.id)?10000000:0,goodsAvailable:()=>20,distanceScale:100})
 assert.deepEqual(paths[0].path,['a','b','d'])
 const freight=()=>corridorFreightQuotes(['a','b','d'],by,quotes,settings,100)[0].quote
 const ordinary=freight();by.get('b').corridorTerrainDifficulty=terrainDifficulty(0,1000);assert.ok(freight()>ordinary)
 const poor=freight();by.get('b').infrastructureCondition=1;assert.ok(freight()<poor)
 assert.equal(freightFundAllocation(4,1,.2).roadGoods,1);assert.equal(freightFundAllocation(5,1,.2).roadGoods,0)
 assert.equal(corridorSettlement({surplus:10,demand:10,capacity:10,availableGoods:1,baseLot:1,sourcePrice:1,buyerPrice:2,freight:[{tileId:'b',quote:1}]}),null)
})
test('an actual chain pays each non-farming middle community, earns arbitrage, buys sustenance and consumes reserved road goods',()=>{
 const {world,ledger}=fixture(),opening=ledger.snapshot(),control=structuredClone(world);delete control.prototypeCorridorTrade
 assert.equal(planPrototypeBarter(control,opening,2200).exchanges.length,0)
 const audit=createBarterAudit(),before=structuredClone(world),p=planPrototypeBarter(world,opening,2200,audit)
 assert.deepEqual(p,planPrototypeBarter(world,opening,2200));assert.deepEqual(world,before)
 const x=p.exchanges.find(e=>e.corridorTrade);assert.ok(x);assert.deepEqual(x.routeTileIds,['a','b','c','d'])
 assert.ok(x.food>0&&x.food<=3125000);assert.ok(x.corridorReceipts.every(r=>r.freightGoods>0))
 const [b,c]=x.corridorReceipts;assert.ok(c.freightGoods>b.freightGoods&&c.roadGoods>0);assert.ok(b.marginGoods+c.marginGoods>0)
 assert.equal(x.buyerGoods,x.goods+x.corridorReceipts.reduce((n,r)=>n+r.freightGoods+r.marginGoods,0))
 assert.ok(x.buyerGoods<=60&&x.buyerGoods*1000000/x.food<=p.priceQuotes.get('d').foodQuote)
 assert.equal(audit.corridor.settled,1)
 const subsistence=p.exchanges.find(e=>e.informalTrade&&e.recipient==='b');assert.ok(subsistence,'newly earned goods purchase food')
 ledger.commit('relay-delivery',p.operations);const after=ledger.snapshot()
 assert.equal(total(after.food),total(opening.food));assert.equal(total(after.industrialInventory),total(opening.industrialInventory));assert.equal(total(after.inTransit),0)
 assert.equal(after.food.get('d'),x.food);assert.equal(after.food.get('b'),subsistence.food)
 assert.equal(after.industrialInventory.get(roadFundId('c')),c.roadGoods)
 const inv=planPrototypeInvestment(world,after),without=structuredClone(after);without.industrialInventory.set(roadFundId('c'),0);const ordinary=planPrototypeInvestment(world,without)
 assert.equal(inv.corridorRoadSpend.get('c'),c.roadGoods);assert.ok(inv.infrastructure.get('c')>=ordinary.infrastructure.get('c'))
 ledger.commit('funded-investment',inv.operations);const closed=ledger.snapshot()
 assert.equal(total(after.industrialInventory)-total(closed.industrialInventory),inv.operations.reduce((n,o)=>n+o.consumed,0))
 world.year=2;commitRegionalPriceEvidence(world,p.priceQuotes,p.exchanges,[],[],closed,inv.corridorRoadSpend);applyPrototypeInvestment(world,inv)
 assert.equal(world.tiles[2].regionalPriceEvidence.corridorRoadInvestmentGoods,c.roadGoods)
 validateRegionalPriceEvidence(world,closed)
 assert.throws(()=>{const w=structuredClone(world);w.tiles[2].regionalPriceEvidence.corridorRoadFundsAdded++;validateRegionalPriceEvidence(w,closed)},/corridor allocation/)
 console.log(JSON.stringify({corridorFixture:{shipment:x.food,goodsToProducer:x.goods,totalBuyerPayment:x.buyerGoods,middleReceipts:x.corridorReceipts,subsistenceFood:subsistence.food,roadCondition:world.tiles[2].infrastructureCondition,withoutFund:ordinary.infrastructure.get('c')}}))
})
test('no corridor may use absent capacity, unattached land or multiple sovereigns without transit authorization',()=>{
 const {world,ledger}=fixture()
 const z=structuredClone(world);z.prototypeTransportLinks[2].capacity=0
 assert.ok(!planPrototypeBarter(z,ledger.snapshot(),2200).exchanges.some(x=>x.corridorTrade))
 const occupied=structuredClone(world);occupied.tiles[1].effectiveControllerId='occupier'
 assert.ok(!planPrototypeBarter(occupied,ledger.snapshot(),2200).exchanges.some(x=>x.corridorTrade))
 const unpaid=ledger.snapshot();unpaid.industrialInventory.set('goods:d',0)
 assert.ok(!planPrototypeBarter(world,unpaid,2200).exchanges.some(x=>x.corridorTrade))
})
