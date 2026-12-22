import test from 'node:test'
import assert from 'node:assert/strict'
import {createSectorProductionFixture,runSectorProductionFixture} from '../../controller/nile-sahara-sector-production-lab.mjs'
import {executeSectorProduction} from '../../controller/prototype-sector-production.mjs'
import {settleSectorLabor} from '../../controller/prototype-sector-labor.mjs'
const sum=(arr,key)=>arr.reduce((n,r)=>n+r[key],0)
const total=m=>[...m.values()].reduce((a,b)=>a+b,0)
const execute=(f,limits=new Map())=>executeSectorProduction(f.ledger,'post',f.posting,f.capacity,f.cohorts,f.recipes,limits)
const checkEscrow=s=>{for(const [id,n] of s.industrialInventory)if(id.startsWith('sector-'))assert.equal(n,0,id)}
test('95 days execute four sectors and atomically settle actual output and funded sales',()=>{
 const f=runSectorProductionFixture(),{rows,payroll}=f.result,s=f.closing
 assert.equal(sum(payroll.completed,'workedDays'),95)
 assert.equal(sum(rows,'completedLots'),11);assert.equal(sum(rows,'wages'),520)
 assert.equal(sum(rows,'revenue'),1330);assert.equal(sum(rows,'operatingExpense'),180);assert.equal(sum(rows,'cashMargin'),630)
 assert.equal(s.food.get('harvest-buyer-pickup'),8000000)
 assert.equal(s.food.get('farm'),195000000);assert.equal(s.food.get('farm-offered'),2000000)
 assert.equal(s.food.get('workers'),3000000);assert.equal(total(s.food),total(f.snapshot.food)+8000000);assert.equal(total(s.inTransit),0)
 assert.equal(s.reserves.get('ore'),6);assert.equal(s.industrialInventory.get('ore-buyer-pickup'),6)
 assert.equal(s.industrialInventory.get('tool-metal:industry'),4);assert.equal(s.industrialInventory.get('tool-buyer-pickup'),1)
 assert.equal(s.industrialInventory.get('goods:farm'),1100) // farm cash includes cargo owner payment
 assert.equal(s.industrialInventory.get('merchant-capital:industry'),520)
 assert.equal(total(s.industrialInventory),total(f.snapshot.industrialInventory)-120+6-2+1)
 assert.deepEqual(s.population,f.snapshot.population);checkEscrow(s)
 assert.deepEqual(runSectorProductionFixture().closing,s)
})
test('failed sales leave produced stock and paid wages, with buyer money refunded',()=>{
 const f=runSectorProductionFixture({saleLimits:new Map([['harvest',2],['smith',0],['extract',1]])}),s=f.closing
 assert.equal(sum(f.result.rows,'wages'),520)
 assert.equal(s.food.get('harvest-stock'),4000000);assert.equal(s.food.get('harvest-buyer-pickup'),4000000)
 assert.equal(s.industrialInventory.get('tool-output'),1);assert.equal(s.industrialInventory.get('tool-buyer-pickup'),0)
 assert.equal(s.industrialInventory.get('ore-output'),4);assert.equal(s.reserves.get('ore'),6)
 assert.equal(f.result.rows.find(r=>r.id==='smith').cashMargin,-60)
 assert.equal(sum(f.result.rows,'unsoldBuyerRefund'),680)
 assert.equal(sum(f.result.rows,'revenue'),650);checkEscrow(s)
})
test('rejected freight is not dispatched and no fictitious wage/seller payment occurs',()=>{
 const f=runSectorProductionFixture({saleLimits:new Map([['freight',0]])}),s=f.closing
 assert.equal(s.food.get('farm-offered'),5000000);assert.equal(s.food.get('workers'),0)
 assert.equal(s.industrialInventory.get('merchant-capital:industry'),400)
 assert.equal(f.result.rows.find(r=>r.id==='freight').wages,0)
 assert.equal(s.industrialInventory.get('worker-pay:industry'),0);checkEscrow(s)
})
test('ample labor completes all previously funded lots',()=>{
 const f=runSectorProductionFixture({workerDays:60})
 assert.equal(sum(f.result.rows,'completedLots'),12);assert.equal(sum(f.result.rows,'wages'),570)
 assert.equal(f.closing.industrialInventory.get('tool-buyer-pickup'),2);checkEscrow(f.closing)
})
test('no labor refunds all reservations; all physical balances unchanged',()=>{
 const f=createSectorProductionFixture()
 for(const c of f.cohorts)c.committedDays=c.workers*c.daysPerWorker
 const r=execute(f);assert.equal(sum(r.rows,'wages'),0);assert.deepEqual(f.ledger.snapshot(),f.snapshot)
})
test('invalid recipe or stale stock cannot partially settle payroll or physical outputs',()=>{
 for(const mutate of [
  f=>f.recipes.delete('smith'),
  f=>f.recipes.get('smith').stock='goods:farm',
  f=>f.recipes.get('extract').stock='tool-metal:industry',
  f=>f.recipes.get('freight').stock='farm',
  f=>f.recipes.get('freight').seller='ore-output',
  f=>f.recipes.get('harvest').outputPerLot=Number.MAX_SAFE_INTEGER,
  f=>f.recipes.get('freight').transit='harvest-handover',
  f=>f.capacity.set('route',1),
  f=>f.ledger.commit('stale',[{kind:'extractResource',source:'ore',amount:1}])
 ]){
  const f=createSectorProductionFixture();mutate(f);const before=f.ledger.checkpoint()
  assert.throws(()=>execute(f));assert.deepEqual(f.ledger.checkpoint(),before)
 }
})
test('settlement cannot replay or be paid again using payroll-only path',()=>{
 const f=createSectorProductionFixture();execute(f);const before=f.ledger.checkpoint()
 assert.throws(()=>execute(f),/settled/)
 assert.throws(()=>settleSectorLabor(f.ledger,'post',f.posting,f.capacity,f.cohorts,new Map()),/settled/)
 assert.deepEqual(f.ledger.checkpoint(),before)
})
test('ledger failure on final physical operation leaves every previous payment untouched',()=>{
 const f=createSectorProductionFixture()
 // Positive initial output stock, then a valid large output would overflow
 // the ledger balance only on application, after payroll operations are staged.
 f.ledger.commit('fill',[{kind:'industrialStockFlow',source:'tool-output',produced:Number.MAX_SAFE_INTEGER,consumed:0,discarded:0}])
 const before=f.ledger.checkpoint();assert.throws(()=>execute(f));assert.deepEqual(f.ledger.checkpoint(),before)
})
