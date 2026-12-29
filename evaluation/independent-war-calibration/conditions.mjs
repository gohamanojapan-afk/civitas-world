// Deterministic synthetic game fixtures only; no combat execution.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
const start=performance.now()
const old=JSON.parse(readFileSync(new URL('../independent-war-distance/result.json',import.meta.url)))
const ks=old.conditions.ks
const speedFactors=[.5,1,1.5]
// Main inputs and q are abstract game values. Family is the split unit.
const families=[
 ['C01','calibration',100,400,.5,.25],
 ['C02','calibration',160,320,.25,.75],
 ['C03','calibration',220,300,.75,.5],
 ['C04','calibration',300,300,.5,.5],
 ['C05','calibration',330,250,.5,.75],
 ['C06','calibration',400,240,.25,.5],
 ['C07','calibration',440,220,.75,.25],
 ['C08','calibration',180,360,.75,.75],
 ['V01','holdout',125,400,.75,.25],
 ['V02','holdout',210,330,.25,.5],
 ['V03','holdout',350,280,.5,.75],
 ['V04','holdout',390,210,.75,.5]
]
const rows=[]
const arms=['none','single','dual']
for(const [i,[family,split,a,d,qa,qd]] of families.entries())for(const [ki,k] of ks.entries())for(const [si,speedFactor] of speedFactors.entries())for(const arm of arms){
 const support=[]
 // Fictional map fixture attributes, predetermined independently of outcomes.
 if(arm!=='none'&&(arm==='dual'||i%2===0))support.push({side:'A',value:a*(1+i%3),q:[.25,.5,.75][i%3],tiles:i%11})
 if(arm!=='none'&&(arm==='dual'||i%2===1))support.push({side:'D',value:d*(1+(i+1)%3),q:[.75,.25,.5][i%3],tiles:(i+4)%11})
 const controlId=family+'-K'+ki+'-S'+si+'-none'
 rows.push({id:family+'-K'+ki+'-S'+si+'-'+arm,family,split,arm,controlId,k,speedFactor,a,d,qa,qd,support,weight:1})
}
let checks=0
function ok(v,m){checks++;assert.ok(v,m)}
ok(rows.length===540,'row count')
ok(old.rows.length===990,'historical reference')
ok(old.rowFields.join(',')==='k,q,def,side,d,candidate,presence,arrived,outcome,baseline,duration,deltaA,deltaD','archive schema')
const ids=new Map(rows.map(r=>[r.id,r]))
const signature=r=>JSON.stringify([r.k,r.speedFactor,r.a,r.d,r.qa,r.qd,r.support])
ok(ids.size===rows.length,'unique ids')
ok(new Set(rows.map(signature)).size===rows.length,'unique physical inputs')
const cal=rows.filter(r=>r.split==='calibration'),holdout=rows.filter(r=>r.split==='holdout')
const cf=new Set(cal.map(r=>r.family)),hf=new Set(holdout.map(r=>r.family))
ok(cal.length===360&&holdout.length===180&&cf.size===8&&hf.size===4,'split size')
ok([...cf].every(f=>!hf.has(f)),'family split')
ok(!holdout.some(r=>cal.some(c=>c.a===r.a&&c.d===r.d&&c.qa===r.qa&&c.qd===r.qd)),'main configuration separation')
const oldKeys=new Set(old.rows.map(([k,q,d,side,tiles])=>signature({k,speedFactor:1,a:600,d,qa:q,qd:q,support:[{side,value:600,q,tiles}]})))
ok(rows.every(r=>!oldKeys.has(signature(r))&&r.a!==600),'archive disjoint')
ok(rows.filter(r=>r.arm==='none').length===180,'control count')
for(const r of rows){
 ok([r.a,r.d,r.k,r.speedFactor,r.qa,r.qd].every(n=>Number.isFinite(n)&&n>0)&&r.qa<=1&&r.qd<=1,'positive finite inputs')
 ok(r.a/r.d>=.25&&r.a/r.d<=2&&r.weight===1,'range and weight')
 ok(r.support.length===arms.indexOf(r.arm)&&new Set(r.support.map(s=>s.side)).size===r.support.length,'arm structure')
 for(const s of r.support)ok(['A','D'].includes(s.side)&&Number.isFinite(s.value)&&s.value>0&&s.q>0&&s.q<=1&&Number.isInteger(s.tiles)&&s.tiles>=0&&s.tiles<=10,'support range')
 const c=ids.get(r.controlId)
 ok(c?.arm==='none'&&c.family===r.family&&c.split===r.split&&c.k===r.k&&c.speedFactor===r.speedFactor&&c.a===r.a&&c.d===r.d&&c.qa===r.qa&&c.qd===r.qd,'matched control')
}
const elapsedMs=performance.now()-start
if(elapsedMs>1500)console.error('condition budget warning',elapsedMs)
ok(elapsedMs<2000,'condition budget stop')
console.error(JSON.stringify({checks,elapsedMs,calibration:cal.length,holdout:holdout.length,controls:180,archiveOverlap:0}))
console.log(JSON.stringify({version:1,seed:null,units:'abstract game values',ks,speedFactors,rows}))
