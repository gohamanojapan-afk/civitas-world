import test from 'node:test'
import assert from 'node:assert/strict'
import {inventoryDemand,demandedWholeLots} from '../src/models/sector-demand.mjs'
import {createSectorOpportunityFixture,runSectorOpportunityFixture} from '../../controller/nile-sahara-sector-opportunity-lab.mjs'
import {planSectorOpportunities} from '../../controller/prototype-sector-opportunities.mjs'
import {commitFundedSectorOrders,sectorOrderAccounts} from '../../controller/prototype-funded-sector-orders.mjs'
import {executeSectorProduction} from '../../controller/prototype-sector-production.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const generate=f=>planSectorOpportunities(f.snapshot,f)
const freight=f=>f.opportunities.find(o=>o.id==='freight')
const countLots=(plan,id)=>plan.orders.find(o=>o.id===id)?.lots??0
test('inventory shortage and whole units are bounded, no demand below target',()=>{
 assert.deepEqual(inventoryDemand({targetUnits:10,openingUnits:3,availableExistingUnits:2}),{gap:7,newProductionGap:5})
 assert.deepEqual(inventoryDemand({targetUnits:10,openingUnits:15}),{gap:0,newProductionGap:0})
 assert.equal(demandedWholeLots(4320000,1000000),4)
 assert.throws(()=>demandedWholeLots(1,0))
})
test('no fixed requested lots: four sector orders emerge from stock gaps',()=>{
 const f=runSectorOpportunityFixture()
 assert.equal(f.opportunities.some(o=>Object.hasOwn(o,'requestedLots')),false)
 assert.deepEqual(Object.fromEntries(f.posting.orders.map(o=>[o.id,o.lots])),{smith:2,freight:3,extract:3,harvest:4})
 assert.equal(f.closing.food.get('workers'),3000000)
 assert.equal(f.result.rows.reduce((n,r)=>n+r.wages,0),520)
 assert.equal(f.generated.demandRows.find(d=>d.id==='need:freight').gap,4320000)
 assert.equal(f.posting.demandRemaining.get('need:freight'),1320000)
})
for(const [label,change,why,lots] of [
 ['stock target satisfied',f=>f.snapshot.food.set('workers',4320000),'no-whole-lot-demand',0],
 ['buyer cash absent',f=>f.snapshot.industrialInventory.set('goods:workers',0),'buyer-unfunded',0],
 ['buyer price too low',f=>freight(f).bidGoodsPerLot=89,'bid-below-ask',0],
 ['market blocked',f=>freight(f).admitted=false,'market-inaccessible',0],
 ['route absent',f=>f.capacity.set('route',0),'physical-limit',0],
 ['employer funds absent',f=>f.snapshot.industrialInventory.set('merchant-capital:industry',0),'employer-unfunded',0],
 ['one lot cargo',f=>f.snapshot.food.set('farm-offered',1000000),null,1],
 ['partial buyer cash',f=>f.snapshot.industrialInventory.set('goods:workers',179),null,1],
 ['already stocked',f=>f.snapshot.food.set('workers',3320000),null,1],
]){
 test(label,()=>{
  const f=runSectorOpportunityFixture({change});assert.equal(countLots(f.posting,'freight'),lots)
  assert.equal(f.closing.food.get('workers'),f.snapshot.food.get('workers')+lots*1000000)
  if(why)assert.equal(f.generated.diagnostics.find(d=>d.id==='freight').reason??f.posting.rejected.find(d=>d.id==='freight').reason,why)
 })
}
test('existing output reduces new production demand, does not create a sale',()=>{
 const f=runSectorOpportunityFixture({change:f=>f.snapshot.industrialInventory.set('tool-output',2)})
 assert.equal(countLots(f.posting,'smith'),0)
 assert.equal(f.closing.industrialInventory.get('tool-output'),2)
 assert.equal(f.closing.industrialInventory.get('tool-buyer-pickup'),0)
})
function addRival(f){
 const o=freight(f)
 f.snapshot.industrialInventory.set('rival-merchant',400)
 for(const [k,v] of sectorOrderAccounts(['freight2']))f.snapshot.industrialInventory.set(k,v)
 f.snapshot.food.set('rival-offered',3000000);f.snapshot.inTransit.set('rival-transit',0);f.capacity.set('rival-route',3000000)
 f.opportunities.push({...o,id:'freight2',employer:'rival-merchant',askGoodsPerLot:85,claims:[{pool:'capacity',id:'rival-route',perLot:1000000},{pool:'food',id:'rival-offered',perLot:1000000}]})
 f.recipes.set('freight2',{...f.recipes.get('freight'),stock:'rival-offered',transit:'rival-transit'})
}
test('rivals share demand; two suppliers can deliver to the same buyer inventory',()=>{
 const f=runSectorOpportunityFixture({workerDays:60,change:addRival})
 assert.equal(countLots(f.posting,'freight'),3);assert.equal(countLots(f.posting,'freight2'),1)
 assert.equal(f.posting.demandRemaining.get('need:freight'),320000)
 assert.equal(f.closing.food.get('workers'),4000000)
 assert.equal(f.result.rows.filter(r=>r.sector==='transport').reduce((n,r)=>n+r.deliveredQuantity,0),4000000)
})
test('unfunded first rival does not consume demand; deterministic order',()=>{
 const f=createSectorOpportunityFixture();addRival(f);f.snapshot.industrialInventory.set('merchant-capital:industry',0)
 const a=generate(f);f.opportunities.reverse();f.demands.reverse();const b=generate(f)
 assert.deepEqual(a.posting.orders,b.posting.orders)
 assert.equal(countLots(a.posting,'freight'),0);assert.equal(countLots(a.posting,'freight2'),3)
})
test('buyer stock changed before or after posting invalidates transaction',()=>{
 for(const after of [false,true]){
  const f=createSectorOpportunityFixture(),p=generate(f).posting,l=new ConservationLedger(f.snapshot)
  if(after)commitFundedSectorOrders(l,'post',p,f.capacity)
  l.commit('outside',[{kind:'recordHarvest',source:'workers',amount:1}]);const old=l.checkpoint()
  assert.throws(()=>after?executeSectorProduction(l,'post',p,f.capacity,f.cohorts,f.recipes):commitFundedSectorOrders(l,'post',p,f.capacity),/market inventory changed/)
  assert.deepEqual(l.checkpoint(),old)
 }
})
test('no demand in all markets leaves original world unchanged',()=>{
 const f=runSectorOpportunityFixture({change:f=>{for(const d of f.demands)d.targetUnits=0}})
 assert.equal(f.posting.orders.length,0);assert.equal(f.result,null);assert.deepEqual(f.closing,f.snapshot)
})
test('duplicate demand stock, fixed requested lots or invalid recipe rejected',()=>{
 for(const edit of [f=>f.demands.push({...f.demands[0],id:'duplicate'}),f=>freight(f).requestedLots=10,f=>f.recipes.get('freight').buyerStock='farm']){
  const f=createSectorOpportunityFixture();edit(f);assert.throws(()=>generate(f))
 }
})
test('production recipe cannot change the reserved output quantity',()=>{
 const f=createSectorOpportunityFixture(),p=generate(f).posting,l=new ConservationLedger(f.snapshot)
 commitFundedSectorOrders(l,'post',p,f.capacity);f.recipes.get('harvest').outputPerLot=3000000
 const old=l.checkpoint();assert.throws(()=>executeSectorProduction(l,'post',p,f.capacity,f.cohorts,f.recipes),/reserved purchase demand/);assert.deepEqual(l.checkpoint(),old)
})
