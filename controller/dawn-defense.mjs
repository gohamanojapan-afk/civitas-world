import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {settleDawnFood} from './dawn-food.mjs'
import {wildlifeCasualties} from '../engine/src/models/dawn-wildlife-risk.mjs'
import {guardProtection,shareGuardHours} from '../engine/src/models/dawn-defense.mjs'
// Compare one settlement's voluntary labor contributions, no imposed guard occupation.
export function compareDawnDefense(land,genesis,{requestsByTribe={},pledges=[],guardHours=0,deathValueHours=5400,injuryValueHours=120,effectiveness=12}={}){
 if(!Number.isFinite(deathValueHours)||deathValueHours<0||!Number.isFinite(injuryValueHours)||injuryValueHours<0)throw Error('invalid valuation')
 const plans=planDawnHumanQuarter(land,genesis,{requestsByTribe})
 if(!plans.length||plans.some(p=>p.patchId!==plans[0].patchId))throw Error('one settlement required')
 for(const id of Object.keys(requestsByTribe))if(!plans.some(p=>p.id===id))throw Error('unknown tribe')
 for(const p of pledges){const plan=plans.find(x=>x.id===p.id);if(!plan||p.hours>plan.work.allocations.filter(a=>['hare','gazelle','wild-bovid','forbs','fish'].includes(a.id)).reduce((n,a)=>n+a.allocated,0))throw Error('pledge exceeds productive labor')}
 const contributions=shareGuardHours(guardHours,pledges),requests={}
 for(const p of plans){
  let remaining=contributions.find(c=>c.id===p.id)?.hours??0
  const rows=p.work.allocations.map(a=>({id:a.id,hours:a.allocated}))
  for(const a of [...rows].reverse())if(['hare','gazelle','wild-bovid','forbs','fish'].includes(a.id)){const cut=Math.min(a.hours,remaining);a.hours-=cut;remaining-=cut}
  if(remaining)throw Error('unfunded guard hours')
  requests[p.id]=rows
 }
 const baseline=settleDawnFood(land,genesis,{requestsByTribe}),protectedFood=settleDawnFood(land,genesis,{requestsByTribe:requests})
 const i=land.patches.findIndex(p=>p.id===plans[0].patchId),workers=plans.reduce((n,p)=>n+p.workers,0)
 const outdoor=new Set(['hare','gazelle','wild-bovid','forbs','fish','water'])
 const exposedHours=plans.reduce((n,p)=>n+p.work.allocations.filter(a=>outdoor.has(a.id)).reduce((s,a)=>s+a.allocated,0),0)
 // Guards are themselves exposed; total outdoor hours unchanged.
 const protection=guardProtection(guardHours,exposedHours,{effectiveness})
 const input={animals:genesis.nature.animals[i],areaKm2:land.patches[i].areaKm2,workers,exposedHours,random:()=>1}
 const before=wildlifeCasualties(input),after=wildlifeCasualties({...input,protection})
 const avoidedInjuries=before.expectedInjuries-after.expectedInjuries,avoidedDeaths=before.expectedDeaths-after.expectedDeaths
 const benefitHours=avoidedInjuries*injuryValueHours+avoidedDeaths*deathValueHours
 const foodCostKcal=baseline.receipts.reduce((n,x)=>n+x.foodKcal,0)-protectedFood.receipts.reduce((n,x)=>n+x.foodKcal,0)
 return {guardHours,contributions,protection,exposedHours,before,after,avoidedInjuries,avoidedDeaths,benefitHours,netHours:benefitHours-guardHours,foodCostKcal,baselineFood:baseline.food,protectedFood:protectedFood.food}
}
