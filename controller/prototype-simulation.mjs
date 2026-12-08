import {readFile} from 'node:fs/promises'
import {loadPrototypeGeography} from '../world/load-geography-runtime.mjs'
import {initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
import {initializeAnnualCheckpoint,commitStoredAnnualBatch,loadAnnualCheckpoint} from './annual-checkpoint.mjs'
import {count} from '../engine/src/models/numeric.mjs'
export {initializeScenarioState,planScenarioYear} from './prototype-core.mjs'
export async function loadFixedScenarioGeography(bundlePath=process.env.CIVITAS_GEOGRAPHY_BUNDLE){
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8').then(JSON.parse)
 if(bundlePath){const bundle=JSON.parse(await readFile(bundlePath,'utf8'));if(!bundle.references.climate)bundle.references.climate=await read('world/data/climate-v1.json');return loadPrototypeGeography(p=>p==='local-bundle'?bundle:read(p),{localBundle:'local-bundle'})}
 return loadPrototypeGeography(read,{local:{climate:'world/data/climate-v1.json'}})
}
export async function runScenarioYears(path,geography,years,{checkpointEvery=1,onProfile}={}){
 count(years,'years');count(checkpointEvery,'checkpoint interval')
 if(checkpointEvery<1)throw new RangeError('positive checkpoint interval required')
 if(onProfile!==undefined&&typeof onProfile!=='function')throw new TypeError('profile callback required')
 if(years===0)return loadAnnualCheckpoint(path)
 let state
 for(let done=0;done<years;){
  const size=Math.min(checkpointEvery,years-done)
  const r=await commitStoredAnnualBatch(path,size,s=>planScenarioYear(s,geography))
  state=r.state;done+=size
  if(onProfile)onProfile(r.profile)
 }
 return state
}
export async function startScenario(path,geography,settings={}){
 await initializeAnnualCheckpoint(path,initializeScenarioState(geography,settings))
 return loadAnnualCheckpoint(path)
}
