// Four-region experiment: derive demand from actual opening stock + target.
// Targets and prices are synthetic policy inputs, not geographic calibration.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {createSectorProductionInputs} from './nile-sahara-sector-production-lab.mjs'
import {planSectorOpportunities} from './prototype-sector-opportunities.mjs'
import {commitFundedSectorOrders} from './prototype-funded-sector-orders.mjs'
import {executeSectorProduction} from './prototype-sector-production.mjs'
export function createSectorOpportunityFixture(options={}){
 const f=createSectorProductionInputs(options)
 const targets=new Map([['harvest',8000000],['extract',6],['smith',2],['freight',f.snapshot.population.get('workers')*2400*90]])
 const demands=f.requests.map(r=>({id:'need:'+r.id,pool:['farm','transport'].includes(r.sector)?'food':'industrialInventory',stock:f.recipes.get(r.id).buyerStock,buyer:r.buyer,targetUnits:targets.get(r.id)}))
 const opportunities=f.requests.map(({requestedLots,buyer,buyerGoodsPerLot,...o})=>({...o,demandId:'need:'+o.id,askGoodsPerLot:buyerGoodsPerLot,bidGoodsPerLot:buyerGoodsPerLot,admitted:true}))
 return {...f,demands,opportunities}
}
export function runSectorOpportunityFixture({change=()=>{},...options}={}){
 const f=createSectorOpportunityFixture(options);change(f)
 const generated=planSectorOpportunities(f.snapshot,f),posting=generated.posting,ledger=new ConservationLedger(f.snapshot)
 let result=null
 if(posting.orders.length){
  commitFundedSectorOrders(ledger,'post',posting,f.capacity)
  const acceptedRecipes=new Map(posting.orders.map(o=>[o.id,f.recipes.get(o.id)]))
  result=executeSectorProduction(ledger,'post',posting,f.capacity,f.cohorts,acceptedRecipes)
 }
 return {...f,generated,posting,ledger,result,closing:ledger.snapshot()}
}
