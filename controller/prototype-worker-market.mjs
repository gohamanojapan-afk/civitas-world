// Integrated 262: competitive quarterly service hiring and tile-level worker
// cohort savings. No individual NPC accounts, new goods or guaranteed earnings.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve} from './prototype-household-economy.mjs'

export const workerSavingsId=id=>'worker-savings:'+id
export const workerMarketSettings=Object.freeze({version:1,maxPremiumBps:20000})
export const workerSavingsEntries=ids=>ids.map(id=>[workerSavingsId(id),0])
export function serviceWageBid(demandDays,availableWorkerDays,policy=workerMarketSettings){
 count(demandDays,'wanted days');count(availableWorkerDays,'available days')
 if(!availableWorkerDays)return 10000+policy.maxPremiumBps
 return 10000+Math.min(policy.maxPremiumBps,Math.floor(10000*demandDays/availableWorkerDays))
}
export function serviceWageCost(w,days,bps=10000){
 count(days,'work days');count(bps,'wage basis points')
 return count(Math.ceil(days*(w.prototypeHouseholdEconomy.serviceGoodsPerDay*goodsScale(w))*bps/10000),'wage')
}
export function fundedServiceDays(w,demand,budget,bps){
 count(demand,'service demand');count(budget,'service budget')
 let lo=0,hi=demand
 while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(serviceWageCost(w,mid,bps)<=budget)lo=mid;else hi=mid-1}
 return lo
}
// Prior cohort savings are drawn only for an estimated food funding gap.
// The transfer happens before food trading, and cannot create either food
// or purchasing power. Existing regional food-market logic spends it.
export function releaseWorkerSavings(w,snapshot,{goods,operations,reserveFor,predictedNeed,priceQuotes}){
 if(!w.prototypeWorkerMarket)return null
 const rows=new Map(),scale=goodsScale(w)
 for(const t of w.tiles){
  const id=t.id,account=workerSavingsId(id),home='goods:'+id,opening=count(goods.get(account),'opening worker savings'),liquid=count(goods.get(home),'opening household goods')
  const reserve=count(Math.ceil(predictedNeed(t,reserveFor(t))*priceQuotes.get(id).foodQuote*scale/w.prototypeFoodCommerce.maxKcalPerGoods),'opening food reserve')
  const withdrawn=Math.min(opening,Math.max(0,reserve-liquid))
  if(withdrawn){operations.push({kind:'moveIndustrialStock',from:account,to:home,amount:withdrawn});goods.set(account,opening-withdrawn);goods.set(home,count(liquid+withdrawn,'worker return'))}
  rows.set(id,{opening,openingLiquid:liquid,openingReserve:reserve,withdrawn})
 }
 return rows
}
export function workerSavingsDeposit({wages,liquid,reserve,unmet,foodPaid,goodsUse}){
 for(const [k,n] of Object.entries({wages,liquid,reserve,unmet,foodPaid,goodsUse}))count(n,k)
 // Conservative cohort proxy: actual pay, less all observed external food
 // payments and nonfood material use. Never claim existing capital as wages.
 return unmet?0:Math.min(Math.max(0,wages-foodPaid-goodsUse),Math.max(0,liquid-reserve))
}
export function planWorkerSavings(w,snapshot,{investment,opening,quarterly,household,food,priceQuotes,dailyEnergy}){
 const operations=[],rows=new Map()
 if(!w.prototypeWorkerMarket)return {operations,rows}
 if(!opening?.workerSavings||!quarterly)throw RangeError('worker market needs actual opening and hiring')
 const ledger=new ConservationLedger(snapshot)
 if(investment.operations.length)ledger.commit('worker-savings-investment-preview',investment.operations)
 const after=ledger.snapshot(),scale=goodsScale(w)
 for(const t of w.tiles){
  const id=t.id,e=opening.workerSavings.get(id),l=quarterly.rows.get(id),h=household.rows.get(id),f=food.get(id)
  const wages=count(l.wagesReceived+(l.jobLotWages??0)+(l.cargoWages??0)+(investment.entrepreneurEquipment?.rows.get(id)?.wages??0)+(investment.entrepreneurStorage?.rows.get(id)?.wages??0),'actual wages'),liquid=count(after.industrialInventory.get('goods:'+id),'liquid household assets')
  const reserve=householdFoodReserve({population:after.population.get(id),food:after.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:w.prototypeFoodCommerce.forecastShare,quote:priceQuotes.get(id).foodQuote,baseLot:w.prototypeFoodCommerce.maxKcalPerGoods,scale})
  const inputs={wages,liquid,reserve,unmet:f.unmet,foodPaid:count(h.externalGoodsPaid+(h.merchantFoodPaid??0),'observed food payments'),goodsUse:h.goodsUse}
  const deposited=workerSavingsDeposit(inputs),balance=count(after.industrialInventory.get(workerSavingsId(id)),'actual savings')
  const contribution=quarterly.cargo?.entrepreneurRows?.get(id)?.contributed??0
  if(balance!==e.opening-e.withdrawn-contribution)throw RangeError('worker savings opening reconciliation')
  if(deposited)operations.push({kind:'moveIndustrialStock',from:'goods:'+id,to:workerSavingsId(id),amount:deposited})
  rows.set(id,{year:w.year+1,...e,...(w.prototypeEntrepreneur?{entrepreneurContribution:contribution}:{}),...inputs,deposited,closing:count(balance+deposited,'closing savings')})
 }
 return {operations,rows}
}
export function applyWorkerSavings(w,plan){if(w.prototypeWorkerMarket)for(const t of w.tiles)t.workerSavingsEvidence=plan.rows.get(t.id)}
export function validateWorkerMarket(w,snapshot,expected){
 const p=w.prototypeWorkerMarket
 if(expected!==undefined&&(!['legacy','open-flat','competitive'].includes(expected)||(expected!=='legacy')!==!!p||p&&p.maxPremiumBps!==(expected==='open-flat'?0:20000)))throw RangeError('worker market policy')
 if(!p){if(w.tiles.some(t=>Object.hasOwn(t,'workerSavingsEvidence')||snapshot.industrialInventory?.has(workerSavingsId(t.id))))throw RangeError('worker savings without policy');return}
 if(p.version!==1||![0,20000].includes(p.maxPremiumBps)||!w.prototypeQuarterlyWork||!w.prototypeHouseholdEconomy)throw RangeError('worker market settings')
 for(const t of w.tiles){
  const balance=count(snapshot.industrialInventory.get(workerSavingsId(t.id)),'worker savings stock')
  if(w.year===0){if(balance!==0||t.workerSavingsEvidence)throw RangeError('worker savings initial account');continue}
  const e=t.workerSavingsEvidence,l=t.quarterlyWorkEvidence,h=t.localEconomyEvidence
  if(!e||e.year!==w.year||e.closing!==balance||e.wages!==l.wagesReceived+(l.jobLotWages??0)+(l.cargoWages??0)+(t.entrepreneurEquipmentEvidence?.wages??0)+(t.entrepreneurStorageEvidence?.wages??0)||e.foodPaid!==h.externalGoodsPaid+(h.merchantFoodPaid??0)||e.goodsUse!==h.goodsUse||e.unmet!==h.unmet||e.reserve!==h.reserve||e.liquid-e.deposited!==snapshot.industrialInventory.get('goods:'+t.id)||e.openingLiquid!==t.regionalPriceEvidence?.openingGoods)throw RangeError('worker savings evidence mismatch')
  for(const k of ['opening','openingLiquid','openingReserve','withdrawn','deposited','closing'])count(e[k],k)
  const contribution=count(e.entrepreneurContribution??0,'entrepreneur contribution')
  if((w.prototypeEntrepreneur?contribution!==t.entrepreneurEvidence?.contributed:e.entrepreneurContribution!==undefined)||contribution>e.opening-e.withdrawn)throw RangeError('worker savings entrepreneur contribution')
  if(e.withdrawn!==Math.min(e.opening,Math.max(0,e.openingReserve-e.openingLiquid))||e.deposited!==workerSavingsDeposit(e)||e.closing!==e.opening-e.withdrawn-contribution+e.deposited)throw RangeError('worker savings conservation')
 }
}

