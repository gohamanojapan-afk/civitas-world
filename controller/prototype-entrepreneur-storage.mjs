// Integrated 268: privately financed grain storage service. Grain remains
// resident-owned; a paid storage contract protects real closing grain lots
// until the following opening. No food or purchasing power is created.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {climateFoodLossRates} from './prototype-food-climate.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
import {serviceWageCost} from './prototype-worker-market.mjs'
export const entrepreneurStorageSettings=Object.freeze({version:1,capacityPerUnit:40000000,goodsPerUnit:2,storageFactor:.35,feeShare:.5,paybackYears:15,wearDivisor:20})
export function storageOrder({opening,grain,capital,reserve,workers,unmet,founded,profit,householdCash,quote,avoidedRate,scale,baseLot,wagePerUnit,policy}){
 for(const [k,n] of Object.entries({opening,grain,capital,reserve,workers,unmet,profit,householdCash,scale,baseLot,wagePerUnit}))count(n,k)
 if(!Number.isFinite(quote)||quote<=0||!Number.isFinite(avoidedRate)||avoidedRate<0||avoidedRate>1||!baseLot)throw RangeError('storage quote')
 const wear=Math.floor(opening/policy.wearDivisor),surviving=opening-wear,unitCost=policy.goodsPerUnit*scale+wagePerUnit
 const feeRate=quote*scale/baseLot*avoidedRate*policy.feeShare
 const affordable=feeRate>0&&!unmet&&founded?Math.min(grain,Math.floor(householdCash/feeRate)):0
 // Build only full units with enough presently funded demand for a
 // conservative payback; residual capacity can still be leased partially.
 const wanted=Math.max(0,Math.floor(affordable/policy.capacityPerUnit)-surviving)
 const fullFee=Math.floor(policy.capacityPerUnit*feeRate)
 const built=!unmet&&founded&&profit>0&&fullFee>0&&fullFee*policy.paybackYears>=unitCost?Math.min(wanted,workers,Math.floor(Math.max(0,capital-reserve)/unitCost)):0
 const closing=count(surviving+built,'storage units'),capacity=count(closing*policy.capacityPerUnit,'storage capacity')
 const protectedGrain=Math.min(grain,affordable,capacity),fee=Math.floor(protectedGrain*feeRate)
 const materials=built*policy.goodsPerUnit*scale,wages=built*wagePerUnit
 return {opening,grain,capital,reserve,workers,unmet,founded,profit,householdCash,quote,avoidedRate,scale,baseLot,wagePerUnit,wear,wanted,built,closing,capacity,protectedGrain:fee?protectedGrain:0,fee,materials,wages,spent:materials+wages}
}
export function planEntrepreneurStorage(world,stock,operations,household,food,quarterly,equipment,classified,priceQuotes){
 const rows=new Map(),ops=[]
 if(!world.prototypeEntrepreneurStorage)return {rows,operations:ops}
 const preview=new ConservationLedger(stock)
 if(operations.length)preview.commit('storage-after-investment',operations)
 const snap=preview.snapshot(),p=world.prototypeEntrepreneurStorage,lots=new Map(classified.food.map(r=>[r.id,r.kcal])),scale=goodsScale(world)
 for(const t of world.tiles){
  const id=t.id,l=household.get(id),r=quarterly.cargo.entrepreneurRows.get(id),e=equipment.rows.get(id),k=lots.get(id)??Array(6).fill(0)
  const loss=climateFoodLossRates(t.foodClimate)[2]-climateFoodLossRates(t.foodClimate,p.storageFactor)[2]
  const capital=snap.industrialInventory.get(entrepreneurId(id)),cash=snap.industrialInventory.get('goods:'+id)
  const input={opening:t.entrepreneurStorageUnits,grain:k[2]+k[3],capital,reserve:Math.max(e.reserve,scale),workers:l.remaining,unmet:food.get(id).unmet,founded:r.foundingYear!==null,profit:r.profit,householdCash:Math.max(0,cash-l.reserve),quote:priceQuotes.get(id).foodQuote,avoidedRate:loss,scale,baseLot:world.prototypeFoodCommerce.maxKcalPerGoods,wagePerUnit:serviceWageCost(world,360,10000),policy:p}
  const a={year:world.year+1,...storageOrder(input)}
  if(a.materials)ops.push({kind:'industrialStockFlow',source:entrepreneurId(id),produced:0,consumed:a.materials,discarded:0})
  if(a.wages)ops.push({kind:'moveIndustrialStock',from:entrepreneurId(id),to:'goods:'+id,amount:a.wages})
  if(a.fee)ops.push({kind:'moveIndustrialStock',from:'goods:'+id,to:entrepreneurId(id),amount:a.fee})
  l.warehouseConstruction=a.built;l.remaining-=a.built
  rows.set(id,a)
 }
 return {rows,operations:ops}
}
export function applyEntrepreneurStorage(w,plan){
 if(!w.prototypeEntrepreneurStorage)return
 for(const t of w.tiles){const a=plan.rows.get(t.id);t.entrepreneurStorageEvidence=a;t.entrepreneurStorageUnits=a.closing;t.entrepreneurEvidence.warehouseSpent=a.spent;t.entrepreneurEvidence.warehouseRevenue=a.fee;t.entrepreneurEvidence.closing+=a.fee-a.spent}
}
export function validateEntrepreneurStorage(w,expected='legacy',snapshot){
 const p=w.prototypeEntrepreneurStorage
 if(!['legacy','lease'].includes(expected)||(expected==='lease')!==!!p)throw RangeError('entrepreneur storage policy mismatch')
 if(!p){if(w.tiles.some(t=>t.entrepreneurStorageUnits!==undefined||t.entrepreneurStorageEvidence!==undefined||t.localEconomyEvidence?.warehouseConstruction!==undefined||t.entrepreneurEvidence?.warehouseSpent!==undefined||t.entrepreneurEvidence?.warehouseRevenue!==undefined))throw RangeError('unconfigured merchant storage');return}
 if(!w.prototypeEntrepreneurEquipment||Object.keys(p).length!==Object.keys(entrepreneurStorageSettings).length||Object.keys(entrepreneurStorageSettings).some(k=>p[k]!==entrepreneurStorageSettings[k]))throw RangeError('merchant storage settings')
 const classified=new Map(w.prototypeFoodClassification.food.map(r=>[r.id,r.kcal]))
 for(const t of w.tiles){
  const a=t.entrepreneurStorageEvidence,n=count(t.entrepreneurStorageUnits,'merchant storage units')
  if(!w.year){if(n||a)throw RangeError('premature merchant storage');continue}
  const r=t.entrepreneurEvidence,e=t.entrepreneurEquipmentEvidence,l=t.localEconomyEvidence,k=classified.get(t.id)??Array(6).fill(0)
  if(!a||a.year!==w.year||a.closing!==n||a.grain!==k[2]+k[3]||a.capital!==r.closing+a.spent-a.fee||a.capital!==e.capital-e.spent||r.warehouseSpent!==a.spent||r.warehouseRevenue!==a.fee||a.built!==l.warehouseConstruction||a.workers!==l.remaining+a.built||a.founded!==(r.foundingYear!==null)||a.profit!==r.profit||a.reserve!==Math.max(e.reserve,goodsScale(w))||a.unmet!==t.annualFoodEvidence.unmet||a.quote!==l.quote||a.avoidedRate!==climateFoodLossRates(t.foodClimate)[2]-climateFoodLossRates(t.foodClimate,p.storageFactor)[2]||a.wagePerUnit!==serviceWageCost(w,360,10000)||a.baseLot!==w.prototypeFoodCommerce.maxKcalPerGoods||a.scale!==goodsScale(w))throw RangeError('merchant storage evidence')
  if(snapshot){const preStorage=snapshot.industrialInventory.get('goods:'+t.id)+t.workerSavingsEvidence.deposited+a.fee-a.wages;if(a.householdCash!==Math.max(0,preStorage-l.reserve))throw RangeError('warehouse payment evidence')}
  for(const [key,value] of Object.entries(storageOrder({...a,policy:p})))if(a[key]!==value)throw RangeError('merchant storage accounting')
 }
}
