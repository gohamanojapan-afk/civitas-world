import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {settleDawnFood} from './dawn-food.mjs'
import {surveyHours,recallKnowledge} from '../engine/src/models/dawn-exploration.mjs'
function observe(land,g,i){const p=land.patches[i];return {patchId:p.id,observedQuarter:g.nature.quarter,waterProxy:p.water,river:p.river,lake:p.lake,animals:[...g.nature.animals[i]],plantsKg:[...g.nature.plants[i]],fishKg:g.aquatic.stock[i]}}
export function initializeDawnKnowledge(land,g){
 return g.humans.map(h=>({id:h.id,records:[observe(land,g,land.patches.findIndex(p=>p.id===h.patchId))]}))
}
// Only home and directly adjacent patches can be surveyed. Unfinished surveys reveal nothing.
export function exploreDawn(land,g,{requestsByTribe={},targetsByTribe={},knowledge=g.knowledge??initializeDawnKnowledge(land,g)}={}){
 const plans=planDawnHumanQuarter(land,g,{requestsByTribe})
 for(const id of [...Object.keys(requestsByTribe),...Object.keys(targetsByTribe)])if(!plans.some(p=>p.id===id))throw Error('unknown tribe')
 if(knowledge.length!==plans.length||new Set(knowledge.map(k=>k.id)).size!==plans.length)throw Error('invalid knowledge owners')
 const requests={},next=[],receipts=[]
 for(const p of plans){
  const home=land.patches.findIndex(x=>x.id===p.patchId),old=knowledge.find(k=>k.id===p.id)
  if(!old)throw Error('missing knowledge')
  const records=new Map(recallKnowledge(old.records,g.nature.quarter).map(({confidence,...r})=>[r.patchId,r]))
  const allocated=p.work.allocations.find(a=>a.id==='explore')?.allocated??0
  let remaining=allocated;const visited=[],targets=targetsByTribe[p.id]??[]
  if(new Set(targets).size!==targets.length)throw Error('duplicate target')
  for(const id of targets){
   const i=land.patches.findIndex(x=>x.id===id)
   if(i!==home&&!land.patches[home].neighbors.includes(i))throw Error('nonadjacent target')
   const cost=surveyHours(land.patches[i].areaKm2)
   if(cost>remaining)break
   remaining-=cost;records.set(id,observe(land,g,i));visited.push(id)
  }
  next.push({id:p.id,records:[...records.values()]})
  receipts.push({id:p.id,allocated,spent:allocated-remaining,unused:remaining,visited})
  const rows=p.work.allocations.map(a=>({id:a.id==='explore'?'other':a.id,hours:a.allocated}))
  requests[p.id]=rows.reduce((acc,a)=>{const x=acc.find(b=>b.id===a.id);if(x)x.hours+=a.hours;else acc.push(a);return acc},[])
 }
 const food=settleDawnFood(land,g,{requestsByTribe:requests})
 // Counterfactual removes exploration request, allowing later requested production to fill capacity.
 const baseline=settleDawnFood(land,g,{requestsByTribe:Object.fromEntries(plans.map(p=>[p.id,(requestsByTribe[p.id]??[]).filter(a=>a.id!=='explore')]))})
 return {...food,knowledge:next,exploration:receipts,foodCostKcal:baseline.receipts.reduce((n,r)=>n+r.foodKcal,0)-food.receipts.reduce((n,r)=>n+r.foodKcal,0)}
}
