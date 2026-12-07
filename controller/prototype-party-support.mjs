// SM08: exclusive local primary party preference, not membership or votes.
// Reallocate against closing residents every year; no demographic stocks are added.
import {configuredPoliticalSupport} from '../engine/src/models/configured-ideology.mjs'
import {proportionalIntegerAllocation} from '../engine/src/models/sm08.mjs'
import {evaluatePartyContinuity} from '../codex/src/political-continuity-laws.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const uid=(...a)=>JSON.stringify(a)
const fraction=x=>Number.isFinite(x)&&x>=0&&x<=1
export function applyPrototypePartySupport(w){
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),pop=new Map(),byTile=new Map(),ideas=new Map((w.entities.ideologies??[]).map(r=>[r.id,r]))
 for(const g of w.entities.populationGroups??[])pop.set(g.tileId,(pop.get(g.tileId)??0)+g.population)
 const change=(p,n,share)=>{
  p.supporters=n;p.supportShare=share
  const next=n>0?'active':'dormant'
  // Do not declare a newly established party dormant before its first support assessment.
  if(p.formedYear===w.year||!['active','dormant'].includes(p.status)||p.status===next)return
  const mode=next==='active'?'revival':'dormancy'
  const law=evaluatePartyContinuity({partyId:p.id,archiveRef:p.id,organizationRef:p.id,financialLedgerRef:'unmodeled-party-finance',assessmentRef:uid('party-support',p.id,w.year),mode,supporters:n,conditions:[{id:'closing-local-support',met:true}],hazardPerYear:0})
  if(!law.eligible||!law.effects.includes('propose-party-continuity-review'))throw Error('party continuity effect')
  p.status=next
  const regionIds=tiles.get(p.originTileId)?.regionId?[tiles.get(p.originTileId).regionId]:[]
  w.annualChronicle.push({...describeHistoricalEvent({eventId:uid('party-'+mode,p.id,w.year),start:w.year,end:w.year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[p.id,p.originTileId]}),kind:'party-'+mode,assessmentLawId:law.lawId,supporters:n})
 }
 for(const p of w.entities.parties??[]){
  const t=tiles.get(p.originTileId)
  if(!['active','dormant'].includes(p.status)||!t||!t.annualSocial||p.stateId!==t.legalOwnerId||p.stateId==null||!(pop.get(t.id)>0)){change(p,0,0);continue}
  if(p.formedYear===w.year){p.supporters=0;p.supportShare=0;continue}
  if(!byTile.has(t.id))byTile.set(t.id,[]);byTile.get(t.id).push(p)
 }
 for(const [id,parties] of byTile){
  parties.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const t=tiles.get(id),p=t.annualSocial,n=pop.get(id)
  const prior=parties.map(r=>fraction(r.supportShare)?r.supportShare:0),total=prior.reduce((a,b)=>a+b,0)
  if(total>1+1e-10)throw RangeError('party preference exceeds residents')
  const current=[Math.max(0,1-total),...prior].map(v=>v/Math.max(1,total))
  // Neutral no-party utility; provisional local prosperity/ideology-axis match.
  const utilities=[.5,...parties.map(r=>{const axis=ideas.get(r.ideologyId)?.profile?.[0];return axis===undefined?.5:1-Math.abs(axis/100-p.prosperity)})]
  const next=configuredPoliticalSupport({kind:'party',current,utilities,temperature:1,years:1})
  const counts=proportionalIntegerAllocation(n,next)
  parties.forEach((r,i)=>change(r,counts[i+1],next[i+1]))
 }
 validatePrototypePartySupport(w)
}
export function validatePrototypePartySupport(w){
 const pop=new Map(),totals=new Map(),shares=new Map()
 const parties=w.entities?.parties??[],byId=new Map(parties.map(p=>[p.id,p]))
 for(const p of parties){
  if(p.parentPartyIds!==undefined){
   if(!Array.isArray(p.parentPartyIds)||!p.parentPartyIds.length||new Set(p.parentPartyIds).size!==p.parentPartyIds.length||p.parentPartyIds.some(id=>{const parent=byId.get(id);return !parent||parent.formedYear>=p.formedYear||!parent.successorPartyIds?.includes(p.id)}))throw RangeError('invalid party lineage')
  }
  if(['merged','split'].includes(p.status)){
   if(p.supporters!==0||p.supportShare!==0||!Number.isSafeInteger(p.endedYear)||p.endedYear<=p.formedYear||p.endedYear>w.year||!Array.isArray(p.successorPartyIds)||!p.successorPartyIds.length||p.successorPartyIds.some(id=>{const child=byId.get(id);return !child||child.formedYear!==p.endedYear||!child.parentPartyIds?.includes(p.id)}))throw RangeError('invalid archived party')
  }
  if(p.factions!==undefined&&(!Array.isArray(p.factions)||p.factions.length<2||new Set(p.factions.map(f=>f.parentPartyId)).size!==p.factions.length||p.factions.some(f=>!p.parentPartyIds?.includes(f.parentPartyId)||!Number.isSafeInteger(f.foundingSupporters)||f.foundingSupporters<=0)))throw RangeError('invalid party factions')
 }
 for(const g of w.entities?.populationGroups??[])pop.set(g.tileId,(pop.get(g.tileId)??0)+g.population)
 for(const p of w.entities?.parties??[]){
  if(p.supporters===undefined&&p.supportShare===undefined)continue
  if(!Number.isSafeInteger(p.supporters)||p.supporters<0||!fraction(p.supportShare))throw RangeError('invalid party support')
  totals.set(p.originTileId,(totals.get(p.originTileId)??0)+p.supporters)
  shares.set(p.originTileId,(shares.get(p.originTileId)??0)+p.supportShare)
 }
 for(const [id,n] of totals)if(n>(pop.get(id)??0)||shares.get(id)>1+1e-10)throw RangeError('party support exceeds residents')
}
