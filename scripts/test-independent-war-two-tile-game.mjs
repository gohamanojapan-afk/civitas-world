import assert from 'node:assert/strict'
import {warTwoTileGame} from '../engine/src/models/independent-war-two-tile-game.mjs'
import {warGroups} from '../engine/src/models/independent-war-groups.mjs'
const begin=performance.now()
let maxResidual=0,maxError=0
const cases=[]
for(const [attackerBase,q,days,mode] of [[50,.5,365,'intercept'],[100,.5,365,'joint'],[300,.5,365,'joint'],[500,.5,365,'joint'],[50,0,365,'joint'],[50,.5,1,'intercept']]){
 const input={defenderBase:100,attackerBase,a:.5,q,k:.1,days}
 const before=JSON.stringify(input),r=warTwoTileGame(input)
 assert.equal(r.mode,mode);assert.equal(JSON.stringify(input),before)
 if(mode==='intercept')assert.equal(r.groups.find(g=>g.id==='d').remaining,100)
 let groups=r.groups.filter(g=>g.role!=='reserve').map(g=>({...g,remaining:g.initial,state:'active',q}))
 const old=warGroups({groups,k:input.k,days,maxStepDays:.1})
 assert.equal(r.outcome,old.outcome)
 let error=Math.abs(r.elapsed-old.elapsed)
 for(const g of old.groups){const got=r.groups.find(x=>x.id===g.id);error=Math.max(error,Math.abs(g.remaining-got.remaining));assert.equal(g.state,got.state)}
 maxError=Math.max(maxError,error);assert.ok(error<1e-7)
 for(const l of Object.values(r.ledger)){const e=Math.abs(l.initial-l.active-l.withdrawn-l.loss-l.reserve);maxResidual=Math.max(maxResidual,e);assert.ok(e<1e-9);assert.ok(Object.values(l).every(v=>v>=0))}
 for(const g of r.groups){assert.ok(g.remaining>=0&&g.remaining<=g.initial);if(g.role==='reserve')assert.equal(g.remaining,g.initial)}
 cases.push({attackerBase,q,days,mode:r.mode,outcome:r.outcome,elapsed:r.elapsed,normalElapsed:r.comparison.normalElapsed,homeRemaining:r.groups.find(g=>g.id==='d').remaining})
}
console.log(JSON.stringify({maxError,maxResidual,cases,elapsedMs:performance.now()-begin}))
