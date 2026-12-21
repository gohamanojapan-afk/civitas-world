import test from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {beginPublicFinance,finishPublicFinance,applyPublicFinance,validatePublicFinance,treasuryId} from '../../controller/prototype-public-finance.mjs'
import {createCommerceHandling} from '../../controller/prototype-food-commerce.mjs'
import {localLaborBudget} from '../../controller/prototype-household-economy.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {merchantAccountId} from '../../controller/prototype-commodity-market.mjs'
const ids=['a','b','c','d']
const names=['a','b','c','d']
function fixture(){
 const tiles=ids.map((id,i)=>({id,areaKm2:100,lat:0,lon:i*.01,regionId:'r',neighbors:ids.filter((_,j)=>Math.abs(i-j)===1),legalOwnerId:i===3?'foreign':'home',effectiveControllerId:i===3?'foreign':'home',transportRiverIds:i<2?['nile']:[]}))
 const world={year:0,tiles,entities:{nations:[{id:'home',status:'active'},{id:'foreign',status:'active'}],treaties:[{parties:['home','foreign'],status:'active'}],populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:76},(_,i)=>i===30?10:0)}))},prototypePublicFinance:{taxRate:.1,grainTaxRate:.25},prototypeFoodCommerce:{perWorkingAgeKcal:1000,maxKcalPerGoods:100},prototypeHouseholdEconomy:{}}
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,10])),food:new Map([['a',100000],['b',0],['c',20000],['d',0]]),inTransit:new Map(ids.map(id=>['barter:'+id,0])),reserves:new Map(),industrialInventory:new Map([...ids.map(id=>['goods:'+id,id==='a'||id==='c'?10000:0]),...ids.map(id=>[treasuryId(id),0])]),accounts:new Map()})
 return {tiles,world,ledger}
}
test('river work is cheaper but every land and river leg shares the same worker budget',()=>{
 const {tiles,world}=fixture(),h=createCommerceHandling(world,{perWorkingAgeKcal:1000,distanceKmScale:100})
 assert.equal(h.routeLimit(['a','b']),100000)
 assert.equal(h.routeLimit(['b','c']),10000)
 assert.equal(h.routeLimit(['a','b','c']),9090)
 h.spend(['a','b'],50000)
 assert.equal(h.routeLimit(['b','c']),5000)
 const labor=localLaborBudget(world,world.entities.populationGroups,[{donor:'a',recipient:'b',food:50000}])
 assert.equal(labor.get('a').transport,5)
 assert.equal(labor.get('b').transport,5)
 assert.equal(labor.get('b').transportEffort,50000)
})
test('real tax, domestic grants and grain aid; treaty loans funded, occupation excluded',()=>{
 const {world,tiles,ledger}=fixture(),snap=ledger.snapshot(),food=new Map(snap.food),goods=new Map(snap.industrialInventory),operations=[]
 const reserveFor=()=>1000,predictedNeed=t=>Math.max(0,reserveFor(t)-food.get(t.id)),priceQuotes=new Map(ids.map(id=>[id,{foodQuote:1}]))
 const handling=createCommerceHandling(world,{perWorkingAgeKcal:1000,distanceKmScale:100})
 const remainingCapacity=(a,b)=>handling.routeLimit([a.id,b.id]),usedCapacity=new Map(),domesticLinks=new Map(tiles.map(t=>[t.id,t.neighbors.map(id=>tiles.find(x=>x.id===id)).filter(b=>b.legalOwnerId===t.legalOwnerId)]))
 const p=beginPublicFinance(world,{food,goods,operations,reserveFor,predictedNeed,priceQuotes,scale:100})
 assert.equal(p.rows.get('a').taxGoods,990);assert.equal(p.rows.get('b').grantReceived,1000)
 assert.equal(p.rows.get('b').taxGoods,0)
 assert.ok(p.rows.get('d').loanReceived>0)
 assert.equal(p.loans.length,1)
 finishPublicFinance(world,p,{food,goods,operations,reserveFor,predictedNeed,handling,remainingCapacity,usedCapacity,domesticLinks})
 assert.equal(p.rows.get('b').foodAid,1000)
 assert.equal(p.rows.get('d').foodAid,0)
 ledger.commit('public',operations);world.year++;applyPublicFinance(world,p);validatePublicFinance(world,ledger.snapshot())
 assert.equal(ledger.snapshot().food.get('b'),1000)
 const total=m=>[...m.values()].reduce((a,b)=>a+b,0)
 assert.equal(total(snap.food),total(ledger.snapshot().food))
 assert.equal(total(snap.industrialInventory),total(ledger.snapshot().industrialInventory))
 console.log(JSON.stringify({publicSupport:[...p.rows.values()],loans:p.loans,shipments:p.shipments}))
 const bad=structuredClone(world);bad.tiles[0].publicFinanceEvidence.treasuryClosing++;assert.throws(()=>validatePublicFinance(bad,ledger.snapshot()),/balance mismatch/)
 // Re-run the opening plan with an occupied tile: no tax or claim.
 tiles[0].effectiveControllerId='foreign'
 const p2=beginPublicFinance(world,{food:new Map(ledger.snapshot().food),goods:new Map(ledger.snapshot().industrialInventory),operations:[],reserveFor,predictedNeed:t=>0,priceQuotes,scale:100})
 assert.equal(p2.rows.get('a').authorityId,null);assert.equal(p2.rows.get('a').taxGoods,0)
})
test('integrated annual run and checkpoint, merchant accounts retained separately',()=>{
 const {tiles}=fixture()
 for(const t of tiles){t.legalOwnerId=null;t.effectiveControllerId=null;t.areaKm2=1000}
 const climates={a:{annualTemperatureC:12,annualPrecipitationMm:800},b:{annualTemperatureC:40,annualPrecipitationMm:1400},c:{annualTemperatureC:38,annualPrecipitationMm:1400},d:{annualTemperatureC:20,annualPrecipitationMm:800}}
 const earth={source:'public-controlled',tiles,regions:[{id:'r',tileIds:names}]}
 const runtime={tile:id=>({surfaceFractions:{landFraction:1},climate:climates[id]}),reference:{get:id=>({riverIds:id==='a'||id==='b'?['nile']:[]})}}
 const adapter={agriculturalInput:(id,s,f)=>({area:s.cultivatedKm2,fertility:s.fertility,potentialYield:f(null,{climate:climates[id]}).potentialYieldPerKm2,temperatureSuitability:1})}
 const geo={earth,runtime,adapter}
 let s=initializeScenarioState(geo,{activeTiles:4,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',productiveInvestment:true,initialAgeProfile:'founders20',initialPopulation:100,majorEvents:false,potentialYieldPerKm2:2e9,waterSupplyPolicy:'rain-only'})
 let margin=0,wages=0
 for(let i=0;i<12;i++){s=advanceScenarioState(s,geo,1);for(const t of s.world.tiles){margin+=t.tradeProductEvidence.merchantMargin;wages+=t.tradeProductEvidence.merchantWages}}
 const capital=ids.reduce((n,id)=>n+s.ledgerCheckpoint.state.industrialInventory.get(merchantAccountId(id)),0)
 assert.equal(capital,margin-wages);assert.ok(margin>0);assert.ok(wages>0)
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)
 console.log(JSON.stringify({annualIntegration:{year:s.world.year,margin,wages,capital}}))
})
