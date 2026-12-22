// Integrated 269: local sale from previously owned grain, after existing
// opening trade and quarterly work, before farming. Reuse the existing
// indicative regional quote (no second price update) and residual labor.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {advanceFoodClassification} from './prototype-food-classification.mjs'
import {prepareClassifiedMerchantSettlement} from './prototype-merchant-classified-settlement.mjs'
import {planLaborLimitedMerchantOpening} from './prototype-merchant-opening-market.mjs'
import {planMerchantSale} from './prototype-merchant-inventory.mjs'
import {merchantFoodId} from './prototype-merchant-stock.mjs'
import {goodsScale} from './prototype-goods-units.mjs'

export function appendAnnualMerchantOpening(world,before,climate,opening,migration,labor,quarterly,dailyEnergy){
 if(!world.tiles.some(t=>before.food.get(merchantFoodId(t.id))>0))return {labor,rows:new Map()}
 const preview=new ConservationLedger(climate.ledger)
 const prior=[...opening.operations,...(migration?.operations??[])]
 if(prior.length)preview.commit('merchant-opening-prior',prior)
 const snapshot=preview.snapshot()
 const classified=advanceFoodClassification(world,before,[...climate.operations,...prior],snapshot)
 const settledWorld={...world,prototypeFoodClassification:classified}
 const result=planLaborLimitedMerchantOpening(settledWorld,snapshot,dailyEnergy,labor,new Map(),opening.priceQuotes)
 const prepared=result.operations.length?prepareClassifiedMerchantSettlement(settledWorld,preview.checkpoint(),'merchant-local-sale',result.operations):{ledgerCheckpoint:preview.checkpoint(),operations:[]}
 for(const t of world.tiles){
  const id=t.id,initial=before.food.get(merchantFoodId(id))
  if(!initial)continue
  const spoilage=(climate.merchantLosses.get(id)??[]).reduce((a,b)=>a+b,0),r=result.rows.get(id)
  const row={year:world.year+1,opening:initial,spoilage,inventory:initial-spoilage,...(r??{demand:0,quote:opening.priceQuotes.get(id).foodQuote,quantity:0,payment:0,handlingWorkers:0,buyerCash:snapshot.industrialInventory.get('goods:'+id),handling:labor.get(id).remaining*world.prototypeFoodCommerce.perWorkingAgeKcal}),closing:prepared.ledgerCheckpoint.state.food.get(merchantFoodId(id))}
  const capital=quarterly.cargo.entrepreneurRows.get(id)
  if(capital.foundingYear===null)throw RangeError('merchant inventory without founded enterprise')
  if(row.payment){capital.inventorySales=row.payment;capital.closing=count(capital.closing+row.payment,'merchant inventory cash receipt')}
  result.rows.set(id,row)
 }
 opening.operations.push(...prepared.operations)
 if(prepared.operations.length&&opening.goodsAuditStages)opening.goodsAuditStages.push({name:'merchant-owned-grain-sale',end:opening.operations.length})
 opening.food=prepared.ledgerCheckpoint.state.food
 return {labor:result.labor,rows:result.rows}
}
export function applyAnnualMerchantOpening(world,rows){
 for(const t of world.tiles){const r=rows.get(t.id);if(r)t.merchantOpeningEvidence=r;else delete t.merchantOpeningEvidence}
}
export function validateAnnualMerchantOpening(world,snapshot,policy='legacy'){
 for(const t of world.tiles){
  const e=t.merchantOpeningEvidence,l=t.localEconomyEvidence,r=t.entrepreneurEvidence,n=(snapshot.food.get(merchantFoodId(t.id))??0)-(t.merchantHarvestEvidence?.quantity??0)
  if(!e){if(l?.merchantHandling||l?.merchantFoodPaid||r?.inventorySales||policy==='owned'&&world.year>0&&n)throw RangeError('missing merchant opening evidence');continue}
  if(policy!=='owned'||!world.year||e.year!==world.year||r?.foundingYear==null)throw RangeError('merchant opening policy')
  for(const k of ['opening','spoilage','inventory','demand','buyerCash','handling','quantity','payment','handlingWorkers','closing'])count(e[k],k)
  const sale=planMerchantSale({inventory:e.inventory,demand:e.demand,buyerCash:e.buyerCash,handling:e.handling,quote:e.quote,scale:goodsScale(world),baseLot:world.prototypeFoodCommerce.maxKcalPerGoods})
  if(!e.opening||e.opening-e.spoilage!==e.inventory||e.closing!==n||sale.inventoryAfter!==n||sale.quantity!==e.quantity||sale.payment!==e.payment||e.quote!==t.regionalPriceEvidence.foodQuote||e.handlingWorkers!==Math.ceil(e.quantity/world.prototypeFoodCommerce.perWorkingAgeKcal)||e.handlingWorkers!==(l.merchantHandling??0)||e.payment!==(r.inventorySales??0)||e.payment!==(l.merchantFoodPaid??0))throw RangeError('merchant opening evidence reconciliation')
 }
}
