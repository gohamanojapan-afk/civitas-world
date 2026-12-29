import assert from 'node:assert/strict'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {aggregateUniqueMembershipRecords} from '../codex/src/sovereignty.mjs'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
let checks=0, tileResidual=0, populationResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const throws=fn=>{assert.throws(fn,RangeError);checks++}
const polities=[{id:'A',overlord:null},{id:'B',overlord:'A'},{id:'C',overlord:'B'},{id:'D',overlord:'C'},{id:'E',overlord:null}]
const tiles=[{id:'a',owner:'A'},{id:'b',owner:'B'},{id:'c',owner:'C'},{id:'d',owner:'D'},{id:'e',owner:'E'},{id:'f',owner:'C'}]
const pop=new WarPopulationLedger(tiles.map((t,i)=>({id:t.id,population:100+i*10})))
pop.mobilize({id:'b1',origin:'b',population:12,sm:.5})
pop.recordRemaining('b1',9)
const initialPop=pop.snapshot()
const territory=new WarTerritoryLedger({polities,tiles})
const audit=()=>{
 const s=territory.snapshot(), roots=s.polities.filter(p=>p.overlord===null).map(p=>p.id)
 const all=roots.flatMap(r=>territory.realmTiles(r)).sort()
 tileResidual=Math.max(tileResidual,Math.abs(all.length-tiles.length))
 eq(all,tiles.map(t=>t.id).sort())
 eq(new Set(all).size,tiles.length)
 eq(s.polities.map(p=>p.id),polities.map(p=>p.id))
 const records=s.tiles.map(t=>({memberId:t.owner,recordId:t.id,kind:'population',
  amount:initialPop.settlements.find(p=>p.id===t.id).civilian+initialPop.settlements.find(p=>p.id===t.id).military}))
 const edges=s.polities.filter(p=>p.overlord!==null).map(p=>({memberId:p.id,communityId:p.overlord}))
 let combined=0
 for(const r of roots){
  const total=aggregateUniqueMembershipRecords(edges,r,records)
  eq(total.uniqueCount,territory.realmTiles(r).length)
  eq(total.totals.population,records.filter(x=>territory.realmTiles(r).includes(x.recordId)).reduce((n,x)=>n+x.amount,0))
  combined+=total.totals.population
 }
 const expected=initialPop.settlements.reduce((n,p)=>n+p.civilian+p.military,0)
 populationResidual=Math.max(populationResidual,Math.abs(combined-expected))
 eq(combined,expected)
 eq(pop.snapshot(),initialPop)
}
const reject=fn=>{const before=territory.snapshot();throws(fn);eq(territory.snapshot(),before)}
eq(territory.ancestors('D'),['C','B','A']);eq(territory.root('D'),'A')
eq(territory.tributeRecipient('D'),'C');eq(territory.tributeRecipient('A'),null)
eq(territory.directTiles('C'),['c','f']);eq(territory.realmTiles('B'),['b','c','d','f']);audit()
reject(()=>territory.setOverlord('A','D'));reject(()=>territory.setOverlord('B','B'))
reject(()=>territory.setOverlord('B','missing'));reject(()=>territory.transferTile('c','missing'))
reject(()=>territory.transferTile('missing','E'));reject(()=>territory.setOverlord('missing','E'))
territory.setOverlord('B','E');eq(territory.ancestors('D'),['C','B','E'])
eq(territory.directOverlord('C'),'B');eq(territory.directOverlord('D'),'C')
eq(territory.realmTiles('E'),['b','c','d','e','f']);eq(territory.snapshot().tiles,tiles);audit()
territory.transferTile('c','A');eq(territory.owner('c'),'A');eq(territory.owner('f'),'C')
eq(territory.directOverlord('C'),'B');eq(territory.realmTiles('A'),['a','c']);audit()
territory.setOverlord('E','A');eq(territory.realmTiles('A'),['a','b','c','d','e','f']);audit()
reject(()=>territory.setOverlord('A','D'))
throws(()=>new WarTerritoryLedger({polities:[...polities,polities[0]],tiles}))
throws(()=>new WarTerritoryLedger({polities,tiles:[...tiles,tiles[0]]}))
throws(()=>new WarTerritoryLedger({polities,tiles:[{id:'a',owner:'missing'}]}))
throws(()=>new WarTerritoryLedger({polities:[{id:'A'}],tiles:[]}))
// Exhaustive four-polity forest support: 4^4 possible choices; 125 rooted forests.
const ids=['A','B','C','D'];let valid=0,invalid=0
for(let code=0;code<256;code++){
 let n=code
 const rows=ids.map(id=>{const options=[null,...ids.filter(p=>p!==id)];const overlord=options[n%4];n=Math.floor(n/4);return {id,overlord}})
 const get=id=>rows.find(r=>r.id===id).overlord
 const cyclic=ids.some(id=>{const seen=new Set([id]);let p=get(id);while(p!==null){if(seen.has(p))return true;seen.add(p);p=get(p)}return false})
 const input={polities:rows,tiles:ids.map(id=>({id,owner:id}))}
 if(cyclic){throws(()=>new WarTerritoryLedger(input));invalid++;continue}
 const t=new WarTerritoryLedger(input);valid++
 eq(t.snapshot(),input)
 eq(rows.filter(p=>p.overlord===null).flatMap(p=>t.realmTiles(p.id)).sort(),ids)
 for(const id of ids){eq(t.tributeRecipient(id),get(id));eq(t.owner(id),id)}
}
eq(valid,125);eq(invalid,131)
console.log(JSON.stringify({checks,validForests:valid,rejectedCycles:invalid,tileResidual,populationResidual,final:territory.snapshot()},null,2))
