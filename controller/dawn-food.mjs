import {harvestWithFish,spinupFish} from './dawn-fish.mjs'
import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {settleFoodQuarter} from '../engine/src/models/dawn-food.mjs'
export function integrateAquaticGenesis(land,genesis){
 if(genesis.aquatic||genesis.foodInventories||genesis.nature.quarter!==1200)throw Error('expected original genesis')
 return {...structuredClone(genesis),aquatic:spinupFish(land,1200),foodInventories:genesis.humans.map(h=>({id:h.id,lots:[]}))}
}
// Detached single-quarter settlement; does not advance ecology or demography.
export function settleDawnFood(land,genesis,{requestsByTribe={}}={}){
 const plans=planDawnHumanQuarter(land,genesis,{requestsByTribe})
 const requests=Object.fromEntries(plans.map(p=>[p.id,p.work.allocations.map(a=>({id:a.id==='dry'?'other':a.id,hours:a.allocated})).reduce((rows,a)=>{const existing=rows.find(x=>x.id===a.id);if(existing)existing.hours+=a.hours;else rows.push(a);return rows},[])]))
 for(const id of Object.keys(requestsByTribe))if(!plans.some(p=>p.id===id))throw Error('unknown tribe')
 const result=harvestWithFish(land,genesis,genesis.aquatic,{requestsByTribe:requests})
 const food=result.receipts.map(r=>{
  const p=plans.find(x=>x.id===r.id),opening=genesis.foodInventories.find(x=>x.id===r.id)
  if(!opening)throw Error('missing food inventory')
  return {id:r.id,...settleFoodQuarter({opening:opening.lots,harvest:r.rows.map(x=>({kind:x.activity==='fish'?'freshFish':x.activity==='forbs'?'freshPlant':'freshMeat',kcal:x.kcal})),requiredKcal:p.foodKcal,dryingHours:p.work.allocations.find(a=>a.id==='dry')?.allocated??0})}
 })
 return {...result,food,foodInventories:food.map(x=>({id:x.id,lots:x.closing}))}
}
