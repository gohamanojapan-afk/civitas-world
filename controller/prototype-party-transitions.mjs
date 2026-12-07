// SM08: preserve parent parties and faction lineage, with no double-counted supporters.
// Prototype scope: existing local party preferences; not votes or registered membership.
import {evaluatePartyMerger,evaluatePartySplit} from '../codex/src/party-class-transition-laws.mjs'
import {selectCompetingProposal} from '../codex/src/contract.mjs'
import {proportionalIntegerAllocation,partyMergeUtility} from '../engine/src/models/sm08.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
import {validatePrototypePartySupport} from './prototype-party-support.mjs'
const uid=(...a)=>JSON.stringify(a)
const compare=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0
export function applyPrototypePartyTransitions(w){
 const parties=w.entities.parties??[],tiles=new Map(w.tiles.map(t=>[t.id,t])),groups=new Map(),ids=new Set(parties.map(p=>p.id))
 for(const p of parties){
  if(p.status!=='active'||p.formedYear>=w.year||!(p.supporters>0)||p.stateId==null||tiles.get(p.originTileId)?.legalOwnerId!==p.stateId)continue
  if(!groups.has(p.originTileId))groups.set(p.originTileId,[]);groups.get(p.originTileId).push(p)
 }
 const add=p=>{if(ids.has(p.id))throw RangeError('duplicate successor party');ids.add(p.id);parties.push(p)}
 const close=(p,status)=>{p.historicalSupporters=p.supporters;p.historicalSupportShare=p.supportShare;p.supporters=0;p.supportShare=0;p.status=status;p.endedYear=w.year}
 for(const [tileId,rows] of groups){
  const t=tiles.get(tileId),social=t.annualSocial;if(!social)continue
  rows.sort(compare);const candidates=[],byId=new Map(rows.map(p=>[p.id,p]))
  // Only one sampled pair per tile/year. Shared ideology and both consent
  // proxies are prerequisites; no merger from numerical utility alone.
  if(rows.length>=2){
   const i=Math.floor(draw(w.seed,w.year,tileId,'party-pair-a')*rows.length)
   const j=(i+1+Math.floor(draw(w.seed,w.year,tileId,'party-pair-b')*(rows.length-1)))%rows.length
   const [a,b]=[rows[i],rows[j]].sort(compare)
   if(a.ideologyId!==undefined&&a.ideologyId===b.ideologyId){
    const trust=social.government.institutionTrust,scale=a.supportShare+b.supportShare
    const power=social.social[0],finance=0,conflict=1-trust,identity=0,utility=partyMergeUtility(scale,power,finance,conflict,identity)
    const approved=utility>0&&draw(w.seed,w.year,a.id,'merge-consent')<trust&&draw(w.seed,w.year,b.id,'merge-consent')<trust
    const mergedPartyId=uid('party-merger',a.id,b.id,w.year)
    const law=evaluatePartyMerger({firstPartyId:a.id,secondPartyId:b.id,mergedPartyId,lineageRef:mergedPartyId,agreementRef:mergedPartyId,scale,power,finance,conflict,identity,approved,conditions:[{id:'shared-ideology',met:true}],hazardPerYear:.03*Math.max(0,utility)})
    candidates.push({...law,subjectId:mergedPartyId,expectedEffect:'propose-party-merger'})
   }
  }
  // Only previously merged parties have modeled factions. No arbitrary
  // invention of faction membership. Split allocation uses founder weights.
  const merged=rows.filter(p=>Array.isArray(p.factions)&&p.factions.length>=2&&p.supporters>=2)
  if(merged.length){
   const p=merged[Math.floor(draw(w.seed,w.year,tileId,'party-split-target')*merged.length)],conflict=1-social.government.institutionTrust
   const counts=proportionalIntegerAllocation(p.supporters,p.factions.map(f=>f.foundingSupporters))
   if(counts.every(n=>n>0)){
    const factions=p.factions.map((f,i)=>({factionId:uid('party-split',p.id,f.parentPartyId,w.year),supporters:counts[i]}))
    const law=evaluatePartySplit({parentPartyId:p.id,lineageRef:p.id,decisionRef:uid(p.id,w.year),total:p.supporters,factions,metric:'supporters',approved:draw(w.seed,w.year,p.id,'split-consent')<conflict,conditions:[{id:'distinct-supported-factions',met:true}],hazardPerYear:.03*conflict})
    candidates.push({...law,subjectId:p.id,expectedEffect:'propose-party-split'})
   }
  }
  if(!candidates.length)continue
  const chosen=selectCompetingProposal({candidates,years:1,uniform:draw(w.seed,w.year,tileId,'party-transition')}).selected
  if(!chosen)continue
  let subjectIds,kind
  if(chosen.lawId==='WL-SM08-PARTY-MERGER'){
   const a=byId.get(chosen.firstPartyId),b=byId.get(chosen.secondPartyId),id=chosen.mergedPartyId
   const p={id,originTileId:tileId,stateId:a.stateId,ideologyId:a.ideologyId,formedYear:w.year,status:'active',supporters:a.supporters+b.supporters,supportShare:Math.min(1,a.supportShare+b.supportShare),parentPartyIds:[a.id,b.id],factions:[a,b].map(r=>({parentPartyId:r.id,foundingSupporters:r.supporters}))}
   close(a,'merged');close(b,'merged');a.successorPartyIds=[id];b.successorPartyIds=[id];add(p)
   subjectIds=[a.id,b.id,id];kind='party-merged'
  }else{
   const p=byId.get(chosen.parentPartyId),children=chosen.factions.map((f,i)=>({id:f.factionId,originTileId:tileId,stateId:p.stateId,...(p.ideologyId===undefined?{}:{ideologyId:p.ideologyId}),formedYear:w.year,status:'active',supporters:f.supporters,supportShare:p.supportShare*f.supporters/p.supporters,parentPartyIds:[p.id],factionAncestorId:p.factions[i].parentPartyId}))
   close(p,'split');p.successorPartyIds=children.map(c=>c.id);children.forEach(add);subjectIds=[p.id,...p.successorPartyIds];kind='party-split'
  }
  const regionIds=t.regionId?[t.regionId]:[]
  w.annualChronicle.push({...describeHistoricalEvent({eventId:uid(kind,tileId,w.year),start:w.year,end:w.year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds}),kind,assessmentLawId:chosen.lawId})
 }
 validatePrototypePartySupport(w)
}
