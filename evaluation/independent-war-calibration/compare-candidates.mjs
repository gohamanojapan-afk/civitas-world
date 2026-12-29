import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
// Offline comparison of fictional game data only. No journey import or new simulation.
const start=performance.now(),read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
const inputs=read('./conditions.json').rows.filter(r=>r.split==='calibration')
const saved=read('./calibration-result.json'),old=read('../independent-war-distance/result.json')
let checks=0, warned=false
const ok=(v,msg)=>{checks++;assert.ok(v,msg)}
const budget=()=>{const ms=performance.now()-start;if(ms>1500&&!warned){warned=true;console.error(JSON.stringify({checks,elapsedMs:ms}))}if(ms>2000)throw Error('budget exceeded')}
const round=x=>Number(x.toFixed(9))
const ds=Array.from({length:11},(_,i)=>i)
const oldMean=(d,key)=>{
 const rows=old.summary.filter(r=>r.d===d)
 ok(rows.length===5&&new Set(rows.map(r=>r.k)).size===5&&rows.every(r=>Number.isFinite(r[key])&&r.n===18),'old table coverage')
 return rows.reduce((s,r)=>s+r[key],0)/rows.length
}
const candidates=[
 ['no-decay',ds.map(()=>1)],
 ['old-candidate-mean',ds.map(d=>oldMean(d,'candidate'))],
 ['old-presence-mean',ds.map(d=>oldMean(d,'presence'))],
 ['linear-10',ds.map(d=>Math.max(0,1-d/10))],
 ['inverse-3',ds.map(d=>1/(1+d/3))],
 ['exponential-half-3',ds.map(d=>2**(-d/3))]
].map(([id,table])=>({id,table:table.map(round)}))
for(const {id,table} of candidates){
 ok(table[0]===1&&table.length===11,id+' origin and domain')
 ok(table.every((w,i)=>Number.isFinite(w)&&w>=0&&w<=1&&(i===0||w<=table[i-1])),id+' bounds and monotonicity')
}
ok(inputs.length===360&&new Set(inputs.map(r=>r.family)).size===8,'calibration split')
ok(saved.rows.length===360&&saved.summary.holdoutRuns===0,'saved data only')
ok(saved.rowFields[0]==='id'&&saved.rowFields[1]==='outcome','schema')
const byId=new Map(saved.rows.map(r=>[r[0],r[1]]))
ok(byId.size===360&&new Set(inputs.map(r=>r.id)).size===360,'unique join')
const cases=inputs.map(r=>{
 const outcome=byId.get(r.id)
 ok(['A','D','undecided'].includes(outcome)&&r.weight===1,'completed equal weight game row')
 ok([r.a,r.d,r.qa,r.qd].every(x=>Number.isFinite(x)&&x>0)&&r.support.every(s=>['A','D'].includes(s.side)&&Number.isFinite(s.value)&&s.value>0&&Number.isFinite(s.q)&&s.q>0&&Number.isInteger(s.tiles)&&s.tiles>=0&&s.tiles<=10),'valid inputs')
 return {...r,outcome}
})
const classify=(a,d)=>d===0?'undefined':a>d?'candidate':a===d?'tie':'outside'
ok(classify(1,0)==='undefined'&&classify(0,0)==='undefined'&&classify(1,1)==='tie'&&classify(2,1)==='candidate'&&classify(1,2)==='outside','boundary')
const divide=(a,b)=>b?round(a/b):null
function summarize(rows){
 const n=rows.length, positives=rows.filter(r=>r.pred==='candidate'), wins=rows.filter(r=>r.outcome==='A').length
 const tp=positives.filter(r=>r.outcome==='A').length, nonwins=positives.length-tp
 const undecided=positives.filter(r=>r.outcome==='undecided').length
 const ties=rows.filter(r=>r.pred==='tie').length, invalid=rows.filter(r=>r.pred==='undefined').length
 const families=new Set(positives.map(r=>r.family)).size
 ok(tp+nonwins===positives.length&&tp<=wins&&invalid===0,'counts')
 return {n,wins,candidateCount:positives.length,candidateFamilies:families,tp,fp:nonwins,fn:wins-tp,tn:n-wins-nonwins,undecided,ties,invalid,winRate:divide(tp,positives.length),captureRate:divide(tp,wins),undecidedRate:divide(undecided,positives.length),minimumSample:positives.length>=30&&families>=3}
}
const baseline=new Map(),rows=[]
for(const c of candidates){
 const evaluated=cases.map(r=>{
  let a=r.a*r.qa,d=r.d*r.qd
  for(const s of r.support){
   const v=s.value*s.q*c.table[s.tiles]
   if(s.side==='A')a+=v;else d+=v
  }
  const pred=classify(a,d)
  if(r.arm==='none'){
   if(c.id==='no-decay')baseline.set(r.id,pred)
   else ok(baseline.get(r.id)===pred,'unchanged no-support control')
  }
  return {...r,pred}
 })
 const summary=summarize(evaluated)
 const byArm=Object.fromEntries(['none','single','dual'].map(k=>[k,summarize(evaluated.filter(r=>r.arm===k))]))
 const byFamily=Object.fromEntries([...new Set(cases.map(r=>r.family))].map(k=>[k,summarize(evaluated.filter(r=>r.family===k))]))
 ok(Object.values(byArm).reduce((s,x)=>s+x.n,0)===360,'arm partition')
 ok(Object.values(byFamily).reduce((s,x)=>s+x.n,0)===360,'family partition')
 rows.push({id:c.id,table:c.table,summary,byArm,byFamily,predictions:evaluated.map(r=>r.pred)})
 budget()
}
const result={version:1,scope:'fictional game offline comparison',threshold:1,conditions:360,holdoutRuns:0,kernelRuns:0,checks,caseIds:cases.map(r=>r.id),candidates:rows}
if(process.argv.includes('--check'))assert.deepEqual(result,read('./candidate-comparison.json'))
budget()
console.error(JSON.stringify({checks,elapsedMs:performance.now()-start,conditions:360,candidates:rows.map(r=>({id:r.id,...r.summary}))}))
console.log(JSON.stringify(result))
