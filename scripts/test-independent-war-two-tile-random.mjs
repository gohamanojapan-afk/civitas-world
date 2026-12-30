// Reproducible fictional Civitas two-tile experiment. No model changes.
import assert from 'node:assert/strict'
import {warTwoTileGame} from '../engine/src/models/independent-war-two-tile-game.mjs'
const config={seed:20261230,count:100,min:50,max:500,a:.5,q:.5,k:.1,days:365}
let state=config.seed>>>0
const draw=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return config.min+Math.floor(state/4294967296*(config.max-config.min+1))}
const start=performance.now(),cases=[]
let maxResidual=0
for(let i=0;i<config.count;i++){
 const input={a:config.a,q:config.q,k:config.k,days:config.days,attackerBase:draw(),defenderBase:draw()}
 const before=JSON.stringify(input),r=warTwoTileGame(input)
 assert.equal(before,JSON.stringify(input))
 assert.notEqual(r.outcome,'ongoing')
 assert.equal(r.outcome,r.comparison.normalOutcome)
 for(const g of r.groups){assert.ok(g.remaining>=0&&g.remaining<=g.initial);if(g.role==='reserve')assert.equal(g.remaining,g.initial)}
 for(const l of Object.values(r.ledger)){assert.ok(Object.values(l).every(x=>x>=0));const e=Math.abs(l.initial-l.active-l.withdrawn-l.reserve-l.loss);maxResidual=Math.max(maxResidual,e);assert.ok(e<1e-9)}
 const remaining=Object.fromEntries(r.groups.map(g=>[g.id,g.remaining]))
 const initial=Object.fromEntries(r.groups.map(g=>[g.id,g.initial]))
 const homeSaved=remaining.d-r.comparison.normalHomeRemaining
 const timeDelta=r.elapsed-r.comparison.normalElapsed
 cases.push({id:i+1,attackerBase:input.attackerBase,defenderBase:input.defenderBase,b:input.attackerBase/input.defenderBase,mode:r.mode,outcome:r.outcome,elapsed:r.elapsed,normalElapsed:r.comparison.normalElapsed,initial,remaining,normalHomeRemaining:r.comparison.normalHomeRemaining,homeSaved,timeDelta,ledger:r.ledger})
}
const count=(f)=>cases.filter(f).length
const average=(rows,fn)=>rows.length?rows.reduce((s,r)=>s+fn(r),0)/rows.length:0
const intercept=cases.filter(r=>r.mode==='intercept')
const summary={outcomes:Object.fromEntries(['A','D','undecided'].map(x=>[x,count(r=>r.outcome===x)])),modes:{intercept:intercept.length,joint:count(r=>r.mode==='joint')},meanDays:average(cases,r=>r.elapsed),normalMeanDays:average(cases,r=>r.normalElapsed),minDays:Math.min(...cases.map(r=>r.elapsed)),maxDays:Math.max(...cases.map(r=>r.elapsed)),interceptMeanDays:average(intercept,r=>r.elapsed),interceptNormalMeanDays:average(intercept,r=>r.normalElapsed),meanHomeSaved:average(intercept,r=>r.homeSaved),homeSavedTotal:cases.reduce((s,r)=>s+r.homeSaved,0),shorter:count(r=>r.timeDelta< -1e-9),longer:count(r=>r.timeDelta>1e-9),same:count(r=>Math.abs(r.timeDelta)<=1e-9),maxResidual}
assert.equal(summary.outcomes.A+summary.outcomes.D+summary.outcomes.undecided,100)
assert.equal(summary.modes.intercept+summary.modes.joint,100)
console.log(JSON.stringify({config,summary,cases}))
console.error('elapsedMs='+ (performance.now()-start))
