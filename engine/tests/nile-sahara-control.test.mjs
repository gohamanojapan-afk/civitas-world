import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const read=p=>readFile(new URL('../../'+p,import.meta.url),'utf8')
const sha=s=>createHash('sha256').update(s).digest('hex')
test('frozen 457-tile control records every year, tile and reconciled regional total',async()=>{
 const [s,c,scopeText,releaseText]=await Promise.all(['evaluation/nile-sahara-control-v1/summary.json','evaluation/nile-sahara-control-v1/tile-years.csv','world/scenarios/nile-sahara-scope-v2.json','world/scenarios/nile-sahara-release-v2.json'].map(read))
 const summary=JSON.parse(s),scope=JSON.parse(scopeText),release=JSON.parse(releaseText)
 assert.equal(summary.sourceRevision,'4bf0997baee1dc8d8aa5ed64d27f2f0d53df29af')
 assert.equal(summary.scopeSha256,sha(scopeText));assert.equal(summary.releaseSha256,sha(releaseText))
 assert.equal(summary.years,20);assert.equal(summary.seed,release.settings.seed)
 const [header,...lines]=c.trimEnd().split('\n'),keys=header.split(','),byYear=new Map()
 for(const line of lines){
  const a=line.split(',');assert.equal(a.length,keys.length)
  const r=Object.fromEntries(keys.map((k,i)=>[k,i===1||i===2?a[i]:a[i]===''?null:Number(a[i])]))
  const rows=byYear.get(r.year)??new Map();assert.ok(!rows.has(r.id));rows.set(r.id,r);byYear.set(r.year,rows)
 }
 assert.equal(lines.length,457*21)
 const nile=new Set(scope.localComponents.nile),sahara=new Set(scope.localComponents.sahara)
 for(let y=0;y<=20;y++){
  const actual=byYear.get(y),h=summary.history[y]
  assert.deepEqual([...actual.keys()].sort(),scope.areaCandidate.tileIds)
  assert.equal(h.year,y)
  for(const r of actual.values()){
   assert.equal(r.zone,nile.has(r.id)?'nile':sahara.has(r.id)?'sahara':'addedArea')
   if(y){
    const prev=byYear.get(y-1).get(r.id)
    assert.equal(prev.population+r.births-r.deaths+r.arrivals-r.departures,r.population)
    assert.equal(r.demand,r.consumed+r.unmet)
   }
  }
  for(const [zone,region] of Object.entries(h.regions)){
   const rows=[...actual.values()].filter(r=>zone==='all'||r.zone===zone)
   assert.equal(rows.length,region.tiles)
   for(const key of keys.slice(3))assert.equal(region[key],rows[0][key]===null?null:rows.reduce((n,r)=>n+r[key],0),zone+' '+key)
  }
  if(y){assert.equal(h.foodAudit.tileBalanceError,0);assert.equal(h.foodAudit.transitBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)}
 }
 assert.equal(summary.history[0].regions.all.population,45700)
 assert.equal(summary.history[20].regions.all.population,9649)
})
