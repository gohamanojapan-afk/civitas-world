import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {validateDawnState} from './dawn-landscape.mjs'
import {butcherCarcass} from '../engine/src/models/dawn-carcass.mjs'
import {guilds} from './dawn-ecology.mjs'
import {huntYield,gatherYield} from '../engine/src/models/dawn-human-harvest.mjs'
// Provisional coefficients; no fishing, remote trips, storage, consumption or clock advance.
export const harvestActivities=Object.freeze({
 hare:Object.freeze({index:0,searchKm2PerHour:.002,success:.25,maxFraction:.15,kcalPerKg:1300}),
 gazelle:Object.freeze({index:1,searchKm2PerHour:.004,success:.15,maxFraction:.15,kcalPerKg:1400}),
 'wild-bovid':Object.freeze({index:2,searchKm2PerHour:.003,success:.08,maxFraction:.15,kcalPerKg:1800}),
 forbs:Object.freeze({index:2,edibleFraction:.05,kgPerHour:.5,kcalPerKg:500})
})
export function harvestDawnQuarter(land,genesis,{requestsByTribe={}}={}){
 const plans=planDawnHumanQuarter(land,genesis,{requestsByTribe})
 const ids=new Set(plans.map(p=>p.id))
 for(const [id,requests] of Object.entries(requestsByTribe)){
  if(!ids.has(id))throw Error('unknown tribe')
  for(const req of requests)if(!Object.hasOwn(harvestActivities,req.id)&&req.id!=='water'&&req.id!=='other')throw Error('unknown activity')
 }
 const nature=structuredClone(genesis.nature),receipts=[]
 // Stable explicit order; shared patch stocks are debited once, including across tribes.
 for(const p of plans.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  const i=land.patches.findIndex(x=>x.id===p.patchId),areaKm2=land.patches[i].areaKm2,rows=[]
  for(const a of p.work.allocations){
   const c=harvestActivities[a.id];if(!Object.hasOwn(harvestActivities,a.id))continue
   let heads=0,kg=0
   if(a.id==='forbs'){
    kg=gatherYield({stockKg:nature.plants[i][c.index],hours:a.allocated,...c})
    nature.plants[i][c.index]-=kg
   }else{
    heads=huntYield({stock:nature.animals[i][c.index],areaKm2,hours:a.allocated,...c})
    nature.animals[i][c.index]-=heads;kg=heads*guilds[c.index].carcassKg
   }
   rows.push({activity:a.id,hours:a.allocated,heads,kg,kcal:kg*c.kcalPerKg,...(a.id==='forbs'?{}:{carcass:butcherCarcass({activity:a.id,heads,meatKgPerHead:guilds[c.index].carcassKg})})})
  }
  const foodKcal=rows.reduce((n,x)=>n+x.kcal,0)
  receipts.push({id:p.id,patchId:p.patchId,rows,foodKcal,requiredKcal:p.foodKcal,coverage:p.foodKcal?foodKcal/p.foodKcal:0,remainingHours:p.work.remaining})
 }
 validateDawnState(land,nature)
 // Output is a detached transaction result, not a new genesis or a repeatable quarterly clock.
 return {nature,receipts}
}
