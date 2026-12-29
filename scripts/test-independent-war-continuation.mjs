import assert from 'node:assert/strict'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {beginWarPause} from '../codex/src/independent-war-pause.mjs'
import {continuationWeight,evaluateContinuation,resolveContinuation} from '../codex/src/independent-war-continuation.mjs'
let checks=0,scenarios=0,maxPopulationResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const near=(a,b)=>{assert.ok(Math.abs(a-b)<1e-9);checks++}
const throws=f=>{assert.throws(f,RangeError);checks++}
const ids=['a','b','c','d','e','f']
const territory=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null}],
  tiles:ids.map(id=>({id,owner:id==='a'?'A':'B'}))})
const population=new WarPopulationLedger(ids.map(id=>({id,population:100})))
population.mobilize({id:'main',origin:'a',population:40,sm:.5})
population.mobilize({id:'extra',origin:'a',population:20,sm:.75})
population.recordRemaining('extra',16)
population.mobilize({id:'guard',origin:'c',population:10,sm:.4})
population.mobilize({id:'back',origin:'d',population:10,sm:.5})
population.markReturning('back')
const edges=[['a','b'],['b','c'],['b','d'],['c','e'],['d','f']]
const positions=[{id:'main',motion:'stationary',tile:'b'},
 {id:'extra',motion:'outbound',tile:'a',nextTile:'b',remainingDays:2},
 {id:'guard',motion:'stationary',tile:'c'},
 {id:'back',motion:'returning',tile:'b',nextTile:'d',remainingDays:1}]
const t0=territory.snapshot(),p0=population.snapshot()
const paused=beginWarPause({territory,population,battle:{id:'i',day:50,outcome:'attacker-won',tile:'b',acquirer:'A',defender:'B'},positions,adjacency:edges})
const pause=paused.snapshot(54),copy=structuredClone(pause)
const plan=(tile,localDefense)=>({tile,attackIds:['main','extra'],defenseIds:['guard'],localDefense})
const base={pause,occupied:['b'],adjacency:edges,plans:[plan('c',10),plan('d',10)],mainId:'main',
 distance:(a,b)=>a===b?0:1}
const responses=(evaluation,accepted=[])=>evaluation.demands.map(tile=>({tile,accepted:accepted.includes(tile)}))
eq(continuationWeight(0),1);eq(continuationWeight(1),1);eq(continuationWeight(10),0);eq(continuationWeight(Infinity),0)
near(continuationWeight(5),(5/9)**1.138);throws(()=>continuationWeight(-1))
let ev=evaluateContinuation(base)
eq(ev.demands,['c','d']);eq(ev.candidates.map(x=>x.attack),[32,32]);eq(ev.candidates.map(x=>x.defense),[14,14])
eq(resolveContinuation(ev,responses(ev,['d'])).accepted,['d'])
eq(resolveContinuation(ev,responses(ev,['c','d'])).accepted,['c','d'])
eq(resolveContinuation(ev,responses(ev),()=>0).candidate,'c')
eq(resolveContinuation(ev,responses(ev),()=>.999).candidate,'d')
throws(()=>resolveContinuation(ev,responses(ev)))
throws(()=>resolveContinuation(ev,responses(ev),()=>1))
throws(()=>resolveContinuation(ev,[]))
throws(()=>evaluateContinuation({...base,pause:paused.snapshot(53)}))
throws(()=>evaluateContinuation({...base,occupied:[]}))
throws(()=>evaluateContinuation({...base,plans:[plan('e',1)]}))
throws(()=>evaluateContinuation({...base,plans:[plan('c',91)]}))
throws(()=>evaluateContinuation({...base,plans:[{...plan('c',1),attackIds:['main','main']}]}))
throws(()=>evaluateContinuation({...base,plans:[{...plan('c',1),defenseIds:['main']}]}))
throws(()=>evaluateContinuation({...base,plans:[{...plan('c',1),attackIds:['main','back']}]}))
throws(()=>evaluateContinuation({...base,plans:[{...plan('c',1),attackIds:['extra']}]}))
throws(()=>evaluateContinuation({...base,plans:[plan('c',1),plan('c',2)]}))
ev=evaluateContinuation({...base,distance:(a,b)=>a===b?0:a==='b'&&b==='d'?.5:1})
eq(resolveContinuation(ev,responses(ev)).candidate,'d')
ev=evaluateContinuation({...base,occupied:['b','c'],plans:[plan('d',10),plan('e',10)]})
eq(ev.demands,['d','e'])
ev=evaluateContinuation({...base,plans:[]});eq(resolveContinuation(ev,[]).status,'ceasefire-option')
for(const d of [1,2,5,9,10,Infinity])for(const l of [0,5,28,32,90])for(const m of [0,5,28,32,90]){
 const param={...base,plans:[plan('c',l),plan('d',m)],distance:(a,b)=>a===b?0:a==='b'&&b==='d'?d:1}
 const r=evaluateContinuation(param);scenarios++
 const gapC=32-4-l,gapD=32*continuationWeight(d)-4-m
 near(r.candidates[0].gap,gapC);near(r.candidates[1].gap,gapD)
 const max=Math.max(gapC,gapD)
 eq(r.demands,[['c',gapC],['d',gapD]].filter(([,x])=>x>1e-9&&max-x<=1e-9).map(([id])=>id))
 const accepted=resolveContinuation(r,responses(r,r.demands))
 eq(accepted.accepted,r.demands)
 eq(pause,copy);eq(territory.snapshot(),t0);eq(population.snapshot(),p0)
 for(const s of pause.population.settlements){maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(s.residual));eq(s.residual,0)}
}
console.log(JSON.stringify({checks,scenarios,maxPopulationResidual,territoryPopulationPositionsUnchanged:true},null,2))
