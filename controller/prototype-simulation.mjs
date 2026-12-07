import {readFile} from 'node:fs/promises'
import {loadPrototypeGeography} from '../world/load-geography-runtime.mjs'
import {initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
import {initializeAnnualCheckpoint,commitStoredAnnualTick,loadAnnualCheckpoint} from './annual-checkpoint.mjs'
import {count} from '../engine/src/models/numeric.mjs'
export {initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
export async function loadFixedScenarioGeography(bundlePath=process.env.CIVITAS_GEOGRAPHY_BUNDLE){
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8').then(JSON.parse)
 if(bundlePath){const bundle=JSON.parse(await readFile(bundlePath,'utf8'));if(!bundle.references.climate)bundle.references.climate=await read('world/data/climate-v1.json');return loadPrototypeGeography(p=>p==='local-bundle'?bundle:read(p),{localBundle:'local-bundle'})}
 return loadPrototypeGeography(read,{local:{climate:'world/data/climate-v1.json'}})
}
export async function runScenarioYears(path,geography,years){
 count(years,'years');let state=await loadAnnualCheckpoint(path)
 for(let i=0;i<years;i++){
  const p=planScenarioYear(state,geography)
  const r=await commitStoredAnnualTick(path,state.world.year,p.requests,p.transfers,p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy)
  state=r.state
 }
 return state
}
export async function startScenario(path,geography,settings={}){
 await initializeAnnualCheckpoint(path,initializeScenarioState(geography,settings))
 return loadAnnualCheckpoint(path)
}
