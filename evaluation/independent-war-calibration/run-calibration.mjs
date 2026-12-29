import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {warJourney} from '../../engine/src/models/independent-war-journey.mjs'

// Fictional game fixtures only; the frozen holdout is never passed to the kernel.
const start=performance.now(),read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
const inputs=read('./conditions.json').rows.filter(x=>x.split==='calibration')
const tileUnit=read('../independent-war-distance/result.json').conditions.tileKm
const baseSpeed=20,horizon=300,steps=[.1,.05]
let checks=0,runs=0,maxResidual=0,maxTimeDiff=0,maxLossDiff=0,warned=false
const ok=(x,m)=>{checks++;assert.ok(x,m)}
const near=(a,b,t)=>Math.abs(a-b)<t
const round=x=>x===null?null:Number(x.toFixed(6))
ok(inputs.length===360&&new Set(inputs.map(x=>x.family)).size===8,'frozen calibration only')
ok(new Set(inputs.map(x=>x.id)).size===360,'unique IDs')
function run(row,step){
 const speed=baseSpeed*row.speedFactor
 const groups=[{id:'a',side:'A',role:'main',initial:row.a,q:row.qa,tiles:1},{id:'d',side:'D',role:'main',initial:row.d,q:row.qd,tiles:0},...row.support.map((g,i)=>({id:'s'+i,side:g.side,role:'support',initial:g.value,q:g.q,tiles:g.tiles}))].map(g=>({...g,origin:g.id,distanceKm:g.tiles*tileUnit,speedKmPerDay:speed}))
 const origins=groups.map(g=>({id:g.id,side:g.side,population:g.initial}))
 const r=warJourney({origins,groups,k:row.k,days:horizon,maxStepDays:step})
 runs++
 const completed=r.endDay!==null&&['A','D','undecided'].includes(r.outcome)
 ok(completed||['ongoing','not-started'].includes(r.outcome),row.id+' outcome')
 if(completed)ok(r.endDay>r.startDay,row.id+' positive duration')
 for(const l of r.ledger){
  const values=[l.civilian,l.outbound,l.present,l.returning,l.dead,l.returned]
  ok(values.every(x=>Number.isFinite(x)&&x>=0),row.id+' nonnegative ledger')
  const residual=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead)
  maxResidual=Math.max(maxResidual,residual)
  ok(residual<1e-9,row.id+' closure')
  if(completed)ok(l.outbound===0&&l.present===0&&l.returning===0,row.id+' return closure')
 }
 for(const g of r.groups)ok(Number.isFinite(g.remaining)&&g.remaining>=0&&g.remaining<=g.initial,row.id+' group bounds')
 if(!warned&&performance.now()-start>15000){warned=true;console.error(JSON.stringify({runs,maxResidual,maxTimeDiff,maxLossDiff,elapsedMs:performance.now()-start}))}
 if(performance.now()-start>20000)throw Error('budget exceeded')
 return r
}
const rows=[]
for(const x of inputs){
 const [a,b]=steps.map(s=>run(x,s))
 ok(a.outcome===b.outcome,x.id+' stable outcome')
 ok((a.endDay===null)===(b.endDay===null),x.id+' completion agreement')
 if(a.endDay!==null){
  const td=Math.abs(a.endDay-b.endDay)
  maxTimeDiff=Math.max(maxTimeDiff,td)
  ok(td<1e-4,x.id+' time convergence')
 }
 for(let i=0;i<b.groups.length;i++){
  const g=a.groups[i],h=b.groups[i],ld=Math.abs(g.remaining-h.remaining)
  maxLossDiff=Math.max(maxLossDiff,ld)
  ok(g.id===h.id&&g.state===h.state&&ld<1e-3,x.id+' per-group convergence')
 }
 const arrived=r=>r.events.filter(e=>e.type==='arrival').flatMap(e=>e.ids).sort()
 ok(JSON.stringify(arrived(a))===JSON.stringify(arrived(b)),x.id+' arrival agreement')
 const totals=side=>b.groups.filter(g=>g.side===side).reduce((s,g)=>s+g.initial-g.remaining,0)
 rows.push([x.id,b.outcome,round(b.startDay),round(b.endDay),round(totals('A')),round(totals('D')),b.groups.map(g=>[g.id,round(g.initial-g.remaining),g.state,round(g.arrival),round(g.returnStart),round(g.returnAt),arrived(b).includes(g.id)])])
}
const count=outcome=>rows.filter(r=>r[1]===outcome).length
const summary={conditions:rows.length,controls:inputs.filter(x=>x.arm==='none').length,runs,checks,completed:count('A')+count('D')+count('undecided'),undecided:count('undecided'),incomplete:count('ongoing')+count('not-started'),holdoutRuns:0}
const result={version:1,scope:'fictional game, calibration only',sourceManifest:'conditions.json',settings:{tileUnit,baseSpeed,horizon,steps},summary,rowFields:['id','outcome','startDay','endDay','lossA','lossD','groups'],groupFields:['id','loss','state','arrival','returnStart','returnAt','arrived'],rows}
if(process.argv.includes('--check')){
 const expected=read('./calibration-result.json')
 const compare=(a,b,path)=>{
  if(typeof a==='number'&&typeof b==='number'){assert.ok(near(a,b,2e-6),path);return}
  if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.deepEqual(Object.keys(a),Object.keys(b),path);for(const k of Object.keys(a))compare(a[k],b[k],path+'.'+k);return}
  assert.equal(a,b,path)
 }
 compare(result,expected,'result')
}
console.error(JSON.stringify({...summary,maxResidual,maxTimeDiff,maxLossDiff,elapsedMs:performance.now()-start}))
console.log(JSON.stringify(result))
