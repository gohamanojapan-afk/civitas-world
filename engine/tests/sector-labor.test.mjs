import test from 'node:test'
import assert from 'node:assert/strict'
import {spareWorkerDays,feasibleWorkLots} from '../src/models/worker-day-budget.mjs'
import {createSectorLaborFixture,runSectorLaborFixture} from '../../controller/nile-sahara-sector-labor-lab.mjs'
import {planSectorLabor,settleSectorLabor} from '../../controller/prototype-sector-labor.mjs'
const match=f=>planSectorLabor(f.ledger,'post',f.posting,f.capacity,f.cohorts)
const settle=(f,completed=new Map())=>settleSectorLabor(f.ledger,'post',f.posting,f.capacity,f.cohorts,completed)
const sum=(arr,k)=>arr.reduce((a,b)=>a+b[k],0)
test('person-day arithmetic protects existing commitments and whole lots',()=>{
 assert.equal(spareWorkerDays({workers:4,daysPerWorker:10,committedDays:13}),27)
 assert.equal(feasibleWorkLots({remainingDays:27,daysPerLot:10,wantedLots:4}),2)
 assert.throws(()=>spareWorkerDays({workers:1,daysPerWorker:10,committedDays:11}))
})
test('limited labor competes across industries, local duties retained, wages conserved',()=>{
 const f=runSectorLaborFixture(),r=f.result
 assert.deepEqual(Object.fromEntries(r.orders.map(o=>[o.sector,o.matchedLots])),{mine:3,transport:3,farm:4,craft:1})
 assert.equal(sum(r.completed,'workedDays'),95);assert.equal(sum(r.completed,'paidWages'),520)
 assert.equal(sum(r.settlements,'employerRefund'),60);assert.equal(sum(r.settlements,'buyerRefund'),160)
 assert.equal(sum(r.settlements,'buyerHeld'),1330);assert.equal(sum(r.settlements,'operatingHeld'),180)
 assert.equal(sum(r.cohorts,'remaining'),0)
 const s=f.closing
 for(const k of ['population','food','reserves','inTransit','accounts'])assert.deepEqual(s[k],f.snapshot[k])
 const total=m=>[...m.values()].reduce((a,b)=>a+b,0)
 assert.equal(total(s.industrialInventory),total(f.snapshot.industrialInventory))
 assert.equal(s.industrialInventory.get('worker-pay:workers'),280)
 assert.equal(s.industrialInventory.get('worker-pay:farm'),150)
 assert.equal(s.industrialInventory.get('worker-pay:industry'),90)
 assert.equal(s.industrialInventory.get('sector-payroll:smith'),10)
 assert.equal(s.industrialInventory.get('sector-buyer:smith'),160)
 for(const c of r.cohorts)assert.equal(c.committedDays+c.contractedDays+c.remaining,c.workers*c.daysPerWorker)
})
test('abundant labor fills every funded lot',()=>{
 const r=runSectorLaborFixture({workerDays:60}).result
 assert.equal(sum(r.completed,'workedDays'),105);assert.equal(sum(r.completed,'paidWages'),570)
 assert.equal(sum(r.settlements,'cancelledLots'),0)
})
test('matching is deterministic; no wages until explicit completion',()=>{
 const f=createSectorLaborFixture(),before=f.ledger.checkpoint(),a=match(f)
 f.cohorts.reverse();assert.deepEqual(match(f),a);assert.deepEqual(f.ledger.checkpoint(),before)
})
test('no completed work refunds entire posting; no wages and no second settlement',()=>{
 const f=createSectorLaborFixture(),r=settle(f)
 assert.equal(sum(r.completed,'paidWages'),0);assert.deepEqual(f.ledger.snapshot(),f.snapshot)
 assert.throws(()=>settle(f),/already settled/)
})
test('partial completion pays only completed lots, releases their unused counterparties',()=>{
 const f=createSectorLaborFixture(),c=match(f).contracts.find(c=>c.sector==='mine')
 const r=settle(f,new Map([[c.id,1]]))
 assert.equal(sum(r.completed,'paidWages'),60)
 assert.equal(sum(r.settlements,'cancelledLots'),11)
 assert.equal(r.retainedClaims.get(JSON.stringify(['reserves','ore'])),2)
 assert.equal(r.remainingResources.get(JSON.stringify(['reserves','ore'])),10)
 assert.equal(f.ledger.snapshot().industrialInventory.get('sector-payroll:extract'),10)
 assert.equal(f.ledger.snapshot().industrialInventory.get('sector-buyer:extract'),140)
})
test('reservation wage and site restrictions exclude unaffordable or inaccessible work',()=>{
 const f=createSectorLaborFixture();f.cohorts[1].minimumWage=6;f.cohorts[1].sites=['mine']
 const r=match(f)
 assert.deepEqual(r.contracts.filter(c=>c.home==='workers').map(c=>c.sector),['mine'])
 assert.equal(r.orders.find(o=>o.sector==='craft').matchedLots,0)
})
test('zero spare labor cannot work and self-payment excluded',()=>{
 const f=createSectorLaborFixture()
 for(const c of f.cohorts)c.committedDays=c.workers*c.daysPerWorker
 assert.equal(match(f).contracts.length,0)
 f.cohorts[0].committedDays=0;f.cohorts[0].payAccount='goods:farm'
 assert.equal(match(f).contracts.length,0)
})
test('duplicate home/account, excess cohort population or illegal committed days rejected',()=>{
 for(const edit of [f=>f.cohorts.push({...f.cohorts[0]}),f=>f.cohorts[1].payAccount=f.cohorts[0].payAccount,f=>f.cohorts[1].workers=21,f=>f.cohorts[1].committedDays=71,f=>f.cohorts[1].daysPerWorker=91]){
  const f=createSectorLaborFixture();edit(f);assert.throws(()=>match(f))
 }
})
test('invalid completion, stale resource, journal mismatch, or escrow changes are atomic',()=>{
 for(const edit of [f=>new Map([['unknown',1]]),f=>new Map([[match(f).contracts[0].id,100]]),f=>{f.capacity.set('mine',2);return new Map()},f=>{f.posting.orders[0].buyer='goods:workers';return new Map()},f=>{f.ledger.commit('debit',[{kind:'moveIndustrialStock',from:'sector-payroll:smith',to:'goods:industry',amount:1}]);return new Map()}]){
  const f=createSectorLaborFixture(),req=edit(f),before=f.ledger.checkpoint()
  assert.throws(()=>settle(f,req));assert.deepEqual(f.ledger.checkpoint(),before)
 }
})
