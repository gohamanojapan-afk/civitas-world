// SM05 enterprise operating rights, distinct from the physical stock ledger.
// Explicitly authorized formations; do not fabricate a financial forecast.
// A firm is an operator, not necessarily the owner of its plant or inventory.
import {goodsScale} from './prototype-goods-units.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {evaluateFirmFormation} from '../codex/src/industrial-transition-laws.mjs'
import {assessFirmDistress} from '../codex/src/firm-food.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const uid=(...a)=>JSON.stringify(a)
const id=v=>{if(typeof v!=='string'||!v.trim())throw TypeError('enterprise identity');return v}
const numeric=v=>{if(!Number.isSafeInteger(v)||v<0)throw RangeError('enterprise accounting value');return v}
function record(w,t,firm,kind,law,extra={}){
 const regionIds=t.regionId?[t.regionId]:[]
 w.annualChronicle.push({...describeHistoricalEvent({eventId:uid(kind,firm.id,w.year),start:w.year,end:w.year,fields:['economy'],regionIds,affectedRegionIds:regionIds,subjectIds:[firm.id,firm.industryId]}),kind,assessmentLawId:law.lawId,...extra})
}
// An opt-in community enterprise uses real retained goods as equity in
// kind. The local community is a provisional collective owner, not an
// inferred private owner. Market receipts are observed food-energy units;
// the 75% cost share is a deliberately simple forecast, not measured costs.
export function planPrototypeCommunityEnterprises(w,snapshot,results,exchanges,audit){
 const scale=goodsScale(w)
 const operations=[],requests=[]
 if(!w.prototypeCommunityEnterprise){if(audit)audit.status='disabled';return {operations,requests,next:snapshot}}
 const industries=w.entities.industries??[]
 if(!industries.length){if(audit)audit.status='no-industries';return {operations,requests,next:snapshot}}
 if(!exchanges.length&&!(w.prototypeCommunityTrade===true&&w.commodityCirculation?.length)){if(audit)audit.status='no-trade-evidence';return {operations,requests,next:snapshot}}
 if(audit)audit.status='evaluated'
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),actual=new Map(results.map(r=>[r.id,r.batches])),communities=new Map((w.entities.institutions??[]).filter(x=>x.kind==='prototype-community').map(x=>[x.tileId,x.id]))
 const operated=new Set((w.entities.firms??[]).filter(f=>f.status!=='ended').map(f=>f.industryId))
 const receipts=new Map(),available=new Map()
 for(const x of exchanges)receipts.set(x.recipient,(receipts.get(x.recipient)??0)+x.food)
 // Recent actual goods-for-food receipts provide a conservative demand
 // forecast when trade is intermittent; current-year sales take priority.
 if(w.prototypeCommunityTrade===true)for(const row of w.commodityCirculation??[])if(row.direction==='spend'&&row.year>w.year-5&&row.year<=w.year&&Number.isSafeInteger(row.food)&&row.food>0&&!receipts.has(row.tileId))receipts.set(row.tileId,row.food)
 const industryById=new Map(industries.map(r=>[r.id,r]))
 // Retain real goods as capital, not newly issued currency.
 for(const firm of w.entities.firms??[]){
  if(firm.status!=='active'||!firm.capitalReserveId)continue
  const industry=industryById.get(firm.industryId),t=tiles.get(firm.tileId),source='goods:'+firm.tileId
  const held=snapshot.industrialInventory?.get(firm.capitalReserveId),stock=available.get(source)??snapshot.industrialInventory?.get(source)??0
  if(!industry||!t||communities.get(t.id)!==firm.communityOwnerId||!(actual.get(industry.recipeId)>0)||!(receipts.get(t.id)>=4)||stock<4*scale||!Number.isSafeInteger(held)||held<scale||held>=10*scale||!(t.annualSocial?.government?.institutionTrust>=.5)||t.effectiveControllerId!==t.legalOwnerId)continue
  validateInKind(firm,snapshot)
  operations.push({kind:'moveIndustrialStock',from:source,to:firm.capitalReserveId,amount:scale},{kind:'postBalanceSheet',account:firm.accountId,assets:BigInt(held+scale),liabilities:0n,equity:BigInt(held+scale)})
  available.set(source,stock-scale)
 }
 for(const industry of industries){
  const t=tiles.get(industry.tileId),source='goods:'+industry.tileId,owner=communities.get(industry.tileId),revenue=receipts.get(industry.tileId)??0
  if(!t||!owner){audit?.record('missing-tile-or-community');continue}
  if(industry.status!=='active'){audit?.record('opening-industry-not-active');continue}
  if(operated.has(industry.id)){audit?.record('already-operated');continue}
  if(!(actual.get(industry.recipeId)>0)){audit?.record('no-current-production');continue}
  if(!Number.isSafeInteger(revenue)||revenue<4){audit?.record('insufficient-observed-receipts');continue}
  if(!snapshot.population.get(t.id)){audit?.record('no-population');continue}
  if(!(t.annualSocial?.government?.institutionTrust>=.5)){audit?.record('institutional-trust');continue}
  if(t.effectiveControllerId!==t.legalOwnerId){audit?.record('control-mismatch');continue}
  const stock=available.get(source)??snapshot.industrialInventory?.get(source)??0
  if(stock<(w.prototypeCommunityTrade===true?2:3)*scale){audit?.record('insufficient-retained-goods');continue} // retain at least one actual good for circulation
  const firmId=uid('community-firm',industry.id,w.year+1),accountId=uid('in-kind-capital',firmId),reserve=uid('capital-goods',firmId)
  if(snapshot.accounts.has(accountId)||snapshot.industrialInventory.has(reserve)){audit?.record('capital-identity-collision');continue}
  const cost=Math.floor(revenue*.75)
  operations.push({kind:'capitalizeIndustrialGoods',from:source,reserve,amount:scale,account:accountId})
  available.set(source,stock-scale);operated.add(industry.id)
  requests.push({id:uid('community-firm-decision',firmId),kind:'form',approved:true,industryId:industry.id,firmId,accountId,demandRef:uid('observed-exchange',t.id,w.year),skillsRef:industry.id,institutionPermits:true,revenue,materials:cost,wages:0,other:0,depreciation:0,capitalReserveId:reserve,communityOwnerId:owner,forecastUnit:'food-energy-equivalent',forecastCostShare:.75})
  audit?.record('proposed')
 }
 if(!operations.length)return {operations,requests,next:snapshot}
 const preview=new ConservationLedger(snapshot);preview.commit('community-capital:'+w.year,operations)
 return {operations,requests,next:preview.snapshot()}
}
function validateInKind(f,snapshot){
 if(f.capitalReserveId===undefined)return
 const n=snapshot.industrialInventory?.get(f.capitalReserveId),a=snapshot.accounts.get(f.accountId)
 if(!Number.isSafeInteger(n)||n<1||!a||a.assets!==BigInt(n)||a.liabilities!==0n||a.equity!==BigInt(n)||typeof f.communityOwnerId!=='string'||f.forecastUnit!=='food-energy-equivalent')throw RangeError('invalid in-kind enterprise capital')
}
export function applyPrototypeEnterprises(w,snapshot,requests=[]){
 if(!Array.isArray(requests))throw TypeError('enterprise requests')
 const industries=new Map((w.entities.industries??[]).map(r=>[r.id,r])),tiles=new Map(w.tiles.map(t=>[t.id,t])),firms=w.entities.firms??=[],byId=new Map(firms.map(f=>[f.id,f])),operators=new Set(firms.filter(f=>f.industryId&&f.status!=='ended').map(f=>f.industryId))
 const reservedFinanceAccounts=[...(w.entities.banks??[]).map(b=>b.capitalAccount),...(w.entities.creditPairs??[]).flatMap(p=>[p.bankAccount,p.borrowerAccount])]
 const assigned=new Set([...firms.filter(f=>f.accountId).map(f=>f.accountId),...reservedFinanceAccounts]),seen=new Set()
 for(const x of requests){
  if(x?.approved!==true||seen.has(id(x.id)))throw RangeError('enterprise approval or duplicate request')
  seen.add(x.id)
  const industry=industries.get(id(x.industryId)),t=tiles.get(industry?.tileId),account=snapshot.accounts.get(id(x.accountId))
  if(x.kind!=='form' || !industry||industry.status!=='active'||!t||byId.has(id(x.firmId))||operators.has(industry.id)||assigned.has(x.accountId)||!account||account.equity<=0n)throw RangeError('enterprise formation requires active industry and existing capital')
  const law=evaluateFirmFormation({candidateFirmId:x.firmId,industryId:industry.id,demandRef:id(x.demandRef),skillsRef:id(x.skillsRef),fundingRef:x.accountId,decisionRef:x.id,revenue:numeric(x.revenue),materials:numeric(x.materials),wages:numeric(x.wages),other:numeric(x.other),depreciation:numeric(x.depreciation),conditionsMet:x.institutionPermits===true,conditions:[{id:'explicit-owner-agreement',met:true}],hazardPerYear:0})
  if(!law.eligible||law.expectedProfit<=0)throw RangeError('enterprise formation conditions or expected profit')
  const f={id:x.firmId,industryId:industry.id,tileId:t.id,accountId:x.accountId,formedYear:w.year,status:'active',expectedProfit:law.expectedProfit,forecastRef:x.id,annualBatches:industry.annualBatches,ownsIndustryAssets:false}
  if(x.capitalReserveId!==undefined){Object.assign(f,{capitalReserveId:x.capitalReserveId,communityOwnerId:x.communityOwnerId,forecastUnit:x.forecastUnit,forecastCostShare:x.forecastCostShare});validateInKind(f,snapshot)}
  firms.push(f);byId.set(f.id,f);operators.add(industry.id);assigned.add(f.accountId)
  record(w,t,f,'firm-formed',law,{expectedProfit:f.expectedProfit,physicalAssetsTransferred:false})
 }
 for(const f of firms){
  if(!f.industryId||f.status==='ended')continue
  const industry=industries.get(f.industryId),t=tiles.get(f.tileId),account=snapshot.accounts.get(f.accountId)
  if(!industry||!t||!account)throw RangeError('missing enterprise references')
  validateInKind(f,snapshot)
  if(f.capitalReserveId!==undefined){
   const capital=snapshot.industrialInventory.get(f.capitalReserveId),prior=f.capitalGoods??goodsScale(w)
   f.capitalGoods=capital
   if(capital>prior)record(w,t,f,'firm-capital-expanded',{lawId:'prototype-retained-in-kind-capital'},{capitalGoods:capital,contributedGoods:capital-prior})
  }
  const creditEquity=(w.entities.creditPairs??[]).filter(p=>p.borrowerId===f.id).reduce((sum,p)=>{const a=snapshot.accounts.get(p.borrowerAccount);if(!a)throw RangeError('missing enterprise credit account');return sum+a.equity},0n)
  const stopped=industry.annualBatches===0,insolvent=account.equity+creditEquity<0n,prior=f.operatingCondition
  // Cash and due amounts are not inferred from aggregate assets or debt.
  f.annualBatches=industry.annualBatches;f.operatingCondition={year:w.year,productionStopped:stopped,insolvent,liquidityStatus:null}
  f.status=stopped?'dormant':'active'
  if((stopped||insolvent)&&(!prior||prior.productionStopped!==stopped||prior.insolvent!==insolvent)){
   // Use the boolean distress law rather than fabricated cash/due diagnostics.
   record(w,t,f,'firm-distress',assessFirmDistress({cashShortage:false,insolvent,productionStopped:stopped,liquidationApproved:false}),{productionStopped:stopped,insolvent,liquidityStatus:null,automaticLiquidation:false})
  }else if(prior&&(prior.productionStopped||prior.insolvent)&&!stopped&&!insolvent)record(w,t,f,'firm-recovered',{lawId:'WL-SM05-FIRM-DISTRESS'})
 }
 if(firms.length)w.entities.firms=firms
}
export function validatePrototypeEnterprises(w,snapshot){
 const reserves=new Set((w.entities?.banks??[]).map(b=>b.reserveId).filter(Boolean))
 const industries=new Map((w.entities?.industries??[]).map(r=>[r.id,r])),ids=new Set(),accounts=new Set([...(w.entities?.banks??[]).map(b=>b.capitalAccount),...(w.entities?.creditPairs??[]).flatMap(p=>[p.bankAccount,p.borrowerAccount])]),operators=new Set()
 for(const f of w.entities?.firms??[]){
  if(!f.industryId)continue
  const r=industries.get(f.industryId)
  if(!r||r.tileId!==f.tileId||ids.has(f.id)||accounts.has(f.accountId)||!snapshot.accounts.has(f.accountId)||f.ownsIndustryAssets!==false||!Number.isSafeInteger(f.formedYear)||f.formedYear>w.year||f.status!=='ended'&&operators.has(f.industryId))throw RangeError('invalid enterprise reference')
  validateInKind(f,snapshot)
  if(f.capitalReserveId!==undefined){if(reserves.has(f.capitalReserveId))throw RangeError('duplicate in-kind reserve');reserves.add(f.capitalReserveId)}
  ids.add(f.id);accounts.add(f.accountId);if(f.status!=='ended')operators.add(f.industryId)
 }
}
