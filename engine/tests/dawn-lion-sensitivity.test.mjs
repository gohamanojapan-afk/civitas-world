import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {initializeDawn,stepDawn,runDawn,validateDawnState,createDawnGenesis} from '../../controller/dawn-landscape.mjs'
import {defaultLionParameters,resolveLionParameters,lionSensitivityCases} from '../../controller/dawn-lion-parameters.mjs'
const base=new URL('../../evaluation/dawn-landscape-v1/',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL(name,base),'utf8'))
test('one factor per case, exactly two contrasts, reject invalid overrides',()=>{
 assert.equal(lionSensitivityCases.length,11)
 for(const c of lionSensitivityCases){
  const p=resolveLionParameters(c.overrides)
  assert.equal(Object.keys(p).filter(k=>p[k]!==defaultLionParameters[k]).length,c.id==='baseline'?0:1)
 }
 for(const bad of [{foo:1},{foodKg:0},{territoryKm2:-1},{birth:1.1},{death:-.1},{minBreeders:0},{minBreeders:1.5},{birth:NaN},null])
  assert.throws(()=>resolveLionParameters(bad))
})
test('matched starting stocks; explicit defaults replay same evidence and state',async()=>{
 const land=await read('map.json'),s=initializeDawn(land)
 const alternate=initializeDawn(land,{lionParameters:{foodKg:90}})
 const {lionParameters:_,...same}=alternate;assert.deepEqual(same,s)
 const a=stepDawn(land,s),b=stepDawn(land,{...s,lionParameters:defaultLionParameters})
 const {lionParameters:__,...state}=b.state
 assert.deepEqual(a.state,state);assert.deepEqual(a.evidence,b.evidence)
 const c=stepDawn(land,alternate)
 assert.notDeepEqual(c.state.animals,a.state.animals)
 assert.deepEqual(initializeDawn(land),s)
})
test('experimental parameter metadata survives save/resume; no mid-run change or genesis',async()=>{
 const land=await read('map.json'),a=runDawn(land,{years:2,lionParameters:{territoryKm2:15}})
 const b=runDawn(land,{years:2,start:JSON.parse(JSON.stringify(a.state))})
 const c=runDawn(land,{years:4,lionParameters:{territoryKm2:15}})
 assert.deepEqual(b.state,c.state)
 assert.throws(()=>runDawn(land,{years:1,start:a.state,lionParameters:{death:.01}}))
 assert.throws(()=>validateDawnState(land,{...a.state,lionParameters:{birth:-1}}))
 assert.throws(()=>createDawnGenesis(land,{...a.state,quarter:1200}),/experimental/)
})
test('breeding threshold and territory diagnostic change without spontaneous generation',async()=>{
 const land=await read('map.json'),s=initializeDawn(land)
 const a=stepDawn(land,{...s,lionParameters:{territoryKm2:15}},{lionDiagnostics:true})
 const b=stepDawn(land,{...s,lionParameters:{territoryKm2:60}},{lionDiagnostics:true})
 assert.ok(a.lionRows.some((x,i)=>x.tf>b.lionRows[i].tf))
 const zero={...s,animals:s.animals.map(a=>a.map((n,j)=>j===4?0:n)),lionParameters:{minBreeders:1}}
 const r=stepDawn(land,zero);assert.equal(r.evidence.births[4],0)
 assert.ok(r.state.animals.every(a=>a[4]===0))
 const singleton={...s,animals:s.animals.map(a=>a.map((n,j)=>j===4?Math.min(1,n):n)),arm:'A'}
 const options={birth:1,death:0,territoryKm2:.01,foodKg:1}
 const one=stepDawn(land,{...singleton,lionParameters:{...options,minBreeders:1}},{lionDiagnostics:true})
 const two=stepDawn(land,{...singleton,lionParameters:{...options,minBreeders:2}},{lionDiagnostics:true})
 assert.ok(one.evidence.births[4]>0);assert.equal(two.evidence.births[4],0)
})
test('stored experiment: 22 runs, correct hashes, terminal metrics, frozen replay and accounting',async()=>{
 const dir=new URL('../../evaluation/dawn-lion-sensitivity-v1/',import.meta.url)
 const d=JSON.parse(await readFile(new URL('summary.json',dir),'utf8'))
 assert.equal(d.summary.length,22);assert.deepEqual(d.defaultParameters,defaultLionParameters)
 for(const seed of [42,137]){
  const name='seed-'+seed+'.json',raw=await readFile(new URL(name,dir),'utf8')
  assert.equal(createHash('sha256').update(raw).digest('hex'),d.hashes[name])
  const {cases}=JSON.parse(raw),control=await read(seed===42?'D.json':'D137.json')
  assert.deepEqual(cases.map(c=>c.id),lionSensitivityCases.map(c=>c.id))
  for(const c of cases){
   const s=d.summary.find(x=>x.seed===seed&&x.id===c.id)
   assert.deepEqual(s.parameters,resolveLionParameters(lionSensitivityCases.find(x=>x.id===c.id).overrides))
   assert.equal(c.annual.length,301);assert.deepEqual(c.annual[0].slice(1,6),control.annual[0].animals)
   assert.ok(c.annual.every((row,i)=>row[0]===i&&row.slice(1).every(n=>Number.isSafeInteger(n)&&n>=0)))
   assert.deepEqual(c.annual.at(-1).slice(1,6),s.finalGuilds)
   assert.equal(c.annual.at(-1)[5],s.final)
   assert.equal(s.initial+s.births-s.naturalDeaths-s.stressDeaths-s.moveDeaths,s.final)
   assert.equal(s.meanLast100,c.annual.slice(-100).reduce((n,x)=>n+x[5],0)/100)
   assert.equal(s.extinctionQuarter===null?null:Math.ceil(s.extinctionQuarter/4),c.annual.find(x=>x[5]===0)?.[0]??null)
   if(c.id==='baseline')assert.deepEqual(c.annual.map(x=>x.slice(0,6)),control.annual.map(x=>[x.year,...x.animals]))
  }
 }
})
