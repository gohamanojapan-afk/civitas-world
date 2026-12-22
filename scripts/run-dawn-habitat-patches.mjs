import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {simulateHabitatPatches} from '../controller/dawn-habitat-patches.mjs'
import {guilds,ecologyWindow} from '../controller/dawn-ecology.mjs'
const src=new URL('../evaluation/dawn-ecology-samples-v1/summary.json',import.meta.url)
const raw=await readFile(src,'utf8'),baseline=JSON.parse(raw)
const out=new URL('../evaluation/dawn-habitat-patches-v1/',import.meta.url)
await mkdir(out,{recursive:true})
const csv=['tile,scenario,seedScale,patch,year,grassKg,browseKg,forbsKg,'+guilds.map(g=>g.id).join(',')]
const pack=(h,arm,scenario,fraction=0)=>{
 const r=simulateHabitatPatches(h,{years:300,seed:42,seedScale:arm.seedScale,hypotheticalOasisFraction:fraction})
 for(const run of r.runs)for(const row of run.history)csv.push([h.id,scenario,arm.seedScale,run.habitat.kind,row.year,...['grass','browse','forbs'].map(k=>row.plants[k].toFixed(3)),...guilds.map(g=>row.animals[g.id])].join(','))
 const {history,final,totals,last100,runs}=r
 return {seedScale:arm.seedScale,initial:history[0],year300:final,last100,totals,patches:runs.map(p=>({habitat:p.habitat,initial:p.history[0],year300:p.final,last100:ecologyWindow(p.history),totals:p.totals}))}
}
const samples=baseline.samples.map(s=>({label:s.label,tileId:s.habitat.id,arms:s.arms.map(arm=>({baseline:{seedScale:arm.seedScale,initial:arm.initial,year300:arm.year300,last100:arm.last100},localized:pack(s.habitat,arm,'localized')}))}))
const dry=baseline.samples.find(s=>s.habitat.id==='hex:25515')
const sensitivity={tileId:dry.habitat.id,hypotheticalOasisFraction:.001,arms:dry.arms.map(a=>pack(dry.habitat,a,'hypothetical-oasis',.001))}
const history=csv.join('\n')+'\n'
await writeFile(new URL('history.csv',out),history)
await writeFile(new URL('summary.json',out),JSON.stringify({schema:'civitas-dawn-habitat-patches-v1',baseline:'evaluation/dawn-ecology-samples-v1/summary.json',baselineSha256:createHash('sha256').update(raw).digest('hex'),historySha256:createHash('sha256').update(history).digest('hex'),years:300,seed:42,humans:0,samples,sensitivity},null,2)+'\n')
for(const s of samples){
 const a=s.arms[1];console.log(s.label,s.tileId,'v1',a.baseline.year300.animals,'patches',a.localized.year300.animals)
 for(const p of a.localized.patches)console.log(' ',p.habitat.kind,p.habitat.areaKm2.toFixed(2),p.habitat.water.toFixed(3),p.year300.animals)
}
console.log('HYPOTHETICAL OASIS',sensitivity.arms[1].year300.animals)
