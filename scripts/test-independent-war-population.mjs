import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
let checks=0, maxResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const near=(a,b)=>{assert.ok(Math.abs(a-b)<=1e-9, `${a} != ${b}`);checks++}
const ledger=new WarPopulationLedger([{id:'A',population:1000},{id:'B',population:200}], 1)
const audit=()=>{
  const snap=ledger.snapshot()
  for(const s of snap.settlements){
    near(s.residual,0);maxResidual=Math.max(maxResidual,Math.abs(s.residual))
    assert.ok(s.civilian>=0&&s.military>=0&&s.dead>=0);checks++
    const own=snap.groups.filter(g=>g.origin===s.id)
    near(own.reduce((n,g)=>n+g.dead,0),s.dead)
    near(own.filter(g=>g.state!=='returned').reduce((n,g)=>n+g.remaining,0),s.military)
    for(const g of own){near(g.remaining+g.dead,g.initial);assert.ok(g.remaining>=0&&g.dead>=0);checks++}
  }
  return snap
}
const reject=fn=>{const before=ledger.snapshot();assert.throws(fn,RangeError);checks++;eq(ledger.snapshot(),before)}
const main=ledger.mobilize({id:'main',origin:'A',population:300,sm:.5})
eq(ledger.productionPopulation('A'),700);audit()
ledger.recordStrength('main',120);eq(ledger.snapshot().groups[0].remaining,240);audit()
ledger.recordStrength('main',120);eq(ledger.snapshot().groups[0].dead,60);audit()
ledger.markReturning('main')
eq(ledger.nextYear(),2);eq(ledger.snapshot().groups[0].state,'returning');audit()
ledger.bookCivilianChange('A',20);eq(ledger.productionPopulation('A'),720);audit()
ledger.mobilize({id:'additional',origin:'A',population:30,sm:.25})
eq(ledger.productionPopulation('A'),690);eq(ledger.snapshot().groups[0].initial,300);audit()
eq(ledger.zeroSMDecision('A',0,true),{withdraw:['additional'],surrender:true})
eq(ledger.zeroSMDecision('A',.2,true),{withdraw:[],surrender:false})
eq(ledger.snapshot().groups.map(g=>g.sm),[.5,.25])
const preZero=ledger.snapshot()
eq(ledger.mobilize({id:'zero',origin:'A',population:5,sm:0}),null);eq(ledger.snapshot(),preZero)
reject(()=>ledger.mobilize({id:'main',origin:'A',population:1,sm:.5}))
reject(()=>ledger.mobilize({id:'over',origin:'A',population:691,sm:.5}))
reject(()=>ledger.recordStrength('additional',8))
reject(()=>ledger.recordRemaining('additional',31))
reject(()=>ledger.recordRemaining('additional',-1))
reject(()=>ledger.recordStrength('additional',NaN))
reject(()=>ledger.returnHome('unknown'))
reject(()=>ledger.bookCivilianChange('B',-201))
ledger.returnHome('main');audit()
ledger.returnHome('additional');audit()
eq(ledger.productionPopulation('A'),960);eq(ledger.snapshot().settlements[0].dead,60)
reject(()=>ledger.returnHome('main'))
reject(()=>ledger.recordRemaining('main',0))
reject(()=>ledger.mobilize({id:'main',origin:'A',population:1,sm:.5}))
ledger.mobilize({id:'b',origin:'B',population:15.5,sm:.3});audit()
ledger.recordRemaining('b',10.125);audit()
ledger.recordStrength('b',10.125*.3);eq(ledger.snapshot().groups[2].remaining,10.125);audit()
ledger.recordStrength('b',8.25*.3);near(ledger.snapshot().groups[2].remaining,8.25);audit()
ledger.recordRemaining('b',0);ledger.returnHome('b');audit()
ledger.bookCivilianChange('B',-2.5);audit()
eq(ledger.productionPopulation('B'),182)
main.sm=1;eq(ledger.snapshot().groups[0].sm,.5)
const snap=ledger.snapshot();snap.groups[0].sm=0;snap.settlements[0].civilian=0
eq(ledger.productionPopulation('A'),960);eq(ledger.snapshot().groups[0].sm,.5)
console.log(JSON.stringify({checks,maxResidual,final:ledger.snapshot()},null,2))
