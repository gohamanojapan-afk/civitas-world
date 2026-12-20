// Integrated 238: annual aggregate of unregistered household/peddler
// deliveries along one reciprocal geographic edge. Not a carrier registry,
// treaty or additional physical capacity. Policy decisions are provisional.
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
import {commerceDistanceKm} from './prototype-food-commerce.mjs'
export function informalSellable(stock,forecast,reserve,protectedShare){
 count(stock,'physical stock');count(forecast,'forecast');count(reserve,'annual need');fraction(protectedShare,'protected share')
 // Forecast can lower the stock buffer, never create food to sell. Protect
 // both a physical reserve and the projected annual nutritional balance.
 return Math.max(0,Math.min(stock-Math.ceil(reserve*protectedShare),stock+forecast-reserve))
}
export function informalTransportQuote(a,b,sellerPrice,buyerPrice,distanceScale,rate){
 for(const v of [sellerPrice,buyerPrice,distanceScale,rate])nonnegative(v,'local freight input')
 if(!sellerPrice||!buyerPrice||!distanceScale)throw RangeError('positive local freight inputs')
 return rate*(1+commerceDistanceKm(a,b)/distanceScale)*Math.sqrt(sellerPrice*buyerPrice)
}
export function createInformalTradeGate(world,ledger,physical){
 const settings=world.prototypeInformalTrade,active=new Set((world.entities.nations??[]).filter(n=>n.status==='active').map(n=>n.id))
 const pair=(a,b)=>JSON.stringify([a,b].sort())
 const wars=new Set((world.entities.wars??[]).filter(w=>w.status==='active').map(w=>w.pairId))
 const treaties=new Map((world.internationalRelations??[]).map(r=>[r.id,r.treatyId]))
 return (a,b)=>{
  if(!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id))return {reason:'nonreciprocal'}
  if(physical!==null&&!physical.has(pair(a.id,b.id)))return {reason:'no-physical-link'}
  if(!(ledger.population.get(a.id)>0&&ledger.population.get(b.id)>0))return {reason:'no-population'}
  if([a,b].some(t=>t.effectiveControllerId!==t.legalOwnerId||t.legalOwnerId===undefined))return {reason:'control-mismatch'}
  const x=a.legalOwnerId,y=b.legalOwnerId
  if([x,y].some(id=>id!==null&&!active.has(id)))return {reason:'inactive-sovereign'}
  if(x===null&&y===null)return {reason:null,mode:'community',details:{treatyId:null,communityTrade:true}}
  if(x===y)return world.prototypeDomesticTrade===true?{reason:null,mode:'domestic',details:{treatyId:null,domestic:true,sovereignId:x}}:{reason:'domestic-policy'}
  if(x===null||y===null){
   const state=x===null?b:a
   return state.annualSocial?.government?.institutionTrust>=settings.frontierTrust?{reason:null,mode:'community',details:{treatyId:null,communityTrade:true,frontierTrade:true}}:{reason:'state-frontier-policy-gate'}
  }
  // Unregistered individuals do not inherit a right to bypass an actual
  // interstate border, war or occupation. Existing treaty remains necessary.
  const k=pair(x,y),treatyId=treaties.get(k)
  return wars.has(k)?{reason:'active-war'}:!treatyId?{reason:'no-treaty'}:{reason:null,mode:'international',details:{treatyId}}
 }
}
