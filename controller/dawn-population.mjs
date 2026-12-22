import {evaluateDawnWildlife} from './dawn-wildlife.mjs'
import {populationQuarter} from '../engine/src/models/dawn-population.mjs'
export function settleDawnPopulation(land,genesis,{requestsByTribe={},seed=42}={}){
 const result=evaluateDawnWildlife(land,genesis,{requestsByTribe,seed})
 const demographics=genesis.humans.map(h=>{
  const c=result.casualties.find(x=>x.id===h.id),f=result.food.find(x=>x.id===h.id)
  let x=(seed^0x9e3779b9)>>>0;for(const ch of h.id)x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0
  const random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
  return {id:h.id,...populationQuarter({population:h.population,injured:h.injured??0,wildlifeDeaths:c.deaths,newInjuries:c.injured,requiredKcal:f.consumedKcal+f.unmetKcal,consumedKcal:f.consumedKcal,random})}
 })
 const humans=genesis.humans.map(h=>{const d=demographics.find(x=>x.id===h.id);return {...h,population:d.closingPopulation,injured:d.closingInjured,injuryLostHours:d.lostHours}})
 return {...result,humans,demographics}
}
