import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {warGroups} from '../engine/src/models/independent-war-groups.mjs'
import {warInterval} from '../engine/src/models/independent-war-interval.mjs'
const start=performance.now()
let checks=0,maxResidual=0,maxThresholdError=0
const ok=(c,m)=>{checks++;assert.ok(c,m)}
const near=(x,y,t=1e-7)=>ok(Math.abs(x-y)<=t,x+' vs '+y)
const g=(id,side,role,initial,q=.5,remaining=initial,state='active')=>({id,side,role,initial,q,remaining,state})
const run=(groups,days=15,maxStepDays=.1,k=.1)=>{
 const snapshot=JSON.stringify(groups), r=warGroups({groups,k,days,maxStepDays})
 ok(snapshot===JSON.stringify(groups),'input immutable')
 for(const l of Object.values(r.ledger)){
  const e=Math.abs(l.initial-l.active-l.withdrawn-l.loss);maxResidual=Math.max(maxResidual,e);ok(e<1e-9,'ledger closure')
 }
 for(const row of r.groups){
  ok(row.remaining>=0&&row.remaining<=row.initial,'bounded')
  if(row.state==='withdrawn'){
   const e=Math.abs(row.remaining-row.initial*2/3);maxThresholdError=Math.max(maxThresholdError,e);ok(e<1e-9,'threshold')
  }
 }
 return r
}
const symmetric=[g('a','A','main',600),g('d','D','main',600)]
const sym=run(symmetric);ok(sym.outcome==='undecided','simultaneous unresolved');near(sym.elapsed,Math.log(1.5)/.05);near(sym.groups[0].remaining,400);near(sym.groups[1].remaining,400);ok(sym.events.length===1&&sym.events[0].ids.length===2,'same event')
const before=run(symmetric,2);const base=warInterval({a:600,d:600,qa:.5,qd:.5,k:.1,days:2,maxStepDays:.1});near(before.groups[0].remaining,base.a);ok(before.outcome==='ongoing','interval only')
const support=[g('a','A','main',600),g('s','A','support',300,.8,210),g('d','D','main',600)]
const sup=run(support,2);ok(sup.events[0].ids.join()==='s'&&sup.outcome==='ongoing','support withdraws without defeat');near(sup.groups.find(x=>x.id==='s').remaining,200);near(sup.ledger.A.withdrawn,200)
const continued=run(sup.groups,1);near(continued.ledger.A.withdrawn,200);ok(continued.groups.find(x=>x.id==='s').remaining===200,'withdrawn unchanged')
const defeat=run([g('a','A','main',600),g('d','D','main',900)]);ok(defeat.outcome==='D','main withdrawal ends battle');near(defeat.groups[0].remaining,400);ok(defeat.groups[1].remaining>600,'other main not withdrawn')
const swapped=run([g('a','D','main',600),g('d','A','main',900)]);ok(swapped.outcome==='A','side exchange');near(defeat.elapsed,swapped.elapsed)
const unequal=[g('a','A','main',600,.5),g('s','A','support',300,.8),g('d','D','main',900,.4)]
const hetero=run(unequal,2), agg=warInterval({a:900,d:900,qa:.6,qd:.4,k:.1,days:2,maxStepDays:.1});near(hetero.ledger.A.active,agg.a);near(hetero.groups[0].remaining/600,hetero.groups[1].remaining/300);near(hetero.ledger.D.active,agg.d)
const zero=run(symmetric,20,.1,0);ok(zero.outcome==='ongoing'&&zero.events.length===0,'zero coefficient')
const exact=run([g('a','A','main',600,.5,400),g('d','D','main',600)],0);ok(exact.outcome==='D'&&exact.elapsed===0,'initial threshold')
const coarse=run(symmetric,15,2);near(coarse.elapsed,sym.elapsed,1e-4)
const finer=run(symmetric,15,.05);near(finer.elapsed,sym.elapsed,1e-7)
for(const bad of [[...symmetric,g('a','A','support',1)],[g('a','A','main',0),symmetric[1]],[g('a','A','main',600,.5,399),symmetric[1]],[g('a','A','main',600,2),symmetric[1]],[symmetric[0]]]){
 checks++;assert.throws(()=>warGroups({groups:bad,k:.1,days:1,maxStepDays:.1}),RangeError)
}
console.log(JSON.stringify({checks,maxResidual,maxThresholdError,symmetricDay:sym.elapsed,asymmetricDay:defeat.elapsed,supportEvent:sup.events[0],coarseDay:coarse.elapsed,fineDay:finer.elapsed,elapsedMs:performance.now()-start,heapBytes:process.memoryUsage().heapUsed},null,2))
