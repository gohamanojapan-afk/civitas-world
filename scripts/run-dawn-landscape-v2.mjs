import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {runDawn,initializeDawn,createDawnGenesis,validateDawnState} from '../controller/dawn-landscape.mjs'
import {createLionDiagnostics} from '../controller/dawn-lion-diagnostics.mjs'
import {resolveLionParameters} from '../controller/dawn-lion-parameters.mjs'
const base=new URL('../evaluation/dawn-landscape-v1/',import.meta.url)
const read=async (url)=>JSON.parse(await readFile(url,'utf8'))
const land=await read(new URL('map.json',base))
const baseline=await read(new URL('summary.json',base))
const sha=raw=>createHash('sha256').update(raw).digest('hex')
for(const [name,hash] of Object.entries(baseline.hashes))assert.equal(sha(await readFile(new URL(name,base))),hash)
const sensitivity=await read(new URL('../evaluation/dawn-lion-sensitivity-v1/summary.json',import.meta.url))
const out=new URL('../evaluation/dawn-landscape-v2/',import.meta.url)
await mkdir(out,{recursive:true})
const parameters=resolveLionParameters({death:.015}),summary=[],hashes={}
async function save(name,data){const raw=JSON.stringify(data)+'\n';await writeFile(new URL(name,out),raw);hashes[name]=sha(raw)}
assert.equal(land.tiles.length,457)
for(const seed of [42,137]){
 const diag=createLionDiagnostics(land)
 const initial=initializeDawn(land,{seed,arm:'D',lionParameters:parameters})
 const r=runDawn(land,{start:initial,years:300,onLionQuarter:diag.observe})
 const d=diag.finish(),expected=sensitivity.summary.find(x=>x.seed===seed&&x.id==='death-0.015')
 assert.deepEqual(r.annual.at(-1).animals,expected.finalGuilds)
 assert.equal(d.extinctionQuarter,expected.extinctionQuarter)
 assert.equal(r.state.quarter,1200)
 assert.deepEqual(r.state.lionParameters,parameters)
 const previous=await read(new URL('../evaluation/dawn-lion-sensitivity-v1/seed-'+seed+'.json',import.meta.url))
 const annual=r.annual.map((x,i)=>[x.year,...x.animals,i===0?d.initial.occupiedPatches:d.annual[i-1].occupiedPatches])
 assert.deepEqual(annual,previous.cases.find(x=>x.id==='death-0.015').annual)
 await save('D'+seed+'.json',{seed,arm:'D',parameters,annual:r.annual,frames:r.frames,totals:r.totals,last100:r.last100})
 await save('nature-'+seed+'.json',{schema:'civitas-dawn-nature-v1',earthSource:land.earthSource,state:r.state,humans:[]})
 if(seed===42){
  const restored=JSON.parse(JSON.stringify(r.state));validateDawnState(land,restored)
  assert.deepEqual(restored,r.state)
  const genesis=createDawnGenesis(land,restored,{scenario:'v2'})
  assert.equal(genesis.humans.length,1);assert.equal(genesis.humans[0].population,100);assert.equal(genesis.humans[0].tileId,'hex:26433');assert.equal(genesis.humans[0].foodStockKg,0);assert.deepEqual(genesis.nature,r.state)
  assert.throws(()=>createDawnGenesis(land,restored));assert.throws(()=>createDawnGenesis(land,{...restored,lionParameters:{...parameters,death:.03}},{scenario:'v2'}))
  await save('genesis.json',genesis)
 }
 summary.push({seed,initial:r.annual[0],final:r.annual.at(-1),last100:r.last100,extinctionQuarter:d.extinctionQuarter})
}
await save('summary.json',{schema:'civitas-dawn-landscape-v2',tiles:457,years:300,parameters,summary,hashes})
console.log(JSON.stringify(summary))
