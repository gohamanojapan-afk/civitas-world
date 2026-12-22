// Synthetic NS005a experiment. Completion maps are explicit test inputs,
// not results of actual farm/mine/craft/transport production.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {createSectorOrderFixture} from './nile-sahara-sector-order-lab.mjs'
import {planFundedSectorOrders,commitFundedSectorOrders} from './prototype-funded-sector-orders.mjs'
import {planSectorLabor,settleSectorLabor} from './prototype-sector-labor.mjs'
export function createSectorLaborInputs({workerDays=50,prepare=()=>{}}={}){
 const f=createSectorOrderFixture();prepare(f)
 const all=['farm','mine','craft','transport']
 const cohorts=[
  {home:'farm',payAccount:'worker-pay:farm',workers:4,daysPerWorker:10,committedDays:10,minimumWage:5,sites:['farm'],sectors:['farm']},
  {home:'workers',payAccount:'worker-pay:workers',workers:7,daysPerWorker:10,committedDays:70-workerDays,minimumWage:5,sites:['farm','mine','industry'],sectors:all},
  {home:'industry',payAccount:'worker-pay:industry',workers:2,daysPerWorker:10,committedDays:5,minimumWage:5,sites:['industry'],sectors:['transport']}
 ]
 for(const c of cohorts)f.snapshot.industrialInventory.set(c.payAccount,0)
 return {...f,cohorts}
}
export function createSectorLaborFixture(options){
 const f=createSectorLaborInputs(options),ledger=new ConservationLedger(f.snapshot),posting=planFundedSectorOrders(f.snapshot,f)
 commitFundedSectorOrders(ledger,'post',posting,f.capacity)
 return {...f,ledger,posting}
}
export function runSectorLaborFixture(options){
 const f=createSectorLaborFixture(options),match=planSectorLabor(f.ledger,'post',f.posting,f.capacity,f.cohorts)
 const result=settleSectorLabor(f.ledger,'post',f.posting,f.capacity,f.cohorts,new Map(match.contracts.map(c=>[c.id,c.lots])))
 return {...f,result,closing:f.ledger.snapshot()}
}
