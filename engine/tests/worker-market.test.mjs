import {test} from 'node:test'
import assert from 'node:assert/strict'
import {serviceWageBid,serviceWageCost,fundedServiceDays,workerSavingsDeposit,validateWorkerMarket} from '../../controller/prototype-worker-market.mjs'
import {validateQuarterlyWork,planQuarterlyWork} from '../../controller/prototype-quarterly-work.mjs'
import {localLaborBudget} from '../../controller/prototype-household-economy.mjs'
import {runWorkerMarketExperiment} from '../../controller/economics-lab.mjs'
const w={prototypeGoodsScale:100,prototypeHouseholdEconomy:{serviceGoodsPerDay:.1}}
test('competitive wage quote obeys capped scarcity premium and real budget',()=>{
 assert.equal(serviceWageBid(45,90),15000);assert.equal(serviceWageBid(900,90),30000)
 assert.equal(serviceWageCost(w,90,15000),1350)
 assert.equal(fundedServiceDays(w,90,100,15000),6)
 assert.equal(fundedServiceDays(w,90,0,15000),0)
})
test('worker savings require actual disposable wages and food security',()=>{
 const base={wages:1000,liquid:600,reserve:200,unmet:0,foodPaid:300,goodsUse:100}
 assert.equal(workerSavingsDeposit(base),400)
 for(const change of [{unmet:1},{wages:0},{foodPaid:1000},{liquid:200}])assert.equal(workerSavingsDeposit({...base,...change}),0)
})
test('competitively hired wages cannot be forged in checkpoint, cohort savings match actual stock',()=>{
 runWorkerMarketExperiment({years:2,onFinalState:s=>{
  if(s.world.prototypeWorkerMarket?.maxPremiumBps!==20000)return
  const {world,ledgerCheckpoint:{state}}=s
  validateQuarterlyWork(world,state,'quarterly');validateWorkerMarket(world,state,'competitive')
  const x=world.quarterlyWorkContracts[0];x.wage++;assert.throws(()=>validateQuarterlyWork(world,state,'quarterly'),/quarterly work contract/);x.wage--
  const t=world.tiles.find(t=>t.id==='B');t.workerSavingsEvidence.closing++
  assert.throws(()=>validateWorkerMarket(world,state,'competitive'),/worker savings evidence/)
 }})
})
test('competitive service hiring requires money and permitted route',()=>{
 runWorkerMarketExperiment({years:1,onFinalState:s=>{
  if(s.world.prototypeWorkerMarket?.maxPremiumBps!==20000)return
  const w=s.world,original=s.ledgerCheckpoint.state,opening={operations:[],priceQuotes:new Map(w.tiles.map(t=>[t.id,{foodQuote:1}]))}
  const plan=state=>planQuarterlyWork(w,state,opening,null,localLaborBudget(w,w.entities.populationGroups,[]),2200)
  const free=plan(original);assert.ok(free.contracts.length>0)
  const noFunds=structuredClone(original);for(const t of w.tiles)noFunds.industrialInventory.set('goods:'+t.id,0)
  assert.equal(plan(noFunds).contracts.length,0)
  w.tiles.find(t=>t.id==='B').effectiveControllerId='closed';assert.equal(plan(original).contracts.length,0)
 }})
})
