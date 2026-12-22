import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {deriveEcologyHabitat,simulateEcology,ecologyWindow,guilds} from '../controller/dawn-ecology.mjs'
const geo=await loadFixedScenarioGeography(),scope=JSON.parse(await readFile(new URL('../world/scenarios/nile-sahara-scope-v2.json',import.meta.url),'utf8'))
const chosen=[['hex:26948','Nile delta'],['hex:26433','Nile valley'],['hex:26701','Northern dry margin'],['hex:95736','Sahara semi-desert'],['hex:25515','Waterless desert']]
const tiles=new Map(geo.earth.tiles.map(t=>[t.id,t]))
const samples=chosen.map(([id,label])=>{
 if(!scope.areaCandidate.tileIds.includes(id))throw Error('sample scope mismatch')
 return {label,habitat:deriveEcologyHabitat(tiles.get(id),geo.runtime.tile(id))}
})
const history=['tile,arm,year,grassKg,browseKg,forbsKg,'+guilds.map(g=>g.id).join(',')],summary=[]
for(const {label,habitat:h} of samples){
 const arms=[]
 for(const seedScale of [.5,1,2]){
  const run=simulateEcology(h,{years:300,seed:42,seedScale})
  for(const row of run.history)history.push([h.id,seedScale,row.year,row.plants.grass.toFixed(3),row.plants.browse.toFixed(3),row.plants.forbs.toFixed(3),...guilds.map(g=>row.animals[g.id])].join(','))
  arms.push({seedScale,initial:run.history[0],year300:run.final,last100:ecologyWindow(run.history),totals:run.totals})
 }
 summary.push({label,habitat:h,arms})
 console.log(label,h.id,h.rainMm,h.water,arms.map(a=>({seedScale:a.seedScale,final:a.year300.animals,mean:Object.fromEntries(Object.entries(a.last100).map(([id,v])=>[id,Math.round(v.mean)]))})))
}
const out=new URL('../evaluation/dawn-ecology-samples-v1/',import.meta.url);await mkdir(out,{recursive:true})
const csv=history.join('\n')+'\n'
await writeFile(new URL('history.csv',out),csv)
await writeFile(new URL('summary.json',out),JSON.stringify({schema:'civitas-dawn-ecology-samples-v1',earthSource:geo.earth.source,years:300,seed:42,humans:0,historySha256:createHash('sha256').update(csv).digest('hex'),guilds,samples:summary,limitations:'Provisional modern climate, landcover and floodplain proxy; guilds not calibrated species; closed tiles; no migration or hunting; no historical reconstruction.'},null,2)+'\n')
