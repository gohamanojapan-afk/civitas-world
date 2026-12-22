import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {initializeDawn,runDawn,createDawnGenesis} from '../controller/dawn-landscape.mjs'
import {createLionDiagnostics} from '../controller/dawn-lion-diagnostics.mjs'
import {defaultLionParameters,resolveLionParameters,lionSensitivityCases} from '../controller/dawn-lion-parameters.mjs'
const base=new URL('../evaluation/dawn-landscape-v1/',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL(name,base),'utf8'))
const sha=raw=>createHash('sha256').update(raw).digest('hex')
const baseline=await read('summary.json'),land=await read('map.json')
for(const [name,hash] of Object.entries(baseline.hashes))assert.equal(sha(await readFile(new URL(name,base))),hash)
const previous=new URL('../evaluation/dawn-lion-diagnostics-v1/',import.meta.url)
const previousSummary=JSON.parse(await readFile(new URL('summary.json',previous),'utf8'))
for(const [name,hash] of Object.entries(previousSummary.hashes))assert.equal(sha(await readFile(new URL(name,previous))),hash)
const out=new URL('../evaluation/dawn-lion-sensitivity-v1/',import.meta.url)
await mkdir(out,{recursive:true})
const summary=[],hashes={}
for(const seed of [42,137]){
 const control=await read(seed===42?'D.json':'D137.json')
 const initial=initializeDawn(land,{seed,arm:'D'}),cases=[]
 for(const c of lionSensitivityCases){
  const diag=createLionDiagnostics(land),parameters=resolveLionParameters(c.overrides)
  const start=c.id==='baseline'?initial:{...initial,lionParameters:parameters}
  const r=runDawn(land,{start,years:300,onLionQuarter:diag.observe})
  const d=diag.finish()
  assert.deepEqual(r.annual[0],control.annual[0])
  if(c.id==='baseline'){
   for(const k of ['annual','frames','totals','last100'])assert.deepEqual(r[k],control[k])
   const old=previousSummary.summary.find(x=>x.name===(seed===42?'D':'D137'))
   assert.deepEqual(d.total,old.total);assert.equal(d.extinctionQuarter,old.extinctionQuarter)
   if(seed===42){assert.deepEqual(r.state,(await read('nature.json')).state);assert.deepEqual(createDawnGenesis(land,r.state),await read('genesis.json'))}
  }
  const annual=r.annual.map((x,i)=>[x.year,...x.animals,i===0?d.initial.occupiedPatches:d.annual[i-1].occupiedPatches])
  const tail=annual.slice(-100),last=d.total
  const result={id:c.id,seed,parameters,initial:annual[0][5],final:annual.at(-1)[5],extinctionQuarter:d.extinctionQuarter,meanLast100:tail.reduce((n,x)=>n+x[5],0)/tail.length,minLast100:Math.min(...tail.map(x=>x[5])),maxLast100:Math.max(...tail.map(x=>x[5])),occupiedFinal:annual.at(-1)[6],births:last.births,naturalDeaths:last.naturalDeaths,stressDeaths:last.stressDeaths,moveDeaths:last.moveDeaths,foodSatisfaction:last.exposure?last.fedExposure/last.exposure:null,territoryFactor:last.exposure?last.territoryExposure/last.exposure:null,finalGuilds:r.annual.at(-1).animals}
  cases.push({id:c.id,annual});summary.push(result)
  console.log(seed,c.id,'final',result.final,'extinctionQ',result.extinctionQuarter,'mean100',result.meanLast100)
 }
 const raw=JSON.stringify({seed,columns:['year','hare','gazelle','wild-bovid','fox-type','lion-type','lionOccupiedPatches'],cases})+'\n'
 const name='seed-'+seed+'.json';await writeFile(new URL(name,out),raw);hashes[name]=sha(raw)
}
await writeFile(new URL('summary.json',out),JSON.stringify({schema:'civitas-dawn-lion-sensitivity-v1',years:300,tiles:land.tiles.length,patches:land.patches.length,arm:'D',defaultParameters:defaultLionParameters,baselineReplayIdentical:true,summary,hashes},null,2)+'\n')
