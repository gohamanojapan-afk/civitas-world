import assert from 'node:assert/strict'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
let checks=0, maxResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b); checks++}
const throws=(f)=>{assert.throws(f,RangeError); checks++}
const polities=[{id:'A',overlord:null},{id:'B',overlord:'A'},{id:'C',overlord:'B'},
  {id:'D',overlord:null},{id:'E',overlord:'D'},{id:'F',overlord:null}]
const tiles=polities.map(p=>({id:p.id.toLowerCase(),owner:p.id}))
const edges=[['a','b'],['b','d'],['c','e'],['e','f'],['a','f'],['c','d']]
const territory=new WarTerritoryLedger({polities,tiles})
const population=new WarPopulationLedger(tiles.map(t=>({id:t.id,population:100.5})),7)
population.mobilize({id:'existing',origin:'a',population:20.25,sm:.5})
const capacities=tiles.map(t=>({tile:t.id,available:population.productionPopulation(t.id)}))
const beforeT=territory.snapshot(), beforeP=population.snapshot()
const newLedger=adjacency=>new WarPriorityLedger({territory,population,adjacency,capacities})
const conserved=l=>{
  for(const s of l.snapshot().capacities){
    maxResidual=Math.max(maxResidual,Math.abs(s.residual)); eq(s.residual,0)
    eq(s.free>=0 && s.reserved>=0,true)
    eq(s.free+s.reserved,s.capacity)
  }
  eq(territory.snapshot(),beforeT); eq(population.snapshot(),beforeP)
}
const bad=(l,f)=>{const b=l.snapshot(); throws(f); eq(l.snapshot(),b); conserved(l)}
const ancestry={a:['A'],b:['B','A'],c:['C','B','A'],d:['D'],e:['E','D'],f:['F']}
const root={A:'A',B:'A',C:'A',D:'D',E:'D',F:'F'}
for(let mask=0;mask<64;mask++){
  const es=edges.filter((_,i)=>mask&(1<<i))
  const l=newLedger(es)
  const expected=new Set()
  for(const [a,b] of es) for(const x of ancestry[a]) for(const y of ancestry[b]){
    if(x!==y){expected.add(JSON.stringify([x,y]));expected.add(JSON.stringify([y,x]))}
  }
  eq(l.order(),['A','D','F','B','E','C'])
  const actual=l.candidates()
  eq(actual.map(c=>JSON.stringify([c.actor,c.target])).sort(),[...expected].sort())
  for(const c of actual) eq(c.internal,root[c.actor]===root[c.target])
  eq(newLedger(es.flatMap(([a,b])=>[[b,a],[a,b]])).candidates(),actual)
  eq(l.tributeRecipient('C'),'B'); eq(l.tributeRecipient('B'),'A'); eq(l.tributeRecipient('A'),null)
  conserved(l)
}
const l=newLedger(edges)
const claim=(tile,side='actor',population=10.25)=>({tile,side,population})
const start=(warId,actor,target,allocations)=>l.recordStart({warId,actor,target,allocations})
eq(l.year,7)
bad(l,()=>start('out','D','A',[claim('d')]))
bad(l,()=>start('internal','A','B',[claim('a')]))
bad(l,()=>start('over','A','D',[claim('a','actor',81)]))
bad(l,()=>start('dupe','A','D',[claim('c'),claim('c')]))
bad(l,()=>start('outside','A','D',[claim('f')]))
bad(l,()=>start('no-init','A','D',[claim('d','target')]))
bad(l,()=>start('bad-side','A','D',[claim('a','invalid')]))
bad(l,()=>start('nan','A','D',[claim('a','actor',NaN)]))
start('one','A','D',[claim('a'),claim('c'),claim('d','target')]); conserved(l)
bad(l,()=>start('two','A','F',[claim('c')]))
start('two','A','F',[claim('b'),claim('f','target')]); conserved(l)
l.finishActor('A')
bad(l,()=>start('three','D','A',[claim('d')]))
l.release('one'); conserved(l)
bad(l,()=>l.release('one'))
bad(l,()=>start('one','D','A',[claim('d')]))
start('three','D','A',[claim('d'),claim('c','target')]); conserved(l)
l.release('three'); l.finishActor('D')
bad(l,()=>start('four','F','A',[claim('f')]))
l.release('two'); l.finishActor('F')
eq(l.blockedBy('B'),['A']); eq(l.blockedBy('C'),['A']); eq(l.blockedBy('E'),['D'])
bad(l,()=>start('b','B','D',[claim('b')]))
l.finishActor('B'); bad(l,()=>start('e','E','A',[claim('e')]))
l.finishActor('E'); bad(l,()=>start('c','C','D',[claim('c')]))
l.finishActor('C'); eq(l.currentActor,null); conserved(l)
bad(l,()=>l.finishActor(null))
const next=newLedger(edges); next.finishActor('A'); next.finishActor('D'); next.finishActor('F')
next.recordStart({warId:'lower',actor:'B',target:'D',allocations:[claim('b')]})
eq(next.blockedBy('C'),['B']); conserved(next)
throws(()=>newLedger([['a','a']]))
throws(()=>newLedger([['a','missing']]))
for(const invalid of [[...capacities,capacities[0]],capacities.slice(1),
  capacities.map(c=>c.tile==='a'?{...c,available:100.5}:c)]){
  throws(()=>new WarPriorityLedger({territory,population,adjacency:edges,capacities:invalid}))
}
eq(maxResidual,0)
console.log(JSON.stringify({checks,adjacencySubsets:64,maxReservationResidual:maxResidual,
  populationResidual:Math.max(...population.snapshot().settlements.map(s=>Math.abs(s.residual))),
  territoryUnchanged:true,populationUnchanged:true},null,2))
