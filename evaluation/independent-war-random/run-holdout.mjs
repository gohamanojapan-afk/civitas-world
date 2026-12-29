import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {warJourney} from '../../engine/src/models/independent-war-journey.mjs'
const start=performance.now(), input=JSON.parse(readFileSync(new URL('./holdout-conditions.json',import.meta.url)))
assert.equal(input.split,'holdout');assert.equal(input.rows.length,1000)
const params=input.params, ids=input.ids
assert.deepEqual(params,{k:.025,SM:.5,daysPerTile:4,horizon:300})
assert.deepEqual(ids,['A','D'].flatMap(s=>Array.from({length:11},(_,i)=>s+i)))
const rows=[];let checks=0,maxResidual=0,maxDayDiff=0,maxLossDiff=0
const ok=(v,msg)=>{checks++;assert.ok(v,msg)}
const round=x=>Number(x.toFixed(6))
function run(row,step){
 ok(row.id.startsWith('holdout-')&&row.initial.length===22,'holdout only')
 const groups=ids.map((id,j)=>({id,origin:id,side:id[0],role:j%11===0?'main':'support',initial:row.initial[j],distanceKm:j%11+(j<11?1:0),speedKmPerDay:1/params.daysPerTile,q:params.SM}))
 const origins=groups.map(g=>({id:g.origin,side:g.side,population:g.initial}))
 const args={origins,groups,k:params.k,days:params.horizon,maxStepDays:step}
 const snapshot=JSON.stringify(args),r=warJourney(args)
 ok(JSON.stringify(args)===snapshot,'immutable input')
 ok(r.startDay===4&&r.endDay!==null&&['A','D','undecided'].includes(r.outcome),'resolved')
 const arrived=new Set(r.events.filter(e=>e.type==='arrival').flatMap(e=>e.ids))
 for(const l of r.ledger){
  const err=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead);maxResidual=Math.max(maxResidual,err)
  ok(err<1e-9,'ledger closure')
  ok(Object.values(l).filter(v=>typeof v==='number').every(v=>Number.isFinite(v)&&v>=0),'nonnegative')
  ok(l.outbound+l.present+l.returning===0,'return closure')
 }
 for(const g of r.groups){
  ok(g.remaining<=g.initial&&g.remaining>=g.initial*2/3-1e-9&&g.state==='returned','bounded and returned')
  ok(arrived.has(g.id)===(g.arrival<r.endDay),'arrival boundary')
  ok(arrived.has(g.id)||g.initial===g.remaining,'no loss before arrival')
 }
 return {r,arrived}
}
for(const row of input.rows){
 try{
  const {r,arrived}=run(row,.1),fine=run(row,.05)
  ok(r.outcome===fine.r.outcome,'outcome convergence')
  ok(JSON.stringify([...arrived])===JSON.stringify([...fine.arrived]),'arrival convergence')
  const dd=Math.abs(r.endDay-fine.r.endDay);maxDayDiff=Math.max(maxDayDiff,dd);ok(dd<1e-4,'time convergence')
  for(let j=0;j<r.groups.length;j++){
   const d=Math.abs(r.groups[j].remaining-fine.r.groups[j].remaining);maxLossDiff=Math.max(maxLossDiff,d);ok(d<1e-3,'loss convergence')
  }
  rows.push({id:row.id,outcome:r.outcome,endDay:round(r.endDay),combatDays:round(r.endDay-r.startDay),arrived:ids.map(id=>Number(arrived.has(id))),loss:r.groups.map(g=>round(g.initial-g.remaining))})
  if(performance.now()-start>45000)throw Error('45s diagnostic stop')
 }catch(e){console.error('Stopped at '+row.id+' completed='+rows.length+' elapsedMs='+(performance.now()-start));throw e}
}
const counts=Object.fromEntries(['A','D','undecided'].map(s=>[s,rows.filter(r=>r.outcome===s).length]))
const result={experiment:input.experiment,split:input.split,seed:input.seed,params,ids,counts,checks,rows}
if(process.argv.includes('--check')){
 const expected=JSON.parse(readFileSync(new URL('./holdout-result.json',import.meta.url)))
 function compare(a,b){
  if(typeof a==='number'){assert.equal(typeof b,'number');assert(Math.abs(a-b)<=2e-6);return}
  if(a&&typeof a==='object'){assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(a[k],b[k]);return}
  assert.equal(a,b)
 }
 compare(result,expected)
}
console.error(JSON.stringify({counts,checks,maxResidual,maxDayDiff,maxLossDiff,elapsedMs:performance.now()-start,heapBytes:process.memoryUsage().heapUsed}))
console.log(JSON.stringify({...result,rows:undefined}).slice(0,-1)+',"rows":[\n'+rows.map(x=>JSON.stringify(x)).join(',\n')+'\n]}')
