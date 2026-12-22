// NS005a: one trusted controller batch, one period, shared cohort-day budgets.
// No production, travel, residence/savings or buyer delivery is simulated here.
import {count} from '../engine/src/models/numeric.mjs'
import {spareWorkerDays,feasibleWorkLots} from '../engine/src/models/worker-day-budget.mjs'
import {sectorPayrollEscrow,sectorBuyerEscrow} from './prototype-funded-sector-orders.mjs'
const cmp=(a,b)=>a<b?-1:a>b?1:0
const key=(pool,id)=>JSON.stringify([pool,id])
const validId=x=>typeof x==='string'&&x.length>0
const isEscrow=x=>x.startsWith('sector-payroll:')||x.startsWith('sector-buyer:')
const sectors=new Set(['farm','mine','craft','transport'])
function assertPosting(ledger,postingId,plan,capacity){
 const {state,journal}=ledger.checkpoint()
 const entry=journal.find(([id])=>id===postingId)
 if(!entry||!plan.orders.length||!(capacity instanceof Map))throw RangeError('recorded sector posting required')
 if(journal.some(([id])=>id==='sector-labor:'+postingId))throw RangeError('posting already settled')
 const expected=[],ids=new Set(),claims=new Map()
 for(const o of plan.orders){
  if(!validId(o.id)||ids.has(o.id)||!sectors.has(o.sector))throw RangeError('invalid posted order')
  ids.add(o.id)
  for(const k of ['lots','workDaysPerLot','workDays','wagePerDay','wageGoods','operatingGoods','employerGoods','buyerGoods'])count(o[k],k)
  if(!o.lots||!o.workDaysPerLot||!o.wagePerDay||o.workDays!==o.lots*o.workDaysPerLot||o.wageGoods!==o.workDays*o.wagePerDay||o.employerGoods!==o.wageGoods+o.operatingGoods||o.operatingGoods%o.lots||o.buyerGoods%o.lots||o.buyerGoods<=o.employerGoods)throw RangeError('invalid posted lot accounting')
  expected.push(['moveIndustrialStock',o.employer,sectorPayrollEscrow(o.id),o.employerGoods],['moveIndustrialStock',o.buyer,sectorBuyerEscrow(o.id),o.buyerGoods])
  if(state.industrialInventory.get(sectorPayrollEscrow(o.id))!==o.employerGoods||state.industrialInventory.get(sectorBuyerEscrow(o.id))!==o.buyerGoods)throw RangeError('posting escrow changed')
  for(const c of o.claims){
   const k=key(c.pool,c.id)
   if(!['capacity','food','reserves','industrialInventory'].includes(c.pool)||!count(c.perLot,'claim per lot')||c.amount!==count(c.perLot*o.lots,'claim total')||!plan.claimsOpening.has(k))throw RangeError('invalid posted claim')
   claims.set(k,count((claims.get(k)??0)+c.amount,'shared claims'))
  }
 }
 if(JSON.stringify(expected)!==entry[1])throw RangeError('posting journal mismatch')
 for(const [k,c] of plan.claimsOpening){
  if(k!==key(c.pool,c.id)||(c.pool==='capacity'?capacity:state[c.pool])?.get(c.id)!==c.amount|| (claims.get(k)??0)>c.amount)throw RangeError('physical resources changed')
 }
 for(const c of plan.marketOpening?.values()??[])if(state[c.pool]?.get(c.id)!==c.amount)throw RangeError('market inventory changed since posting')
 return state
}
// Cohorts are distinct home-region aggregates, not individually tracked people.
// Caller supplies eligible sites (later route/season admission) and reserve wage.
export function planSectorLabor(ledger,postingId,posting,capacity,cohorts){
 const snapshot=assertPosting(ledger,postingId,posting,capacity)
 const rows=new Map(),accounts=new Set(),contracts=[],orders=[]
 for(const c of cohorts){
  if(!validId(c.home)||rows.has(c.home)||!validId(c.payAccount)||isEscrow(c.payAccount)||accounts.has(c.payAccount)||!snapshot.industrialInventory.has(c.payAccount)||!Array.isArray(c.sites)||!c.sites.every(validId)||!Array.isArray(c.sectors)||!c.sectors.every(s=>sectors.has(s)))throw RangeError('invalid or duplicate worker cohort')
  if(count(c.workers,'workers')>count(snapshot.population.get(c.home),'home population')||!count(c.daysPerWorker,'days per worker')||c.daysPerWorker>90)throw RangeError('quarterly worker cap')
  count(c.minimumWage,'reservation wage')
  const available=spareWorkerDays(c)
  accounts.add(c.payAccount);rows.set(c.home,{...c,available,remaining:available,contractedDays:0,promisedWages:0})
 }
 // Workers prefer highest admissible wage, then stable IDs; local supply first
 // at each site. Whole lots may be supplied by distinct cohorts, not split.
 for(const o of [...posting.orders].sort((a,b)=>b.wagePerDay-a.wagePerDay||cmp(a.id,b.id))){
  let left=o.lots
  const eligible=[...rows.values()].filter(c=>c.payAccount!==o.employer&&c.sites.includes(o.site)&&c.sectors.includes(o.sector)&&o.wagePerDay>=c.minimumWage).sort((a,b)=>Number(b.home===o.site)-Number(a.home===o.site)||cmp(a.home,b.home))
  for(const c of eligible){
   const lots=feasibleWorkLots({remainingDays:c.remaining,daysPerLot:o.workDaysPerLot,wantedLots:left})
   if(!lots)continue
   const days=count(lots*o.workDaysPerLot,'contract days'),wages=count(days*o.wagePerDay,'contract wages')
   c.remaining-=days;c.contractedDays+=days;c.promisedWages=count(c.promisedWages+wages,'cohort wages');left-=lots
   contracts.push({id:JSON.stringify([o.id,c.home]),orderId:o.id,home:c.home,site:o.site,sector:o.sector,payAccount:c.payAccount,lots,days,wages})
  }
  orders.push({id:o.id,sector:o.sector,offeredLots:o.lots,matchedLots:o.lots-left,unfilledLots:left})
 }
 return {contracts,orders,cohorts:[...rows.values()].sort((a,b)=>cmp(a.home,b.home))}
}
// Called at close of the same period with actual completed-lot evidence from
// trusted production controller. Uncompleted lots are cancelled, no wages.
// Completed physical claims + buyer/operating escrow are retained for later
// production/delivery settlement. This is not a claim that output was produced.
export function planSectorPayroll(ledger,postingId,posting,capacity,cohorts,completedLots){
 if(!(completedLots instanceof Map))throw TypeError('completion map required')
 const matching=planSectorLabor(ledger,postingId,posting,capacity,cohorts)
 const contracts=new Map(matching.contracts.map(c=>[c.id,c])),byOrder=new Map(posting.orders.map(o=>[o.id,o])),filled=new Map(),operations=[],completed=[]
 for(const [id,n] of completedLots){
  if(!contracts.has(id)||count(n,'completed lots')>contracts.get(id).lots)throw RangeError('invalid completion evidence')
 }
 const move=(from,to,amount)=>{if(amount)operations.push({kind:'moveIndustrialStock',from,to,amount:count(amount,'transfer')})}
 for(const c of matching.contracts){
  const n=completedLots.get(c.id)??0,o=byOrder.get(c.orderId)
  const days=n*o.workDaysPerLot,wages=days*o.wagePerDay
  filled.set(o.id,(filled.get(o.id)??0)+n)
  move(sectorPayrollEscrow(o.id),c.payAccount,wages)
  completed.push({...c,completedLots:n,workedDays:days,paidWages:wages})
 }
 const retainedClaims=new Map(),settlements=[]
 for(const o of posting.orders){
  const n=filled.get(o.id)??0,unused=o.lots-n
  const employerRefund=unused*(o.employerGoods/o.lots),buyerRefund=unused*(o.buyerGoods/o.lots)
  move(sectorPayrollEscrow(o.id),o.employer,employerRefund)
  move(sectorBuyerEscrow(o.id),o.buyer,buyerRefund)
  settlements.push({id:o.id,completedLots:n,cancelledLots:unused,employerRefund,buyerRefund,operatingHeld:n*(o.operatingGoods/o.lots),buyerHeld:n*(o.buyerGoods/o.lots)})
  for(const c of o.claims){const k=key(c.pool,c.id);retainedClaims.set(k,count((retainedClaims.get(k)??0)+c.perLot*n,'retained claims'))}
 }
 const remainingResources=new Map([...posting.claimsOpening].map(([k,c])=>[k,c.amount-(retainedClaims.get(k)??0)]))
 // Even a fully completed batch has positive wage operations; all other
 // outcomes refund positive escrow. Request ID prevents repeated settlement.
 return {...matching,completed,settlements,retainedClaims,remainingResources,operations}
}

// Legacy payroll-only experiment. The integrated path commits the same
// payroll operations with physical production and delivery in one transaction.
export function settleSectorLabor(ledger,postingId,posting,capacity,cohorts,completedLots){
 const result=planSectorPayroll(ledger,postingId,posting,capacity,cohorts,completedLots)
 ledger.commit('sector-labor:'+postingId,result.operations)
 return result
}
