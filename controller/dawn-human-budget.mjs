import {validateDawnState} from './dawn-landscape.mjs'
import {humanQuarterBudget,allocateHumanHours,humanDefaults} from '../engine/src/models/dawn-human-budget.mjs'
// Planning only: no food/water is produced or consumed, no ecological clock advances.
export function planDawnHumanQuarter(land,genesis,{parameters=humanDefaults,requestsByTribe={}}={}){
 validateDawnState(land,genesis.nature)
 if(genesis.schema!=='civitas-dawn-genesis-v1'||!Array.isArray(genesis.humans))throw Error('invalid genesis')
 const seen=new Set()
 return genesis.humans.map(h=>{
  if(seen.has(h.id)||!land.patches.some(p=>p.id===h.patchId&&p.tileId===h.tileId))throw Error('invalid tribe location or duplicate')
  seen.add(h.id)
  const budget=humanQuarterBudget(h.population,parameters)
  const loss=h.injuryLostHours??0
  if(!Number.isSafeInteger(loss)||loss<0||loss>budget.workerHours)throw Error('invalid injury labor loss')
  budget.workerHours-=loss
  return {id:h.id,tileId:h.tileId,patchId:h.patchId,...budget,work:allocateHumanHours(budget,requestsByTribe[h.id]??[]),waterSupplyLiters:null,foodSupplyKcal:null}
 })
}
