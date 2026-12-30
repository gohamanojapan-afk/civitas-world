import assert from 'node:assert/strict'
import {warTwoTileAnalytic} from '../engine/src/models/independent-war-two-tile-analytic.mjs'
import {warGroups} from '../engine/src/models/independent-war-groups.mjs'
const started=performance.now()
let maxError=0,maxResidual=0,checks=0
function near(a,b,t=1e-7){checks++;const e=Math.abs(a-b);maxError=Math.max(maxError,e);assert.ok(e<=t,`${a} vs ${b}`)}
const cases=[]
for(const attackerBase of [100,300,500])for(const days of [2,365]){
 const input={defenderBase:100,attackerBase,a:.5,q:.5,k:.1,days}
 const before=JSON.stringify(input)
 const result=warTwoTileAnalytic(input)
 const groups=result.groups.map(g=>({...g,remaining:g.initial,state:'active',q:input.q}))
 const old=warGroups({groups,k:input.k,days,maxStepDays:.1})
 assert.equal(result.outcome,old.outcome);assert.equal(JSON.stringify(input),before)
 near(result.elapsed,old.elapsed)
 for(let i=0;i<3;i++){near(result.groups[i].remaining,old.groups[i].remaining);assert.equal(result.groups[i].state,old.groups[i].state)}
 for(const l of Object.values(result.ledger)){
   assert.ok(Object.values(l).every(x=>x>=0))
   const e=Math.abs(l.initial-l.active-l.withdrawn-l.loss)
   maxResidual=Math.max(maxResidual,e);assert.ok(e<1e-9)
 }
 cases.push({attackerBase,days,outcome:result.outcome,elapsed:result.elapsed})
}
const zero=warTwoTileAnalytic({defenderBase:100,attackerBase:300,a:.5,q:0,k:.1,days:365})
assert.equal(zero.outcome,'ongoing');assert.equal(zero.elapsed,365);assert.equal(zero.groups[0].remaining,150)
assert.throws(()=>warTwoTileAnalytic({defenderBase:100,attackerBase:300,a:0,q:.5,k:.1,days:365}),RangeError)
console.log(JSON.stringify({checks,maxError,maxResidual,cases,elapsedMs:performance.now()-started}))
