import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {buildDawnLandscape,runDawn,createDawnGenesis} from '../controller/dawn-landscape.mjs'
const geo=await loadFixedScenarioGeography(),scope=JSON.parse(await readFile(new URL('../world/scenarios/nile-sahara-scope-v2.json',import.meta.url),'utf8'))
const land=buildDawnLandscape(geo.earth,geo.runtime,scope.areaCandidate.tileIds)
const out=new URL('../evaluation/dawn-landscape-v1/',import.meta.url);await mkdir(out,{recursive:true})
const hashes={}
async function save(name,data){
 const raw=JSON.stringify(data)+'\n';await writeFile(new URL(name,out),raw);hashes[name]=createHash('sha256').update(raw).digest('hex')
}
await save('map.json',{earthSource:land.earthSource,tiles:land.tiles,patches:land.patches})
const summary=[]
for(const arm of ['A','B','C','D']){
 const start=Date.now(),r=runDawn(land,{arm,years:300,seed:42,onYear:y=>{if(y%100===0)console.log(arm,y)}})
 await save(arm+'.json',{arm,annual:r.annual,frames:r.frames,totals:r.totals,last100:r.last100})
 summary.push({arm,initial:r.annual[0],final:r.annual.at(-1),last100:r.last100,totals:r.totals})
 console.log(arm,JSON.stringify(r.annual.at(-1)),Math.round((Date.now()-start)/1000)+'s')
 if(arm==='D'){await save('nature.json',{schema:'civitas-dawn-nature-v1',earthSource:land.earthSource,state:r.state,humans:[]})
 await save('genesis.json',createDawnGenesis(land,r.state))}
}
// Independent seed on D. Same model, no retuning to the result.
const r=runDawn(land,{arm:'D',years:300,seed:137,onYear:y=>{if(y%100===0)console.log('D137',y)}})
await save('D137.json',{arm:'D',seed:137,annual:r.annual,frames:r.frames,totals:r.totals,last100:r.last100})
await save('summary.json',{schema:'civitas-dawn-landscape-v1',earthSource:land.earthSource,years:300,tileCount:land.tiles.length,patchCount:land.patches.length,seed:42,summary,independentSeed:{seed:137,final:r.annual.at(-1),last100:r.last100,totals:r.totals},hashes})
console.log('Done',land.tiles.length,land.patches.length)
