import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {settleDawnFood} from './dawn-food.mjs'
import {wildlifeCasualties} from '../engine/src/models/dawn-wildlife-risk.mjs'
function randomFor(seed,id){let x=seed>>>0;for(const c of id)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
export function evaluateDawnWildlife(land,genesis,{requestsByTribe={},seed=42}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295)throw Error('invalid seed')
 const plans=planDawnHumanQuarter(land,genesis,{requestsByTribe})
 const result=settleDawnFood(land,genesis,{requestsByTribe})
 const humans=structuredClone(genesis.humans),casualties=[]
 for(const p of plans){
  const i=land.patches.findIndex(x=>x.id===p.patchId),h=humans.find(x=>x.id===p.id)
  const exposedHours=p.work.allocations.filter(a=>['hare','gazelle','wild-bovid','forbs','fish','water'].includes(a.id)).reduce((n,a)=>n+a.allocated,0)
  const c=wildlifeCasualties({animals:genesis.nature.animals[i],areaKm2:land.patches[i].areaKm2,workers:p.workers,exposedHours,random:randomFor(seed,p.id)})
  h.population-=c.deaths
  casualties.push({id:p.id,exposedHours,...c,populationBefore:p.population,populationAfter:h.population})
 }
 return {...result,humans,casualties}
}
