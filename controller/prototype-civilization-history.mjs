// The original six permanent lineage records remain unchanged. Current
// authority belongs to the institution, not its state or physical city.
import {configuredAuthorityAfter,configuredOriginalLineageAssessment} from '../engine/src/models/configured-persons.mjs'
import {authorityAfter} from '../engine/src/models/sm10.mjs'
import {fraction} from '../engine/src/models/numeric.mjs'
import {evaluateAuthorityRelocation,evaluateAuthorityReturn} from '../codex/src/authority-restoration-laws.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {reviewHistoricalMovement} from '../codex/src/war-civilian-governance.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
// Explicit approved decisions apply on the detached annual state. Three
// distinct ended liberation failures must be recorded before relocation.
// Ordinary ceasefires or unresolved outcomes are never inferred as failures.
export function applyPrototypeAuthorityDecisions(world,requests=[]){
 if(!Array.isArray(requests))throw RangeError('authority decisions array')
 if(!requests.length)return
 const entities=world.entities??{},lineages=new Map((entities.civilizations??[]).map(c=>[c.id,c])),authorities=new Map((entities.authorities??[]).map(a=>[a.id,a])),cities=new Map((entities.settlements??[]).map(c=>[c.id,c])),tiles=new Map(world.tiles.map(t=>[t.id,t])),states=new Map((entities.nations??[]).map(n=>[n.id,n])),wars=new Map((entities.wars??[]).map(w=>[w.id,w])),used=new Set(),decisions=new Set()
 const controlled=t=>t&&t.legalOwnerId&&t.legalOwnerId===t.effectiveControllerId&&states.get(t.legalOwnerId)?.status==='active'
 const viable=(city,t)=>controlled(t)&&!['ended','abandoned','destroyed'].includes(city.status)&&city.population>0&&!t.annualSocial?.foodDisrupted&&t.annualSocial?.government?.institutionTrust>=.5
 for(const x of requests){
  const lineage=lineages.get(x?.civilizationId),a=authorities.get(lineage?.authorityId),origin=cities.get(lineage?.originalCityId),current=cities.get(a?.seatSettlementId),target=cities.get(x?.targetSettlementId),host=tiles.get(target?.tileId),home=tiles.get(origin?.tileId)
  if(!a||!origin||!current||!target||target.id===current.id||used.has(a.id)||typeof x.id!=='string'||!x.id||decisions.has(x.id)||a.seatHistory?.some(r=>r.decisionId===x.id)||x.approved!==true||x.hostApproved!==true||!viable(target,host))throw RangeError('authority decision conditions')
  let law
  if(x.kind==='relocate'){
   if(current.id!==origin.id||target.id===origin.id||typeof x.movementId!=='string'||!x.movementId)throw RangeError('authority relocation origin')
   const records=(entities.liberationRecords??[]).filter(r=>r.movementId===x.movementId&&r.civilizationId===lineage.id)
   const originStates=new Set((entities.nations??[]).filter(n=>n.originalCivilizationId===lineage.id).map(n=>n.id))
   for(const r of records)if(r.status==='ended'&&(wars.get(r.warId)?.status!=='ended'||!wars.get(r.warId)?.parties?.some(id=>originStates.has(id))))throw RangeError('unverified liberation war record')
   law=evaluateAuthorityRelocation({originCityId:origin.id,hostCityId:target.id,institutionId:a.id,hostDecisionRef:x.id,resourceAssessmentRef:target.id,movementId:x.movementId,civilizationId:lineage.id,records,reviewRef:x.id,authorityRef:a.id,relocationRef:x.id,reconstructionRef:target.id,approved:true,conditions:[{id:'actual-host-approval-and-capacity',met:true}],hazardPerYear:0})
  }else if(x.kind==='return'){
   if(target.id!==origin.id||!controlled(home)||states.get(home.legalOwnerId)?.originalCivilizationId!==lineage.id)throw RangeError('original city not restored')
   law=evaluateAuthorityReturn({institutionId:a.id,currentCityId:current.id,originalCityId:origin.id,agreementRef:x.id,resourceAssessmentRef:target.id,decisionRef:x.id,route:'peaceful',returnConditionsMet:true,approved:true,conditions:[{id:'actual-host-approval-and-capacity',met:true}],hazardPerYear:0})
  }else throw RangeError('unknown authority decision')
  if(!law.eligible)throw RangeError('authority law not eligible')
  const history=a.seatHistory??=[]
  if(history.length&&history.at(-1).year>=world.year)throw RangeError('one authority move per year')
  history.push({year:world.year,from:current.id,to:target.id,kind:x.kind,decisionId:x.id,assessmentLawId:law.lawId,...(x.decisionMode?{decisionMode:x.decisionMode}:{})})
  a.seatSettlementId=target.id;used.add(a.id);decisions.add(x.id)
  const regionIds=[...new Set([tiles.get(current.tileId)?.regionId,host.regionId].filter(Boolean))]
  world.annualChronicle.push({...describeHistoricalEvent({eventId:JSON.stringify(['authority-'+x.kind,a.id,world.year]),start:world.year,end:world.year,fields:['politics','state'],regionIds,affectedRegionIds:regionIds,subjectIds:[a.id,lineage.id,current.id,target.id]}),kind:'authority-'+x.kind,assessmentLawId:law.lawId,decisionId:x.id,preserveOriginalLineage:true,automaticSovereigntyChange:false})
 }
}
// Provisional autonomous decisions: a viable home or host within the
// lineage's own active state, independent consent draws, and existing
// verified liberation records. No failed wars, external consent, or
// territorial changes are manufactured.
export function planPrototypeAuthorityDecisions(world){
 if(!world.prototypeCivilizationHistory)return []
 const e=world.entities??{},records=e.liberationRecords??[],authorities=e.authorities??[]
 if(!records.length&&!authorities.some(a=>a.seatHistory?.length))return []
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),cities=new Map((e.settlements??[]).map(s=>[s.id,s])),byAuthority=new Map(authorities.map(a=>[a.id,a])),states=new Map((e.nations??[]).map(n=>[n.id,n])),wars=new Map((e.wars??[]).map(w=>[w.id,w])),requests=[]
 const viable=(c,t,lineage)=>c&&t&&c.population>0&&!['ended','abandoned','destroyed'].includes(c.status)&&t.legalOwnerId===t.effectiveControllerId&&states.get(t.legalOwnerId)?.status==='active'&&states.get(t.legalOwnerId)?.originalCivilizationId===lineage.id&&!t.annualSocial?.foodDisrupted&&t.annualSocial?.government?.institutionTrust>=.5
 for(const lineage of e.civilizations??[]){
  const a=byAuthority.get(lineage.authorityId),home=cities.get(lineage.originalCityId),t=tiles.get(home?.tileId)
  if(!a||!home||!t||a.seatHistory?.at(-1)?.year>=world.year)continue
  let kind,target,movementId
  if(a.seatSettlementId!==home.id){
   if(!viable(home,t,lineage))continue
   kind='return';target=home
  }else{
   if(viable(home,t,lineage))continue
   const own=new Set((e.nations??[]).filter(n=>n.originalCivilizationId===lineage.id).map(n=>n.id))
   const relevant=records.filter(r=>r.civilizationId===lineage.id)
   for(const id of new Set(relevant.map(r=>r.movementId))){
    const rows=relevant.filter(r=>r.movementId===id)
    if(typeof id!=='string'||!id||rows.some(r=>r.status==='ended'&&(wars.get(r.warId)?.status!=='ended'||!wars.get(r.warId)?.parties?.some(n=>own.has(n)))))continue
    if(reviewHistoricalMovement({movementId:id,civilizationId:lineage.id,records:rows}).reviewRequired){movementId=id;break}
   }
   if(!movementId)continue
   for(const c of cities.values()){
    const host=tiles.get(c.tileId)
    if(c.id===home.id||!viable(c,host,lineage))continue
    if(!target||c.population>target.population||c.population===target.population&&c.id<target.id)target=c
   }
   if(!target)continue
   kind='relocate'
  }
  const host=tiles.get(target.tileId),trust=host.annualSocial.government.institutionTrust
  // Provisional annual willingness: 10% times trust, with independent
  // institutional and host decisions rather than an automatic move.
  if(draw(world.seed,world.year,a.id,'authority-'+kind)>=.1*trust||draw(world.seed,world.year,target.id,'host-'+kind)>=trust)continue
  requests.push({id:JSON.stringify(['autonomous-authority',a.id,world.year]),kind,civilizationId:lineage.id,targetSettlementId:target.id,...(movementId?{movementId}:{}),approved:true,hostApproved:true,decisionMode:'provisional-autonomous'})
 }
 return requests
}
export function updatePrototypeCivilizationHistory(world){
 if(!world.prototypeCivilizationHistory)return
 const lineages=world.entities.civilizations??[],authorities=new Map((world.entities.authorities??[]).map(a=>[a.id,a])),cities=new Map((world.entities.settlements??[]).map(s=>[s.id,s])),tiles=new Map(world.tiles.map(t=>[t.id,t])),rows=[]
 for(const lineage of lineages){
  const a=authorities.get(lineage.authorityId),city=cities.get(a?.seatSettlementId),t=tiles.get(city?.tileId)
  if(!a||!t)throw Error('missing civilization seat')
  const p=t.annualSocial,loss=clamp((Number(p.foodDisrupted)+p.fatigue)/2),achievement=[p.support[0],p.faith,clamp((t.science?.knowledge??0)/10),clamp(p.capital/100),p.government.performanceLegitimacy,p.significance]
  const kinds=[null,'religious','academic','economic','political','historical']
  const prior=a.profile.map(x=>fraction(x/100,'authority'))
  // Ideological authority has no approved configured half-life. Use an
  // explicitly provisional .03/year rather than silently selecting another kind.
  a.profile=prior.map((current,i)=>100*(i===0?authorityAfter(current,achievement[i],loss,.03,.03,1):configuredAuthorityAfter({kind:kinds[i],current,achievement:achievement[i],loss,gainMultiplier:1,lossMultiplier:1,titleAbuse:0,years:1})))
  rows.push({civilizationId:lineage.id,authorityId:a.id,seatSettlementId:city.id,profile:[...a.profile],population:city.population??0,stage:city.stage??null,prosperity:p.prosperity,knowledge:t.science?.knowledge??0,capital:p.capital})
 }
 const shares=configuredOriginalLineageAssessment({lineageIds:rows.map(r=>r.civilizationId),matrix:rows.map(r=>r.profile),failedLiberations:0}).shares
 const history=world.civilizationHistory??=[]
 if(history.length&&history.at(-1).year!==world.year-1)throw Error('civilization history continuity')
 history.push({year:world.year,rows:rows.map((r,i)=>({...r,relativeAuthority:shares[i]}))})
 validatePrototypeCivilizationHistory(world)
}
export function validatePrototypeCivilizationHistory(world){
 if(!world.prototypeCivilizationHistory)return
 const history=world.civilizationHistory??[],ids=(world.entities.civilizations??[]).map(c=>c.id)
 if(history.length!==world.year||ids.length!==6)throw Error('civilization history coverage')
 // Older rows remain immutable in the detached annual state; validate IDs,
 // years and normalized shares, independently from political sovereignty.
 for(const [i,h] of history.entries()){if(h.year!==i+1||h.rows.length!==6||h.rows.some((r,j)=>r.civilizationId!==ids[j]||r.profile.length!==6||r.relativeAuthority.length!==6))throw Error('civilization history identity');for(const r of h.rows){r.profile.forEach(x=>fraction(x/100,'authority'));r.relativeAuthority.forEach(x=>fraction(x,'authority share'))}}
}
