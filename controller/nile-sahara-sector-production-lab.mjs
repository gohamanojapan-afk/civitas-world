// Explicit synthetic recipes, buyer pickup stocks, and seller-owned cargo.
// No geographic or historical calibration, not annual integration.
import {createSectorLaborInputs} from './nile-sahara-sector-labor-lab.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {planFundedSectorOrders,commitFundedSectorOrders} from './prototype-funded-sector-orders.mjs'
import {executeSectorProduction} from './prototype-sector-production.mjs'
export function createSectorProductionInputs(options={}){
 const f=createSectorLaborInputs({...options,prepare(f){
  // Isolate the opening seller offer from resident food. Farm output is
  // distinct from the cargo stock, so newly harvested food is not double sold.
  f.snapshot.food.set('farm',195000000)
  f.snapshot.food.set('farm-offered',5000000)
  f.snapshot.food.set('harvest-stock',0)
  f.snapshot.food.set('harvest-buyer-pickup',0)
  f.snapshot.food.set('workers',0)
  f.snapshot.inTransit.set('harvest-handover',0)
  f.snapshot.inTransit.set('freight-transit',0)
  for(const id of ['ore-output','ore-buyer-pickup','tool-output','tool-buyer-pickup'])f.snapshot.industrialInventory.set(id,0)
  f.requests.find(r=>r.sector==='transport').claims.find(c=>c.pool==='food').id='farm-offered'
 }})
 const recipes=new Map([
  ['harvest',{sector:'farm',stock:'harvest-stock',buyerStock:'harvest-buyer-pickup',transit:'harvest-handover',outputPerLot:2000000}],
  ['extract',{sector:'mine',stock:'ore-output',buyerStock:'ore-buyer-pickup'}],
  ['smith',{sector:'craft',stock:'tool-output',buyerStock:'tool-buyer-pickup',outputPerLot:1}],
  ['freight',{sector:'transport',stock:'farm-offered',buyerStock:'workers',transit:'freight-transit',seller:'goods:farm'}]
 ])
 return {...f,recipes}
}
export function createSectorProductionFixture(options){
 const f=createSectorProductionInputs(options),ledger=new ConservationLedger(f.snapshot),posting=planFundedSectorOrders(f.snapshot,f)
 commitFundedSectorOrders(ledger,'post',posting,f.capacity)
 return {...f,ledger,posting}
}
export function runSectorProductionFixture({saleLimits=new Map(),...options}={}){
 const f=createSectorProductionFixture(options)
 const result=executeSectorProduction(f.ledger,'post',f.posting,f.capacity,f.cohorts,f.recipes,saleLimits)
 return {...f,result,closing:f.ledger.snapshot()}
}
