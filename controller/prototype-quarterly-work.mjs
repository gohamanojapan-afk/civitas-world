import {applyEntrepreneur} from './prototype-entrepreneur.mjs'
import {createTemporaryCargoMarket,validateTemporaryCargo} from './prototype-temporary-cargo.mjs'
import {serviceWageBid,serviceWageCost,fundedServiceDays} from './prototype-worker-market.mjs'
import {createJobLotMarket,applyJobLots} from './prototype-job-lots.mjs'
// Integrated 257: quarterly temporary commuters, paid service work.
// 90-day quarters inside the existing annual crop/demography transaction.
// Actual goods transfer immediately per quarter; no population relocation,
// no annual harvest duplication, no new monetary stock.
// Conservative annual headcount reservation = peak quarterly commuters.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve,takeLocalLabor} from './prototype-household-economy.mjs'
import {createInformalTradeGate} from './prototype-informal-commerce.mjs'
const policy=Object.freeze({version:1,mode:'quarterly',quarters:4,daysPerQuarter:90,maxWorkersPerEdge:5,passengerEquivalentKcal:10000})
export function initializeQuarterlyWork(w){w.prototypeQuarterlyWork={...policy};w.quarterlyWorkContracts=[]}
const blank=w=>({workers:0,awayDays:0,incomingDays:0,wagesReceived:0,wagesPaid:0,quarterWorkers:[0,0,0,0],...(w.prototypeJobLots?{jobLotDays:0,jobLotWages:0}:{}),...(w.prototypeTemporaryCargo?{cargoDays:0,cargoWages:0,cargoProfit:0}:{})})
const pair=(a,b)=>JSON.stringify([a,b].sort())
const cost=(w,n)=>Math.ceil(n*(w.prototypeHouseholdEconomy.serviceGoodsPerDay*goodsScale(w)))
export function planQuarterlyWork(w,openingSnapshot,opening,migration,labor,dailyEnergy){
 const operations=[],contracts=[],offers=[],rows=new Map(),diagnostics={}
 if(!w.prototypeQuarterlyWork)return {operations,contracts,rows,diagnostics}
 const p=w.prototypeQuarterlyWork,ledger=new ConservationLedger(openingSnapshot)
 const ops=[...opening.operations,...(migration?.operations??[])]
 if(ops.length)ledger.commit('quarterly-work-opening',ops)
 const snapshot=ledger.snapshot(),stock=new Map(snapshot.industrialInventory),tiles=new Map(w.tiles.map(t=>[t.id,t])),physical=w.prototypeTransportLinks===undefined?null:new Map(w.prototypeTransportLinks.map(x=>[x.id,x.capacity])),gate=createInformalTradeGate(w,snapshot,physical),spare=new Map(),demand=new Map(),reserves=new Map(),remainingDays=new Map()
 const bump=k=>diagnostics[k]=(diagnostics[k]??0)+1
 for(const [id,t] of tiles){
  const e=t.localEconomyEvidence,f=t.annualFoodEvidence,l=labor.get(id),pop=snapshot.population.get(id),row=blank(w);rows.set(id,row)
  if(!e||!f||!pop||!l)continue
  // Protect observed local jobs and current opening trade/venture labor.
  // Previous away workers can re-apply; no farm labor is recruited blindly.
  const domestic=Math.max(0,e.workforce-e.remaining-e.transport-(e.awayWork??0))
  const available=Math.max(0,Math.min(e.remaining+(e.awayWork??0),l.remaining-domestic))
  if((f.unmet>0||w.prototypeJobLots||w.prototypeWorkerMarket)&&available){spare.set(id,available);bump('eligibleOrigins')}
  // A food-secure, previously fully employed locality with unsatisfied paid
  // service demand may employ commuters. Household demand is not a job unless
  // it has actual purchasing power after the protected food reserve.
  const unmetDays=Math.max(0,pop*w.prototypeHouseholdEconomy.serviceDaysPerResident-e.serviceDays)
  if(f.unmet===0&&e.remaining===0&&unmetDays){
   const reserve=householdFoodReserve({population:pop,food:snapshot.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:w.prototypeFoodCommerce.forecastShare,quote:opening.priceQuotes.get(id).foodQuote,baseLot:w.prototypeFoodCommerce.maxKcalPerGoods,scale:goodsScale(w)})
   demand.set(id,unmetDays);reserves.set(id,reserve);remainingDays.set(id,unmetDays);bump('eligibleEmployers')
  }
 }
 const jobMarket=createJobLotMarket(w,{snapshot,stock,tiles,physical,gate,spare,opening,dailyEnergy,operations,rows})
 const cargoMarket=createTemporaryCargoMarket(w,{snapshot,stock,tiles,opening,operations,rows})
 for(let quarter=1;quarter<=p.quarters;quarter++){
  const quarterCapacity=new Map(spare),edges=new Map()
  const competitive=!!w.prototypeWorkerMarket
  const edgeLimitFor=(origin,id)=>physical===null?p.maxWorkersPerEdge:Math.min(p.maxWorkersPerEdge,Math.floor((physical.get(pair(origin,id))??0)/(p.quarters*2*p.passengerEquivalentKcal)))
  const eligible=(origin,id)=>{const a=tiles.get(origin),b=tiles.get(id);return a&&a.legalOwnerId===b.legalOwnerId&&!gate(a,b).reason}
  // Each employer posts a funded offer before matching. Scarcity is measured
  // from admitted available worker-days, not a fictitious open-ended wage.
  // Competing offers are cleared in descending pay per day; each origin's
  // shared quarterly headcount can only be allocated once.
  let order=[...demand].map(([id,total])=>({id,total,offer:null}))
  if(competitive){
   order=order.flatMap(({id,total})=>{
    const want=Math.min(Math.ceil(total/p.quarters),remainingDays.get(id))
    const supply=[...tiles.get(id).neighbors].filter(a=>eligible(a,id)).reduce((n,a)=>count(n+Math.min(quarterCapacity.get(a)??0,edgeLimitFor(a,id))*p.daysPerQuarter,'eligible worker days'),0)
    if(!want||!supply)return []
    const bps=serviceWageBid(want,supply,w.prototypeWorkerMarket),cash=stock.get('goods:'+id),reserve=reserves.get(id),funded=fundedServiceDays(w,want,Math.max(0,cash-reserve),bps)
    if(!funded)return []
    const offer={id:JSON.stringify([w.year+1,quarter,id]),year:w.year+1,quarter,employer:id,demandDays:want,availableWorkerDays:supply,wageBps:bps,openingGoods:cash,protectedGoods:reserve,fundedDays:funded,filledDays:0}
    offers.push(offer);return [{id,total,offer}]
   }).sort((a,b)=>b.offer.wageBps-a.offer.wageBps||a.id.localeCompare(b.id))
  }
  if(cargoMarket)order.push(...cargoMarket.post(quarter,quarterCapacity))
  if(cargoMarket)order.sort((a,b)=>b.offer.wageBps-a.offer.wageBps||a.id.localeCompare(b.id))
  const cargoEdges=new Map()
  for(const {id,total,offer,cargo} of order){
   if(cargo){cargoMarket.fill(offer,quarterCapacity,cargoEdges);continue}
   const host=tiles.get(id),limit=offer?offer.fundedDays:Math.min(Math.ceil(total/p.quarters),remainingDays.get(id)),available=()=>Math.max(0,stock.get('goods:'+id)-reserves.get(id)),quoteCost=days=>offer?serviceWageCost(w,days,offer.wageBps):cost(w,days)
   let need=limit
   for(const originId of [...host.neighbors].sort()){
    if(!need||!available())break
    const origin=tiles.get(originId),left=quarterCapacity.get(originId)??0
    if(!origin||!left||origin.legalOwnerId!==host.legalOwnerId||gate(origin,host).reason)continue
    const key=pair(originId,id),edgeLimit=physical===null?p.maxWorkersPerEdge:Math.min(p.maxWorkersPerEdge,Math.floor((physical.get(key)??0)/(p.quarters*2*p.passengerEquivalentKcal))),cap=Math.min(left,edgeLimit-(edges.get(key)??0))
    if(cap<=0)continue
    let lo=0,hi=Math.min(need,cap*p.daysPerQuarter)
    while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(quoteCost(mid)<=available())lo=mid;else hi=mid-1}
    const days=lo;if(!days)continue
    const workers=Math.ceil(days/p.daysPerQuarter),wage=quoteCost(days),before=stock.get('goods:'+id)
    operations.push({kind:'moveIndustrialStock',from:'goods:'+id,to:'goods:'+originId,amount:wage})
    stock.set('goods:'+id,before-wage);stock.set('goods:'+originId,count(stock.get('goods:'+originId)+wage,'commuter wages'))
    contracts.push({year:w.year+1,quarter,origin:originId,employer:id,workers,days,wage,employerOpeningGoods:before,protectedGoods:reserves.get(id),edgeLimit,...(offer?{offerId:offer.id,wageBps:offer.wageBps}:{})});if(offer)offer.filledDays+=days
    quarterCapacity.set(originId,left-workers);edges.set(key,(edges.get(key)??0)+workers);need-=days;remainingDays.set(id,remainingDays.get(id)-days)
    const a=rows.get(originId),b=rows.get(id);a.quarterWorkers[quarter-1]+=workers;a.awayDays+=days;a.wagesReceived+=wage;b.incomingDays+=days;b.wagesPaid+=wage
   }
  }
  jobMarket?.runQuarter(quarter,quarterCapacity,edges)
 }
 for(const [id,r] of rows){r.workers=Math.max(...r.quarterWorkers);if(r.workers)takeLocalLabor(labor.get(id),'awayWork',r.workers)}
 if(operations.length)ledger.commit('quarterly-work-payments',operations)
 return {operations,contracts,rows,diagnostics,...(w.prototypeWorkerMarket?{offers}:{}),...(jobMarket?{jobLots:jobMarket.finish()}:{}),...(cargoMarket?{cargo:cargoMarket.finish()}:{})}
}
export function appendQuarterlyWork(opening,plan){
 if(!plan.operations.length)return
 opening.operations.push(...plan.operations)
 if(plan.cargo)opening.exchanges.push(...plan.cargo.exchanges)
 if(opening.goodsAuditStages)opening.goodsAuditStages.push({name:plan.jobLots?'quarterly-job-lot-market':'quarterly-commuter-wages',end:opening.operations.length})
}
export function applyQuarterlyWork(w,plan){if(!w.prototypeQuarterlyWork)return;w.quarterlyWorkContracts=plan.contracts;if(w.prototypeWorkerMarket)w.quarterlyWageOffers=plan.offers;w.quarterlyWorkDiagnostics=plan.diagnostics;if(w.prototypeTemporaryCargo){w.temporaryCargoContracts=plan.cargo.contracts;w.temporaryCargoOffers=plan.cargo.offers;applyEntrepreneur(w,plan.cargo.entrepreneurRows);}for(const t of w.tiles)t.quarterlyWorkEvidence={year:w.year,...plan.rows.get(t.id)};if(w.prototypeJobLots)applyJobLots(w,plan.jobLots)}
export function validateQuarterlyWork(w,snapshot,mode){
 const p=w.prototypeQuarterlyWork
 if(mode!==undefined&&(!['legacy','quarterly'].includes(mode)||(mode==='quarterly')!==!!p))throw RangeError('quarterly work policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(policy).length||Object.keys(policy).some(k=>p[k]!==policy[k])||!w.prototypeClassifiedFoodMarket?.seasonal||!w.prototypeHouseholdEconomy||!w.prototypeInformalTrade)throw RangeError('quarterly work settings')
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),rows=new Map(w.tiles.map(t=>[t.id,blank(w)])),edges=new Map(),offers=new Map()
 if(w.prototypeWorkerMarket){
  if(!Array.isArray(w.quarterlyWageOffers))throw RangeError('competitive wage offers')
  for(const o of w.quarterlyWageOffers){
   for(const k of ['year','quarter','demandDays','availableWorkerDays','wageBps','openingGoods','protectedGoods','fundedDays','filledDays'])count(o[k],k)
   if(o.year!==w.year||o.quarter<1||o.quarter>4||!tiles.has(o.employer)||o.id!==JSON.stringify([o.year,o.quarter,o.employer])||offers.has(o.id)||!o.availableWorkerDays||o.wageBps!==serviceWageBid(o.demandDays,o.availableWorkerDays,w.prototypeWorkerMarket)||!o.fundedDays||o.fundedDays!==fundedServiceDays(w,o.demandDays,Math.max(0,o.openingGoods-o.protectedGoods),o.wageBps)||o.filledDays>o.fundedDays)throw RangeError('competitive wage offer')
   offers.set(o.id,{o,filled:0})
  }
 }else if(w.quarterlyWageOffers!==undefined)throw RangeError('unconfigured competitive wage offers')
 for(const x of w.quarterlyWorkContracts){
  const a=tiles.get(x.origin),b=tiles.get(x.employer),bid=offers.get(x.offerId)
  for(const k of ['year','quarter','workers','days','wage','employerOpeningGoods','protectedGoods','edgeLimit'])count(x[k],k)
  if(!a||!b||a===b||!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id)||x.year!==w.year||x.quarter<1||x.quarter>p.quarters||!x.days||x.workers!==Math.ceil(x.days/p.daysPerQuarter)||x.wage!==(bid?serviceWageCost(w,x.days,bid.o.wageBps):cost(w,x.days))||!!w.prototypeWorkerMarket!==!!bid||bid&&(bid.o.employer!==x.employer||bid.o.quarter!==x.quarter||x.wageBps!==bid.o.wageBps||x.protectedGoods!==bid.o.protectedGoods)||x.wage>Math.max(0,x.employerOpeningGoods-x.protectedGoods)||x.edgeLimit>p.maxWorkersPerEdge||x.workers>x.edgeLimit)throw RangeError('quarterly work contract')
  if(bid)bid.filled+=x.days
  const key=JSON.stringify([x.quarter,pair(a.id,b.id)]),n=(edges.get(key)??0)+x.workers;if(n>x.edgeLimit)throw RangeError('quarterly commuter route capacity');edges.set(key,n)
  const r=rows.get(a.id),s=rows.get(b.id);r.quarterWorkers[x.quarter-1]+=x.workers;r.awayDays+=x.days;r.wagesReceived+=x.wage;s.incomingDays+=x.days;s.wagesPaid+=x.wage
 }
 for(const {o,filled} of offers.values())if(o.filledDays!==filled)throw RangeError('competitive wage fill evidence')
 if(w.prototypeJobLots)for(const x of w.jobLotContracts){
  const r=rows.get(x.origin);if(!r||!tiles.has(x.employer)||!Number.isInteger(x.quarter)||x.quarter<1||x.quarter>4)throw RangeError('job lot labor')
  r.quarterWorkers[x.quarter-1]++;r.jobLotDays+=x.days;r.jobLotWages+=x.wage
  if(x.origin!==x.employer){const key=JSON.stringify([x.quarter,pair(x.origin,x.employer)]),n=(edges.get(key)??0)+1;if(n>x.edgeLimit)throw RangeError('shared quarterly route capacity');edges.set(key,n)}
 }
 validateTemporaryCargo(w,rows)
 if(!w.year){if(w.quarterlyWorkContracts.length)throw RangeError('premature quarterly contracts');return}
 for(const [id,r] of rows){r.workers=Math.max(...r.quarterWorkers);const t=tiles.get(id),e=t.quarterlyWorkEvidence,l=t.localEconomyEvidence;if(!e||e.year!==w.year||Object.keys(r).some(k=>JSON.stringify(r[k])!==JSON.stringify(e[k]))||l?.awayWork!==r.workers||r.awayDays+(r.jobLotDays??0)+(r.cargoDays??0)>r.workers*p.quarters*p.daysPerQuarter||r.workers>l.workforce||l.incomingWorkDays!==r.incomingDays)throw RangeError('quarterly labor reconciliation')}
}
