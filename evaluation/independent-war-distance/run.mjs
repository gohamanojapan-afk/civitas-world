import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {warJourney, travelDays} from '../../engine/src/models/independent-war-journey.mjs'
const start=performance.now()
const edges=JSON.parse(readFileSync(new URL('../dawn-parameter-lab-v1/real-lateral-links.json',import.meta.url)))
const tileKm=edges.reduce((s,e)=>s+e.distanceKm,0)/edges.length
const ks=[.025,.05,.1,.2,.4],qs=[.25,.5,.75],ds=Array.from({length:11},(_,i)=>i),ratios=[600,900,1200],sides=['A','D'],steps=[.1,.05]
const speed=20, horizon=300
let checks=0,runs=0,maxResidual=0,maxTimeDiff=0,maxLossDiff=0,maxPresenceDiff=0,warning=false
const ok=(x,m)=>{checks++;assert.ok(x,m)}
const clamp=x=>Math.max(0,Math.min(1,x))
function run(k,q,def,side,d,step){
 const groups=[{id:'a',origin:'a',side:'A',role:'main',initial:600,distanceKm:tileKm,q,speedKmPerDay:speed},{id:'d',origin:'d',side:'D',role:'main',initial:def,distanceKm:0,q,speedKmPerDay:speed}]
 const origins=groups.map(g=>({id:g.origin,side:g.side,population:1500}))
 if(side){groups.push({id:'s',origin:'s',side,role:'support',initial:600,distanceKm:d*tileKm,q,speedKmPerDay:speed});origins.push({id:'s',side,population:1500})}
 const r=warJourney({origins,groups,k,days:horizon,maxStepDays:step})
 runs++
 ok(r.endDay>r.startDay,'finite positive duration')
 const losses={A:0,D:0}
 for(const l of r.ledger){
  const residual=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead)
  maxResidual=Math.max(maxResidual,residual)
  ok(residual<1e-9,'population closure')
  ok(l.outbound===0&&l.present===0&&l.returning===0,'return closure')
  losses[origins.find(o=>o.id===l.id).side]+=l.dead
 }
 for(const g of r.groups)ok(g.remaining>=0&&g.remaining<=g.initial,'remaining bound')
 if(!warning&&performance.now()-start>15000){warning=true;console.error(JSON.stringify({runs,elapsed:performance.now()-start,maxResidual}))}
 if(performance.now()-start>20000)throw Error('budget exceeded')
 return {...r,losses}
}
const rows=[]
for(const k of ks)for(const q of qs)for(const def of ratios){
 const controls=steps.map(step=>run(k,q,def,null,0,step))
 for(const side of sides){
  let previous=1
  for(const d of ds){
   const result=steps.map((step,i)=>{
    const r=run(k,q,def,side,d,step),b=controls[i]
    const s=r.groups.find(g=>g.id==='s'),arrived=r.events.some(e=>e.type==='arrival'&&e.ids.includes('s'))
    const duration=r.endDay-r.startDay
    const candidate=clamp((b.endDay-Math.max(b.startDay,travelDays(d*tileKm,speed)))/(b.endDay-b.startDay))
    const presence=arrived?clamp((Math.min(r.endDay,s.returnStart)-Math.max(r.startDay,s.arrival))/duration):0
    ok(candidate>=0&&candidate<=1&&presence>=0&&presence<=1,'rate bounds')
    if(!arrived){
     ok(r.outcome===b.outcome&&Math.abs(r.endDay-b.endDay)<1e-4&&Math.abs(r.losses.A-b.losses.A)<1e-3&&Math.abs(r.losses.D-b.losses.D)<1e-3,'nonparticipant control')
    }
    return {candidate,presence,arrived,outcome:r.outcome,baseline:b.outcome,duration,deltaA:r.losses.A-b.losses.A,deltaD:r.losses.D-b.losses.D}
   })
   const [a,b]=result
   ok(b.candidate<=previous+1e-12,'candidate monotone');previous=b.candidate
   if(d<=1)ok(Math.abs(b.candidate-1)<1e-12,'initial arrival')
   const td=Math.abs(a.duration-b.duration),ld=Math.max(Math.abs(a.deltaA-b.deltaA),Math.abs(a.deltaD-b.deltaD)),pd=Math.abs(a.presence-b.presence)
   maxTimeDiff=Math.max(maxTimeDiff,td);maxLossDiff=Math.max(maxLossDiff,ld);maxPresenceDiff=Math.max(maxPresenceDiff,pd)
   ok(td<1e-4&&ld<1e-3&&pd<1e-5&&a.outcome===b.outcome&&a.baseline===b.baseline&&a.arrived===b.arrived,'step convergence')
   rows.push({k,q,def,side,d,...b})
  }
 }
}
const mean=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length
const summary=ks.flatMap(k=>ds.map(d=>{
 const a=rows.filter(r=>r.k===k&&r.d===d)
 return {k,d,n:a.length,candidate:mean(a,r=>r.candidate),presence:mean(a,r=>r.presence),minPresence:Math.min(...a.map(r=>r.presence)),maxPresence:Math.max(...a.map(r=>r.presence)),arrived:mean(a,r=>+r.arrived),changed:mean(a,r=>+(r.outcome!==r.baseline))}
}))
console.log(JSON.stringify({conditions:{ks,qs,ratios,sides,ds,steps,speed,horizon,tileKm,edgeCount:edges.length},runs,checks,maxResidual,maxTimeDiff,maxLossDiff,maxPresenceDiff,elapsedMs:performance.now()-start,summary,rows}))
