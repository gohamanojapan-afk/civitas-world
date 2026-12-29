import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { warJourney } from '../../engine/src/models/independent-war-journey.mjs'

const start = performance.now()
const params = { k: .1, SM: .5, daysPerTile: 4, horizon: 300, steps: [.1,.05], seed: null }
const rows = []
let checks=0, maxResidual=0, maxDayDiff=0, maxLossDiff=0
const ok=(value,message)=>{checks++;assert.ok(value,message)}
const round=x=>Number(x.toFixed(6))
const sum=(list,fn)=>list.reduce((s,g)=>s+fn(g),0)
function run(a,step){
  const groups=['A','D'].flatMap(side=>Array.from({length:11},(_,i)=>({
    id:side+i, origin:side+i, side, role:i===0?'main':'support',
    initial:side==='A'?100*a:100, distanceKm:i+(side==='A'?1:0),
    speedKmPerDay:1/params.daysPerTile,q:params.SM
  })))
  const origins=groups.map(g=>({id:g.origin,side:g.side,population:g.initial}))
  const input={origins,groups,k:params.k,days:params.horizon,maxStepDays:step}
  const snapshot=JSON.stringify(input),r=warJourney(input)
  ok(JSON.stringify(input)===snapshot,'immutable input')
  ok(r.startDay===4&&r.endDay!==null&&['A','D','undecided'].includes(r.outcome),'resolved')
  const arrived=new Set(r.events.filter(e=>e.type==='arrival').flatMap(e=>e.ids))
  for(const l of r.ledger){
    const err=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead)
    maxResidual=Math.max(maxResidual,err)
    ok(err<1e-9,'ledger closure')
    ok(Object.values(l).filter(v=>typeof v==='number').every(v=>Number.isFinite(v)&&v>=0),'nonnegative ledger')
    ok(l.outbound+l.present+l.returning===0,'return closure')
  }
  for(const g of r.groups){
    ok(g.remaining<=g.initial&&g.remaining>=g.initial*2/3-1e-9&&g.state==='returned','bounded and returned')
    ok(arrived.has(g.id)===(g.arrival<r.endDay),'arrival boundary')
    ok(arrived.has(g.id)||g.initial===g.remaining,'no loss before arrival')
  }
  return {r,arrived}
}
for(let i=0;i<=40;i++){
  const a=(100+5*i)/100
  const {r,arrived}=run(a,.1),fine=run(a,.05)
  ok(r.outcome===fine.r.outcome,'outcome convergence')
  ok(JSON.stringify([...arrived])===JSON.stringify([...fine.arrived]),'arrival convergence')
  const dd=Math.abs(r.endDay-fine.r.endDay)
  maxDayDiff=Math.max(maxDayDiff,dd);ok(dd<1e-4,'time convergence')
  for(let j=0;j<r.groups.length;j++){
    const d=Math.abs(r.groups[j].remaining-fine.r.groups[j].remaining)
    maxLossDiff=Math.max(maxLossDiff,d);ok(d<1e-3,'loss convergence')
  }
  const row={a,outcome:r.outcome,endDay:round(r.endDay),combatDays:round(r.endDay-r.startDay)}
  for(const side of ['A','D']){
    const gs=r.groups.filter(g=>g.side===side),at=gs.filter(g=>arrived.has(g.id))
    const loss=sum(gs,g=>g.initial-g.remaining)
    row[side]={mobilized:round(sum(gs,g=>g.initial)),arrived:at.length,arrivedInitial:round(sum(at,g=>g.initial)),loss:round(loss),mobilizedLossPct:round(100*loss/sum(gs,g=>g.initial)),arrivedLossPct:round(100*loss/sum(at,g=>g.initial)),mainLoss:round(gs[0].initial-gs[0].remaining)}
  }
  row.groups=r.groups.map(g=>({id:g.id,initial:round(g.initial),arrived:arrived.has(g.id),scheduledArrival:g.arrival,loss:round(g.initial-g.remaining),returned:round(g.remaining)}))
  rows.push(row)
  if(performance.now()-start>15000)throw Error('15s diagnostic stop at '+a)
}
const result={experiment:'WAR-03b-LINE-01',params,counts:Object.fromEntries(['A','D','undecided'].map(s=>[s,rows.filter(r=>r.outcome===s).length])),checks,rows}
if(process.argv.includes('--check')){
  const expected=JSON.parse(readFileSync(new URL('./result.json',import.meta.url)))
  function compare(a,b){
    if(typeof a==='number'){assert.equal(typeof b,'number');assert.ok(Math.abs(a-b)<=2e-6);return}
    if(a&&typeof a==='object'){assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(a[k],b[k]);return}
    assert.equal(a,b)
  }
  compare(result,expected)
}
console.error(JSON.stringify({checks,maxResidual,maxDayDiff,maxLossDiff,elapsedMs:performance.now()-start,heapBytes:process.memoryUsage().heapUsed}))
console.log(JSON.stringify(result))
