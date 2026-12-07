import {readFile} from 'node:fs/promises'
import {createFixedScenarioGeography,initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
import {initializeAnnualCheckpoint,commitStoredAnnualTick,loadAnnualCheckpoint} from './annual-checkpoint.mjs'
import {count} from '../engine/src/models/numeric.mjs'
export {initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
const load=n=>readFile(new URL('../world/data/'+n+'-v1.json',import.meta.url),'utf8').then(JSON.parse)
export async function loadFixedScenarioGeography(){
 return createFixedScenarioGeography(...await Promise.all(['earth','climate','surface-fractions'].map(load)))
}
export async function runScenarioYears(path,geography,years){
 count(years,'years');let state=await loadAnnualCheckpoint(path)
 for(let i=0;i<years;i++){
  const p=planScenarioYear(state,geography)
  const r=await commitStoredAnnualTick(path,state.world.year,p.requests,[],p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy)
  state=r.state
 }
 return state
}
export async function startScenario(path,geography,settings={}){
 await initializeAnnualCheckpoint(path,initializeScenarioState(geography,settings))
 return loadAnnualCheckpoint(path)
}
