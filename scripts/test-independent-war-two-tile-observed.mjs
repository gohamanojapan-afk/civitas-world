import assert from 'node:assert/strict'
import {twoTileOpening,warTwoTileObserved} from '../engine/src/models/independent-war-two-tile-observed.mjs'
const start=performance.now()
let maxResidual=0
const rows=[]
for(const [ap,dp,qa,qd,open,outcome] of [[299,100,.5,.5,false,null],[300,100,.5,.5,false,null],[600,150,.5,.5,true,'A'],[600,150,.1,.5,true,'D'],[600,150,.5,.1,true,'A']]){
 const observed={attackerPopulation:ap,defenderPopulation:dp}
 const actual={attackerBase:ap/1.5,defenderBase:dp/1.5,attackerQ:qa,defenderQ:qd,k:.1,days:365}
 const input={observed,actual},snap=JSON.stringify(input),r=warTwoTileObserved(input)
 assert.equal(r.decision.open,open);assert.equal(r.battle?.outcome??null,outcome);assert.equal(snap,JSON.stringify(input))
 if(r.battle){assert.equal(r.battle.mode,'joint');for(const g of r.battle.groups){assert.ok(g.remaining>=0&&g.remaining<=g.initial);if(g.role==='reserve')assert.equal(g.remaining,g.initial)}
 for(const l of Object.values(r.battle.ledger)){assert.ok(Object.values(l).every(v=>v>=0));const e=Math.abs(l.initial-l.active-l.withdrawn-l.loss-l.reserve);maxResidual=Math.max(maxResidual,e);assert.ok(e<1e-9)}}
 rows.push({observed,attackerQ:qa,defenderQ:qd,open,outcome:r.battle?.outcome??null,elapsed:r.battle?.elapsed??null})
}
assert.equal(warTwoTileObserved({observed:{attackerPopulation:100,defenderPopulation:100},get actual(){throw Error('hidden accessed')}}).battle,null)
assert.throws(()=>twoTileOpening({attackerPopulation:100,defenderPopulation:0}),RangeError)
console.log(JSON.stringify({rows,maxResidual,elapsedMs:performance.now()-start}))

