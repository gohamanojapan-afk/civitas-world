// The original six permanent lineage records remain unchanged. Current
// authority belongs to the institution, not its state or physical city.
import {configuredAuthorityAfter,configuredOriginalLineageAssessment} from '../engine/src/models/configured-persons.mjs'
import {authorityAfter} from '../engine/src/models/sm10.mjs'
import {fraction} from '../engine/src/models/numeric.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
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
