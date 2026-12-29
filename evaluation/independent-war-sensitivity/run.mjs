// Independent synthetic Civitas sensitivity experiment; uses existing kernels unchanged.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {warJourney} from '../../engine/src/models/independent-war-journey.mjs'
const start=performance.now()
const ks=[.025,.05,.1,.2,.4], qs=[.25,.5,.75], steps=[.2,.1,.05]
const arms=['symmetric','none','early','mid','late']
let checks=0,maxResidual=0,maxSymmetricError=0,maxFineTimeDiff=0,maxFineLossDiff=0,maxCoarseTimeDiff=0
const ok=(c,m)=>{checks++;assert.ok(c,m)}
const rows=[]
const g=(id,side,role,initial,distanceKm,q)=>({id,origin:id,side,role,initial,distanceKm,q,speedKmPerDay:20})
const origins=[{id:'a',side:'A',population:1500},{id:'d',side:'D',population:1500},{id:'s',side:'A',population:1500}]
function run(k,q,arm,maxStepDays){
 const groups=[g('a','A','main',600,80,q),g('d','D','main',arm==='symmetric'?600:900,0,q)]
 if(['early','mid','late'].includes(arm))groups.push(g('s','A','support',600,{early:40,mid:120,late:400}[arm],q))
 const r=warJourney({origins,groups,k,days:200,maxStepDays})
 ok(r.endDay!==null&&r.endDay>=4,'finite termination')
 let loss=0
 for(const l of r.ledger){
  const residual=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead)
  maxResidual=Math.max(maxResidual,residual);ok(residual<1e-9,'population ledger')
  ok(l.outbound===0&&l.present===0&&l.returning===0,'all returned at horizon')
  loss+=l.dead
 }
 for(const g of r.groups)ok(g.remaining>=0&&g.remaining<=g.initial,'remaining bounds')
 const duration=r.endDay-r.startDay
 if(arm==='symmetric'){
  ok(r.outcome==='undecided','symmetry')
  const e=Math.abs(duration-Math.log(1.5)/(k*q))
  maxSymmetricError=Math.max(maxSymmetricError,e);ok(e<1e-3,'analytical symmetric time')
 }
 return {outcome:r.outcome,duration,endDay:r.endDay,loss,steps:r.steps,evaluations:r.evaluations}
}
for(const k of ks)for(const q of qs)for(const arm of arms){
 const results=steps.map(step=>run(k,q,arm,step)),[coarse,standard,fine]=results
 const td=Math.abs(standard.duration-fine.duration),ld=Math.abs(standard.loss-fine.loss),cd=Math.abs(coarse.duration-fine.duration)
 maxFineTimeDiff=Math.max(maxFineTimeDiff,td);maxFineLossDiff=Math.max(maxFineLossDiff,ld);maxCoarseTimeDiff=Math.max(maxCoarseTimeDiff,cd)
 ok(coarse.outcome===fine.outcome&&standard.outcome===fine.outcome,'consistent outcome '+k+'/'+q+'/'+arm)
 ok(td<1e-4&&ld<.01,'standard/fine convergence')
 rows.push({k,q,arm,coarse,standard,fine})
}
// With fixed quality and no arrivals the model changes only time scale, not the amount lost.
let maxScaledTimeDiff=0,maxStaticLossDiff=0
for(const q of qs)for(const arm of ['symmetric','none']){
 const subset=rows.filter(r=>r.q===q&&r.arm===arm),ref=subset[0].fine
 for(const r of subset){
  const td=Math.abs(r.k*r.fine.duration-subset[0].k*ref.duration)
  const ld=Math.abs(r.fine.loss-ref.loss)
  maxScaledTimeDiff=Math.max(maxScaledTimeDiff,td);maxStaticLossDiff=Math.max(maxStaticLossDiff,ld)
  ok(td<1e-6&&ld<.001,'constant quality time scaling')
 }
}
const summary=ks.map(k=>({k,symmetricDays:rows.find(r=>r.k===k&&r.q===.5&&r.arm==='symmetric').fine.duration,arms:Object.fromEntries(arms.slice(1).map(arm=>{const r=rows.find(r=>r.k===k&&r.q===.5&&r.arm===arm);return [arm,{outcome:r.fine.outcome,duration:r.fine.duration}]}))}))
console.log(JSON.stringify({cases:rows.length,simulations:rows.length*steps.length,checks,maxResidual,maxSymmetricError,maxFineTimeDiff,maxFineLossDiff,maxCoarseTimeDiff,maxScaledTimeDiff,maxStaticLossDiff,summary,rows,elapsedMs:performance.now()-start,heapBytes:process.memoryUsage().heapUsed},null,2))
