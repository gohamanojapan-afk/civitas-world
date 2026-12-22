// Integrated 265: merchant-owned cargo equipment. Reuses Integrated 261
// material cost, wear and worker-year construction principle, but the owner
// pays from their segregated account and workers receive actual wages.
import {count} from '../engine/src/models/numeric.mjs'
import {commerceDistanceKm} from './prototype-food-commerce.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
import {serviceWageCost} from './prototype-worker-market.mjs'
import {transportGrowthSettings} from './prototype-transport-growth.mjs'
export const entrepreneurEquipmentSettings=Object.freeze({version:1,...transportGrowthSettings,capacityBonusBps:5000})
export function equipmentCapacity(unit,policy){
 return count(unit+Math.floor(unit*policy.capacityBonusBps/10000),'equipped worker capacity')
}
export function entrepreneurEquipmentOrder({opening,unserved,unit,peakAdvance,nextAdvance,peakCrews,spread,baseLot,capital,workers,unmet,foundingYear,profit,scale,wagePerUnit,policy}){
 for(const [k,n] of Object.entries({opening,unserved,unit,peakAdvance,nextAdvance,peakCrews,baseLot,capital,workers,unmet,profit,scale,wagePerUnit}))count(n,k)
 const reserve=Math.max(peakAdvance,nextAdvance),wear=Math.floor(opening/policy.wearDivisor)
 const extra=Math.floor(unit*policy.capacityBonusBps/10000)*4
 if(!(Number.isFinite(spread)&&spread>=0)||!baseLot)throw RangeError('merchant equipment opportunity')
 const unitCost=policy.goodsPerUnit*scale+wagePerUnit
 const wanted=extra?Math.min(Math.max(0,peakCrews-(opening-wear)),Math.ceil(unserved/extra)):0
 // Only add units whose marginal extra freight value could repay the
 // materials and paid construction labor within one projected year.
 const profitable=extra&&Math.floor(extra*spread*scale/baseLot)>unitCost?Math.min(wanted,Math.floor(unserved/extra)+(Math.floor((unserved%extra)*spread*scale/baseLot)>unitCost?1:0)):0
 const built=unmet||foundingYear===null||!profit?0:Math.min(profitable,workers,Math.floor(Math.max(0,capital-reserve)/unitCost))
 const materials=built*policy.goodsPerUnit*scale,wages=built*wagePerUnit
 return {opening,unserved,unit,peakAdvance,nextAdvance,peakCrews,spread,baseLot,capital,workers,unmet,foundingYear,profit,scale,wagePerUnit,reserve,wear,wanted,profitable,built,materials,wages,spent:materials+wages,closing:count(opening-wear+built,'merchant equipment')}
}
export function planEntrepreneurEquipment(w,stock,householdRows,foodEvidence,quarterly){
 const operations=[],rows=new Map()
 if(!w.prototypeEntrepreneurEquipment)return {operations,rows}
 const p=w.prototypeEntrepreneurEquipment,scale=goodsScale(w)
 for(const t of w.tiles){
  const id=t.id,r=quarterly.cargo.entrepreneurRows.get(id),l=householdRows.get(id),signal=quarterly.cargo.equipmentDemand.get(id),cash=count(stock.industrialInventory.get(entrepreneurId(id)),'merchant capital before gear')
  const e={year:w.year+1,opportunity:signal?.opportunity??null,...entrepreneurEquipmentOrder({opening:t.entrepreneurEquipmentUnits,unserved:signal?.unserved??0,unit:signal?.unit??0,peakAdvance:signal?.peakAdvance??0,nextAdvance:signal?.nextAdvance??0,peakCrews:signal?.peakCrews??0,spread:signal?.spread??0,baseLot:w.prototypeFoodCommerce.maxKcalPerGoods,capital:cash,workers:l.remaining,unmet:foodEvidence.get(id).unmet,foundingYear:r.foundingYear,profit:r.profit,scale,wagePerUnit:serviceWageCost(w,360,10000),policy:p})}
  if(e.materials)operations.push({kind:'industrialStockFlow',source:entrepreneurId(id),produced:0,consumed:e.materials,discarded:0})
  if(e.wages)operations.push({kind:'moveIndustrialStock',from:entrepreneurId(id),to:'goods:'+id,amount:e.wages})
  l.merchantConstruction=e.built;l.remaining-=e.built
  rows.set(id,e)
 }
 return {operations,rows}
}
export function applyEntrepreneurEquipment(w,plan){
 if(!w.prototypeEntrepreneurEquipment)return
 for(const t of w.tiles){
  const e=plan.rows.get(t.id);t.entrepreneurEquipmentEvidence=e;t.entrepreneurEquipmentUnits=e.closing
  t.entrepreneurEvidence.investmentSpent=e.spent;t.entrepreneurEvidence.closing-=e.spent
 }
}
export function validateEntrepreneurEquipment(w,expected){
 const p=w.prototypeEntrepreneurEquipment
 if(expected!==undefined&&(!['legacy','transport'].includes(expected)||(expected==='transport')!==!!p))throw RangeError('entrepreneur equipment policy mismatch')
 if(!p){if(w.tiles.some(t=>t.entrepreneurEquipmentUnits!==undefined||t.entrepreneurEquipmentEvidence!==undefined||t.localEconomyEvidence?.merchantConstruction!==undefined)||(w.temporaryCargoContracts??[]).some(c=>c.equipmentUsed!==undefined||c.baseUnitCapacity!==undefined))throw RangeError('unconfigured merchant equipment');return}
 if(!w.prototypeEntrepreneur||!w.prototypeInvestment||Object.keys(p).length!==Object.keys(entrepreneurEquipmentSettings).length||Object.keys(p).some(k=>p[k]!==entrepreneurEquipmentSettings[k]))throw RangeError('merchant equipment settings')
 const cargo=new Map(w.tiles.map(t=>[t.id,[]])),tiles=new Map(w.tiles.map(t=>[t.id,t]))
 for(const c of w.temporaryCargoContracts??[])cargo.get(c.origin).push(c)
 for(const t of w.tiles){
  const n=count(t.entrepreneurEquipmentUnits,'merchant equipment units'),cs=cargo.get(t.id)
  if(!w.year){if(n||t.entrepreneurEquipmentEvidence||cs.length)throw RangeError('premature merchant equipment');continue}
  const e=t.entrepreneurEquipmentEvidence,r=t.entrepreneurEvidence,l=t.localEconomyEvidence
  if(!e||e.year!==w.year||e.closing!==n||e.foundingYear!==r.foundingYear||e.profit!==r.profit||e.capital!==r.closing+(r.inventoryPurchases??0)+e.spent+(r.warehouseSpent??0)-(r.warehouseRevenue??0)||e.spent!==r.investmentSpent||e.unmet!==t.annualFoodEvidence.unmet||e.scale!==goodsScale(w)||e.baseLot!==w.prototypeFoodCommerce.maxKcalPerGoods||e.wagePerUnit!==serviceWageCost(w,360,10000)||e.built!==l.merchantConstruction||e.workers!==l.remaining+e.built+(l.warehouseConstruction??0)+(l.merchantProcurement??0))throw RangeError('merchant equipment evidence')
  const actual=entrepreneurEquipmentOrder({...e,policy:p})
  for(const [k,v] of Object.entries(actual))if(e[k]!==v)throw RangeError('merchant equipment accounting')
  if(e.unserved){
   const o=e.opportunity,d=cs.findLast(c=>c.entrepreneur&&c.buyer===o?.buyer&&c.foodClass===o.foodClass)
   if(!d||o.ask!==d.ask||o.bid!==d.bid||o.wage!==d.wage||e.spread!==o.bid-o.ask||e.unit!==d.baseUnitCapacity||e.unserved>Math.min(d.donorSurplus-d.food,d.buyerNeed-d.food,d.physicalRoom-d.food)||e.nextAdvance!==Math.ceil(Math.min(e.unserved,equipmentCapacity(e.unit,p))*o.ask*e.scale/e.baseLot)+o.wage)throw RangeError('merchant equipment demand evidence')
  }else if(e.opportunity!==null||e.unit||e.spread||e.nextAdvance)throw RangeError('merchant equipment demand without opportunity')
  const use=[0,0,0,0],crews=[0,0,0,0];let peak=0
  for(const c of cs){
   const baseUnit=Math.floor(w.prototypeTemporaryCargo.dedicatedAnnualKcal*c.days/360/(1+commerceDistanceKm(t,tiles.get(c.buyer))/w.prototypeFoodCommerce.distanceKmScale))
   if(c.baseUnitCapacity!==baseUnit)throw RangeError('merchant equipment base capacity')
   if(c.entrepreneur){peak=Math.max(peak,c.sellerGoods+c.wage);crews[c.quarter-1]++}
   if(c.equipmentUsed){if(c.equipmentUsed!==1||!c.entrepreneur||++use[c.quarter-1]>e.opening||c.unitCapacity!==equipmentCapacity(c.baseUnitCapacity,p))throw RangeError('merchant equipment allocation')}
   else if(c.equipmentUsed!==0||c.unitCapacity!==c.baseUnitCapacity)throw RangeError('merchant equipment capacity')
  }
  if(peak!==e.peakAdvance||Math.max(...crews)!==e.peakCrews)throw RangeError('merchant equipment working capital')
 }
}

