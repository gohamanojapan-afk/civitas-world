import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {warJourney,travelDays,routeDistanceKm} from '../engine/src/models/independent-war-journey.mjs'
import {warGroups} from '../engine/src/models/independent-war-groups.mjs'
const start=performance.now();let checks=0,maxResidual=0
const ok=(c,m)=>{checks++;assert.ok(c,m)}
const near=(a,b,t=1e-7)=>ok(Math.abs(a-b)<=t,a+' vs '+b)
const g=(id,side,role,initial,distanceKm,q=.5,origin=id)=>({id,side,role,initial,distanceKm,q,origin,speedKmPerDay:20})
const origin=(id,side,population=1500)=>({id,side,population})
const origins=[origin('a','A'),origin('d','D'),origin('s','A')]
const a=g('a','A','main',600,80),d=g('d','D','main',900,0),s=dist=>g('s','A','support',600,dist)
const run=(groups,days=80,k=.1,os=origins,maxStepDays=.1)=>{
 const input={origins:os,groups,k,days,maxStepDays}, snapshot=JSON.stringify(input)
 const r=warJourney(input);ok(snapshot===JSON.stringify(input),'input immutable')
 for(const l of r.ledger){const e=Math.abs(l.initial-l.civilian-l.outbound-l.present-l.returning-l.dead);maxResidual=Math.max(maxResidual,e);ok(e<1e-9,'origin closure');ok([l.civilian,l.outbound,l.present,l.returning,l.dead].every(v=>v>=0),'nonnegative')}
 for(const row of r.groups)ok(row.remaining<=row.initial&&row.remaining>0,'bounded survivor')
 return r
}
const early=run([a,d,s(40)]),late=run([a,d,s(400)]),none=run([a,d])
near(none.startDay,4);ok(none.outcome==='D','main-only result')
near(none.endDay-4,warGroups({groups:[{...a,state:'active',remaining:600},{...d,state:'active',remaining:900}],k:.1,days:76,maxStepDays:.1}).elapsed)
ok(late.outcome===none.outcome,'late support no effect');near(late.endDay,none.endDay);near(late.groups[2].remaining,600);near(late.groups[2].returnAt,2*late.endDay)
ok(!late.events.some(e=>e.type==='arrival'&&e.ids.includes('s')),'late never arrived')
ok(early.events.some(e=>e.type==='arrival'&&e.day===2&&e.ids.includes('s')),'early support waits')
const mid=run([a,d,s(120)]);ok(mid.events.some(e=>e.type==='arrival'&&e.day===6&&e.ids.includes('s')),'mid arrives')
const pre=run([a,d,s(400)],3);ok(pre.startDay===null&&pre.outcome==='not-started','no combat before main');near(pre.groups[0].remaining,600);near(pre.ledger[0].civilian,900)
const transit=run([a,d,s(400)],none.endDay+1);ok(transit.groups[0].state==='returning'&&transit.groups[2].state==='returning','survivors in transit');near(transit.ledger[0].civilian,900)
for(const l of late.ledger){near(l.outbound+l.present+l.returning,0);near(l.civilian+l.dead,l.initial)}
// Exact linear boundary fixture: attack main reaches 2/3 after 2 days; simultaneous arrival excluded.
const tieA=g('a','A','main',600,80,0),tieD=g('d','D','main',800,0,1)
const tie=run([tieA,tieD,s(120)],20,.125,origins,1)
near(tie.endDay,6);ok(!tie.events.some(e=>e.type==='arrival'&&e.ids.includes('s')),'termination before equal arrival');near(tie.groups[2].remaining,600)
const zero=run([g('a','A','main',600,0),d],1,0);near(zero.startDay,0);ok(zero.outcome==='ongoing','zero distance valid')
const shared=run([a,d,g('s','A','support',200,120,.5,'a')]);ok(shared.ledger.find(x=>x.id==='a').civilian>0,'same origin ledger')
const edges=JSON.parse(readFileSync(new URL('../evaluation/dawn-parameter-lab-v1/real-lateral-links.json',import.meta.url)))
const e=edges[0];near(routeDistanceKm(edges,[e.i,e.j]),e.distanceKm);near(routeDistanceKm(edges,[e.j,e.i]),e.distanceKm);near(travelDays(e.distanceKm,20),e.distanceKm/20)
for(const fn of [()=>routeDistanceKm(edges,[0,-1]),()=>travelDays(10,0),()=>run([a,d,g('s','A','support',1000,20,.5,'a')]),()=>run([a,{...d,distanceKm:20}]),()=>run([a,d,{...s(20),origin:'d'}])]){checks++;assert.throws(fn,RangeError)}
console.log(JSON.stringify({checks,maxResidual,none:{outcome:none.outcome,endDay:none.endDay},early:{outcome:early.outcome,endDay:early.endDay},mid:{outcome:mid.outcome,endDay:mid.endDay},late:{outcome:late.outcome,endDay:late.endDay,returnAt:late.groups[2].returnAt},tie:{outcome:tie.outcome,endDay:tie.endDay},edgeTravelDays:travelDays(e.distanceKm,20),elapsedMs:performance.now()-start,heapBytes:process.memoryUsage().heapUsed},null,2))
