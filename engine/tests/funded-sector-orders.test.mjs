import test from 'node:test'
import assert from 'node:assert/strict'
import {fundedJobLotLimit} from '../src/models/funded-job-lots.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {sectorOrderAccounts,planFundedSectorOrders,commitFundedSectorOrders,refundUnfilledSectorOrders} from '../../controller/prototype-funded-sector-orders.mjs'
import {createSectorOrderFixture,runSectorOrderFixture} from '../../controller/nile-sahara-sector-order-lab.mjs'
const plan=f=>planFundedSectorOrders(f.snapshot,f)
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0)
test('integer lot limits respect funding and physical capacity',()=>{
 const args={requestedLots:10,employerBudget:100,buyerBudget:70,employerCostPerLot:20,buyerCostPerLot:30,resourceLimits:[8,4]}
 assert.equal(fundedJobLotLimit(args),2)
 assert.equal(fundedJobLotLimit({...args,resourceLimits:[0]}),0)
 assert.throws(()=>fundedJobLotLimit({...args,buyerCostPerLot:0}))
})
test('four sectors post funded requests; only deposits move; cancellation restores opening world',()=>{
 const {plan:p,snapshot,posted,refunded}=runSectorOrderFixture()
 assert.deepEqual(Object.fromEntries(p.orders.map(r=>[r.sector,r.lots])),{craft:2,transport:3,mine:3,farm:4})
 for(const [key,n] of Object.entries({lots:12,workDays:105,wageGoods:570,operatingGoods:190,employerGoods:760,buyerGoods:1490,expectedMargin:730}))assert.equal(sum(p.orders,key),n,key)
 assert.equal(sum([...posted.industrialInventory.values()].map(n=>({n})),'n'),sum([...snapshot.industrialInventory.values()].map(n=>({n})),'n'))
 for(const k of ['food','population','reserves','inTransit','accounts'])assert.deepEqual(posted[k],snapshot[k])
 assert.deepEqual(posted,p.next);assert.deepEqual(refunded,snapshot)
 assert.deepEqual(runSectorOrderFixture().plan,p)
})
for(const [name,edit,id,reason] of [
 ['unfunded buyer',f=>f.snapshot.industrialInventory.set('goods:workers',0),'freight','buyer-unfunded'],
 ['unfunded employer',f=>f.snapshot.industrialInventory.set('goods:mine',0),'extract','employer-unfunded'],
 ['no ore',f=>f.snapshot.reserves.set('ore',0),'extract','physical-limit'],
 ['no smith material',f=>f.snapshot.industrialInventory.set('tool-metal:industry',0),'smith','physical-limit'],
 ['no cargo',f=>f.snapshot.food.set('farm',0),'freight','physical-limit'],
 ['no water',f=>f.capacity.set('water',0),'harvest','physical-limit'],
 ['no route room',f=>f.capacity.set('route',0),'freight','physical-limit'],
 ['protected funds',f=>f.protectedGoods.set('merchant-capital:industry',400),'freight','employer-unfunded'],
 ['break-even',f=>f.requests.find(r=>r.id==='freight').buyerGoodsPerLot=50,'freight','nonpositive-margin']
]){
 test(name,()=>{const f=createSectorOrderFixture();edit(f);assert.equal(plan(f).rejected.find(r=>r.id===id)?.reason,reason)})
}
test('competing orders share funding, inputs and physical slots; input order does not matter',()=>{
 const f=createSectorOrderFixture(),original=f.requests[0]
 f.requests.push({...original,id:'harvest2',buyerGoodsPerLot:125})
 for(const [k,v] of sectorOrderAccounts(['harvest2']))f.snapshot.industrialInventory.set(k,v)
 let p=plan(f);assert.equal(p.orders.find(r=>r.id==='harvest2').lots,4);assert.equal(p.orders.some(r=>r.id==='harvest'),false)
 f.requests.reverse();assert.deepEqual(plan(f).orders,p.orders)
 f.capacity.set('water',10);f.capacity.set('land',10);f.protectedGoods.set('goods:farm',610)
 p=plan(f);assert.equal(sum(p.orders.filter(r=>r.sector==='farm'),'lots'),1)
})
test('stale funding, material or capacity invalidates posting atomically',()=>{
 for(const kind of ['funds','material','capacity']){
  const f=createSectorOrderFixture(),p=plan(f),l=new ConservationLedger(f.snapshot)
  if(kind==='funds')l.commit('change',[{kind:'moveIndustrialStock',from:'goods:farm',to:'goods:mine',amount:1}])
  if(kind==='material')l.commit('change',[{kind:'industrialStockFlow',source:'tool-metal:industry',produced:0,consumed:1,discarded:0}])
  if(kind==='capacity')f.capacity.set('land',5)
  const old=l.checkpoint();assert.throws(()=>commitFundedSectorOrders(l,'post',p,f.capacity),/changed/);assert.deepEqual(l.checkpoint(),old)
 }
})
test('posting replay is idempotent; refund uses original depositors and cannot repeat',()=>{
 const f=createSectorOrderFixture(),p=plan(f),l=new ConservationLedger(f.snapshot)
 assert.equal(commitFundedSectorOrders(l,'post',p,f.capacity).duplicate,false)
 assert.equal(commitFundedSectorOrders(l,'post',p,f.capacity).duplicate,true)
 assert.throws(()=>refundUnfilledSectorOrders(l,'fake'),/unknown/)
 const ops=refundUnfilledSectorOrders(l,'post')
 l.commit('cancel',ops);assert.equal(l.commit('cancel',ops).duplicate,true)
 assert.throws(()=>refundUnfilledSectorOrders(l,'post'),/intact/)
 assert.deepEqual(l.snapshot(),f.snapshot)
})
test('invalid requests and missing accounts cannot invent resources',()=>{
 for(const edit of [f=>f.requests.push(f.requests[0]),f=>f.requests[1].claims.pop(),f=>f.requests[0].claims=[],f=>f.requests[0].employer='absent',f=>f.requests[0].employer='sector-payroll:old',f=>f.requests[2].claims[1].id='goods:farm',f=>f.requests[0].workDaysPerLot=-1]){
  const f=createSectorOrderFixture();edit(f);assert.throws(()=>plan(f))
 }
})
