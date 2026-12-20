// Integrated 229: optional, read-only observation of the actual annual planners.
// A candidate receives exactly one first-exit reason (not every overlapping
// unmet condition). Counts are candidate-years, not unique entities.
import {summarizeFoodAccess} from './food-access-diagnostics.mjs'
import {createBarterAudit,summarizeBarter} from './barter-diagnostics.mjs'
function counter(){
 const outcomes={}
 let evaluated=0
 return {record(reason){evaluated++;outcomes[reason]=(outcomes[reason]??0)+1},summary(){return {evaluated,outcomes:{...outcomes}}}}
}
export function createEmergenceAudit(){
 return {barter:createBarterAudit(),enterprise:{...counter(),status:'not-called'},bank:{status:'not-called',eligibleCurrencies:null,formation:counter(),renewal:counter()}}
}
const sum=values=>{let n=0n;for(const v of values)n+=BigInt(v);return n.toString()}
const registry=(world,key)=>world.entities?.[key]??[]
export function summarizeEmergence(audit,opening,closing,snapshot,requests,exchanges){
 const kinds={}
 // Only newly committed annual events: no history clone or rescan.
 for(let i=(opening.annualChronicle??[]).length;i<(closing.annualChronicle??[]).length;i++){
  const key=closing.annualChronicle[i].kind??'unspecified'
  kinds[key]=(kinds[key]??0)+1
 }
 const foodEvidence=closing.tiles.map(t=>t.annualFoodEvidence).filter(e=>e?.year===closing.year)
 const annualFood=foodEvidence.length===closing.tiles.length&&foodEvidence.length?{demand:sum(foodEvidence.map(e=>e.demand)),harvest:sum(foodEvidence.map(e=>e.harvest)),consumed:sum(foodEvidence.map(e=>e.consumed)),unmet:sum(foodEvidence.map(e=>e.unmet)),discarded:sum(foodEvidence.map(e=>e.discarded)),shortageTiles:foodEvidence.filter(e=>e.unmet>0).length,foodShortageDeaths:sum(closing.tiles.map(t=>t.annualVitalEvidence?.shortageDeaths??0))}:null
 const foodAccess=annualFood&&audit.barter.openingAccess?summarizeFoodAccess(audit.barter.openingAccess,closing):null
 const entityCounts=Object.fromEntries(['nations','settlements','industries','markets','currencies','firms','banks','religions','technologies','civilizations',...(closing.prototypeLocalCommerce?['merchantCarriers','merchantRoutes']:[])].map(k=>[k,registry(closing,k).length]))
 const activeCounts=Object.fromEntries(['nations','industries','markets','currencies','firms','banks'].map(k=>[k,registry(closing,k).filter(r=>r.status==='active').length]))
 return {
  schema:'civitas-emergence-v2',openingYear:opening.year,year:closing.year,
  barter:summarizeBarter(audit.barter),...(foodAccess?{foodAccess}:{}),
  finance:{enterprise:{status:audit.enterprise.status,...audit.enterprise.summary()},bank:{status:audit.bank.status,eligibleCurrencies:audit.bank.eligibleCurrencies,formation:audit.bank.formation.summary(),renewal:audit.bank.renewal.summary()}},
  opening:{industries:registry(opening,'industries').length,currencies:registry(opening,'currencies').length,circulationRows:(opening.commodityCirculation??[]).length},
  committed:{entityCounts,activeCounts,population:sum(snapshot.population.values()),births:sum(requests.map(r=>r.realized?.births??0)),deaths:sum(requests.map(r=>r.realized?.deaths??0)),tradeExchanges:exchanges.length,tradeFood:sum(exchanges.map(x=>x.food)),tradeGoods:sum(exchanges.map(x=>x.goods)),...(closing.prototypeLocalCommerce?{localCommerce:{compactExchanges:exchanges.filter(x=>x.localCompact).length,frontierExchanges:exchanges.filter(x=>x.frontierTrade).length,merchantExchanges:exchanges.filter(x=>x.merchantTransit).length,compactFood:sum(exchanges.filter(x=>x.localCompact).map(x=>x.food)),merchantFood:sum(exchanges.filter(x=>x.merchantTransit).map(x=>x.food)),carrierGoods:sum(exchanges.flatMap(x=>(x.carrierFees??[]).map(f=>f.goods)))}}:{}),...(annualFood?{annualFood}:{}),eventKinds:kinds}
 }
}
