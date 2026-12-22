import {fishDefaults,fishCapacity,fishQuarter,fishCatch} from '../engine/src/models/dawn-fish.mjs'
import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {harvestDawnQuarter} from './dawn-human-harvest.mjs'
// Separate aquatic checkpoint; never mutate the approved terrestrial genesis.
export function spinupFish(land,quarters=1200,c=fishDefaults){
 if(!Number.isSafeInteger(quarters)||quarters<0)throw RangeError('quarters')
 const capacity=land.patches.map(p=>fishCapacity(p,c)),stock=capacity.map(k=>k*.5)
 for(let q=0;q<quarters;q++)for(let i=0;i<stock.length;i++)stock[i]=fishQuarter(stock[i],capacity[i],c).stock
 return {quarter:quarters,patchIds:land.patches.map(p=>p.id),capacity,stock,parameters:{...c}}
}
export function harvestWithFish(land,genesis,aquatic,{requestsByTribe={}}={}){
 if(aquatic.quarter!==genesis.nature.quarter||aquatic.patchIds.length!==land.patches.length||aquatic.stock.length!==land.patches.length||aquatic.capacity.length!==land.patches.length)throw Error('aquatic checkpoint mismatch')
 for(let i=0;i<land.patches.length;i++){
  if(aquatic.patchIds[i]!==land.patches[i].id||aquatic.capacity[i]!==fishCapacity(land.patches[i],aquatic.parameters))throw Error('aquatic geography mismatch')
  fishCatch(aquatic.stock[i],aquatic.capacity[i],0,aquatic.parameters)
 }
 const plans=planDawnHumanQuarter(land,genesis,{requestsByTribe})
 const ids=new Set(plans.map(p=>p.id))
 for(const id of Object.keys(requestsByTribe))if(!ids.has(id))throw Error('unknown tribe')
 // Preserve the original shared allocation by replacing fishing with a reserved other duty.
 const terrestrial=Object.fromEntries(plans.map(p=>[p.id,p.work.allocations.filter(a=>a.id!=='fish').map(a=>({id:a.id,hours:a.allocated}))]))
 const result=harvestDawnQuarter(land,genesis,{requestsByTribe:terrestrial})
 const next=structuredClone(aquatic)
 for(const p of plans.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  const i=next.patchIds.indexOf(p.patchId),hours=p.work.allocations.find(a=>a.id==='fish')?.allocated??0
  const kg=fishCatch(next.stock[i],next.capacity[i],hours,next.parameters);next.stock[i]-=kg
  const row=result.receipts.find(x=>x.id===p.id),kcal=kg*next.parameters.kcalPerKg
  row.rows.push({activity:'fish',hours,heads:0,kg,kcal});row.foodKcal+=kcal;row.coverage=row.requiredKcal?row.foodKcal/row.requiredKcal:0;row.remainingHours=p.work.remaining
 }
 return {...result,aquatic:next}
}
