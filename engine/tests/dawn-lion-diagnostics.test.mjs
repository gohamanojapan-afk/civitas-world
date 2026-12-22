import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {initializeDawn,stepDawn,runDawn} from '../../controller/dawn-landscape.mjs'
import {createLionDiagnostics,lionOccupancy} from '../../controller/dawn-lion-diagnostics.mjs'
const base=new URL('../../evaluation/dawn-landscape-v1/',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL(name,base),'utf8'))
test('occupied graph distinguishes single resident from isolated occupied component',()=>{
 const land={patches:[{neighbors:[1]},{neighbors:[0,2]},{neighbors:[1,3]},{neighbors:[2]}]}
 const state={animals:[1,5,0,3].map(n=>[0,0,0,0,n])}
 assert.deepEqual(lionOccupancy(land,state),{population:9,occupiedPatches:3,singletonPatches:1,components:2,largestComponent:2,isolatedPatches:1})
})
test('optional diagnostics leave state and original evidence exactly unchanged',async()=>{
 const land=await read('map.json'),s=initializeDawn(land)
 const a=stepDawn(land,s),b=stepDawn(land,s,{lionDiagnostics:true})
 assert.deepEqual(a.state,b.state);assert.deepEqual(a.evidence,b.evidence);assert.equal(a.lionRows,undefined)
 assert.equal(b.lionRows.reduce((n,x)=>n+x.natural+x.stress,0),a.evidence.deaths[4])
 for(const x of b.lionRows){
  assert.ok(x.fed>=0&&x.fed<=1&&x.fit>=0&&x.fit<=1&&x.tf>=0&&x.tf<=1)
  assert.ok(Math.abs(x.fit-x.waterFactor*x.thermalFactor)<1e-12)
  assert.ok(x.territoryBirthLoss+x.singletonBirthLoss<=x.potentialBirths+1e-12)
  if(x.survivors<2)assert.equal(x.born,0)
 }
})
test('annual accounting and weighted exposures; observer does not change replay',async()=>{
 const land=await read('map.json'),diag=createLionDiagnostics(land)
 const a=runDawn(land,{years:3}),b=runDawn(land,{years:3,onLionQuarter:diag.observe})
 assert.deepEqual(a,b)
 const d=diag.finish();assert.equal(d.annual.length,3);let opening=d.initial.population
 for(const x of d.annual){
  assert.equal(opening+x.births-x.naturalDeaths-x.stressDeaths-x.moveDeaths,x.population);opening=x.population
  for(const k of ['fedExposure','fitExposure','waterExposure','thermalExposure','territoryExposure'])assert.ok(x[k]<=x.exposure+1e-8)
 }
 assert.equal(d.total.naturalDeaths+d.total.stressDeaths,a.totals.deaths[4])
})
test('stored five diagnostic arms reproduce frozen annual populations and totals',async()=>{
 const dir=new URL('../../evaluation/dawn-lion-diagnostics-v1/',import.meta.url)
 const summary=JSON.parse(await readFile(new URL('summary.json',dir),'utf8'))
 assert.equal(summary.summary.length,5)
 for(const a of summary.summary){
  const raw=await readFile(new URL(a.name+'.json',dir),'utf8')
  assert.equal(createHash('sha256').update(raw).digest('hex'),summary.hashes[a.name+'.json'])
  const {columns,rows}=JSON.parse(raw),control=await read(a.name+'.json')
  assert.equal(rows.length,300);let opening=a.initial.population
  for(const row of rows){
   const x=Object.fromEntries(columns.map((k,i)=>[k,row[i]]))
   assert.equal(x.population,control.annual[x.year].animals[4])
   assert.equal(opening+x.births-x.naturalDeaths-x.stressDeaths-x.moveDeaths,x.population);opening=x.population
  }
  assert.equal(a.total.naturalDeaths+a.total.stressDeaths,control.totals.deaths[4])
  assert.equal(a.total.births,control.totals.births[4]);assert.equal(a.total.moveDeaths,control.totals.moveDeaths[4])
  assert.equal(Math.ceil(a.extinctionQuarter/4),control.annual.find(x=>x.animals[4]===0).year)
 }
})
