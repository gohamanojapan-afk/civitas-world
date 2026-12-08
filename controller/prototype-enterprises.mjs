// SM05 enterprise operating rights, distinct from the physical stock ledger.
// Explicitly authorized formations; do not fabricate a financial forecast.
// A firm is an operator, not necessarily the owner of its plant or inventory.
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
  firms.push(f);byId.set(f.id,f);operators.add(industry.id);assigned.add(f.accountId)
  record(w,t,f,'firm-formed',law,{expectedProfit:f.expectedProfit,physicalAssetsTransferred:false})
 }
 for(const f of firms){
  if(!f.industryId||f.status==='ended')continue
  const industry=industries.get(f.industryId),t=tiles.get(f.tileId),account=snapshot.accounts.get(f.accountId)
  if(!industry||!t||!account)throw RangeError('missing enterprise references')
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
 const industries=new Map((w.entities?.industries??[]).map(r=>[r.id,r])),ids=new Set(),accounts=new Set([...(w.entities?.banks??[]).map(b=>b.capitalAccount),...(w.entities?.creditPairs??[]).flatMap(p=>[p.bankAccount,p.borrowerAccount])]),operators=new Set()
 for(const f of w.entities?.firms??[]){
  if(!f.industryId)continue
  const r=industries.get(f.industryId)
  if(!r||r.tileId!==f.tileId||ids.has(f.id)||accounts.has(f.accountId)||!snapshot.accounts.has(f.accountId)||f.ownsIndustryAssets!==false||!Number.isSafeInteger(f.formedYear)||f.formedYear>w.year||f.status!=='ended'&&operators.has(f.industryId))throw RangeError('invalid enterprise reference')
  ids.add(f.id);accounts.add(f.accountId);if(f.status!=='ended')operators.add(f.industryId)
 }
}
