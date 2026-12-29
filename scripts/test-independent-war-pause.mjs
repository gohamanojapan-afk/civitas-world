import assert from 'node:assert/strict'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {beginWarPause} from '../codex/src/independent-war-pause.mjs'
let checks=0, maxResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const throws=f=>{assert.throws(f,RangeError);checks++}
const territory=new WarTerritoryLedger({
  polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'}],
  tiles:['a','b','c','d','e','f'].map((id,i)=>({id,owner:['A','C','B','A','C','B'][i]}))
})
const population=new WarPopulationLedger(['a','b','c','d','e','f'].map(id=>({id,population:100.5})))
population.mobilize({id:'main',origin:'a',population:15.25,sm:.5})
population.mobilize({id:'support',origin:'d',population:12.5,sm:.75})
population.mobilize({id:'return',origin:'c',population:10,sm:.25})
population.recordRemaining('return',8.5)
population.markReturning('return')
population.mobilize({id:'home',origin:'e',population:5,sm:.5})
population.returnHome('home')
const beforeT=territory.snapshot(),beforeP=population.snapshot()
const adjacency=[['a','b'],['b','c'],['c','d'],['d','e'],['e','f']]
const base={id:'battle',day:50,outcome:'attacker-won',tile:'b',defender:'C',acquirer:'A'}
const positions=remainingDays=>[{id:'main',motion:'stationary',tile:'b'},
  {id:'support',motion:'outbound',tile:'d',nextTile:'c',remainingDays},
  {id:'return',motion:'returning',tile:'b',nextTile:'c',remainingDays}]
const make=(battle=base,ps=positions(2),edges=adjacency)=>beginWarPause({territory,population,battle,positions:ps,adjacency:edges})
for(const outcome of ['attacker-won','defender-won','draw'])for(const day of [0,50.25,363,365])for(const rem of [0,.5,2,4,4.5,10]){
  const ps=positions(rem), copied=structuredClone(ps)
  const p=make({...base,outcome,day},ps)
  const expected=structuredClone(beforeT)
  if(outcome==='attacker-won')expected.tiles.find(t=>t.id==='b').owner='A'
  for(const t of [0,.5,2,3.5,4]){
    const s=p.snapshot(day+t)
    eq(s.endDay-s.startDay,4)
    eq(s.phase,t===4?'evaluation-ready':'ceasefire')
    eq(s.ownership,expected);eq(s.population,beforeP)
    eq(s.occupied,outcome==='attacker-won'?['b']:[])
    eq(s.positions[0].tile,'b');eq(s.positions[0].atCenter,true)
    for(const [i,from] of [[1,'d'],[2,'b']]){
      const m=s.positions[i],arrived=t>=Math.min(rem,4)
      eq(m.tile,arrived?'c':from);eq(m.atCenter,arrived)
      eq(m.held,arrived&&t<4);eq(m.normalized,rem>4)
      eq(m.centerDay,day+Math.min(rem,4))
    }
    for(const g of s.population.settlements){
      maxResidual=Math.max(maxResidual,Math.abs(g.residual));eq(g.residual,0)
    }
  }
  eq(ps,copied);eq(territory.snapshot(),beforeT);eq(population.snapshot(),beforeP)
  // Output mutations must not leak into the paused snapshot.
  const result=p.snapshot(day+4);result.ownership.tiles[0].owner='bad';result.population.groups[0].remaining=0
  eq(p.snapshot(day+4).ownership,expected);eq(p.snapshot(day+4).population,beforeP)
}
for(const b of [{...base,outcome:'ongoing'},{...base,day:NaN},{...base,day:Number.MAX_VALUE},
  {...base,defender:'B'},{...base,acquirer:'C'},{...base,acquirer:'missing'},{...base,tile:'missing'}])throws(()=>make(b))
for(const ps of [[...positions(2),positions(2)[0]], [{id:'missing',motion:'stationary',tile:'a'}],
 [{id:'home',motion:'stationary',tile:'e'}], [{id:'main',motion:'returning',tile:'a',nextTile:'b',remainingDays:1}],
 [{id:'support',motion:'outbound',tile:'a',nextTile:'f',remainingDays:1}],
 [{id:'support',motion:'outbound',tile:'a',nextTile:'b',remainingDays:-1}],
 [{id:'main',motion:'stationary',tile:'a',nextTile:'b'}]])throws(()=>make(base,ps))
throws(()=>make(base,positions(2),[['a','a']]))
const p=make();throws(()=>p.snapshot(49));throws(()=>p.snapshot(54.1))
eq(territory.snapshot(),beforeT);eq(population.snapshot(),beforeP)
console.log(JSON.stringify({checks,scenarios:72,maxPopulationResidual:maxResidual,
  pauseDays:4,territoryAndPopulationInputUnchanged:true},null,2))
