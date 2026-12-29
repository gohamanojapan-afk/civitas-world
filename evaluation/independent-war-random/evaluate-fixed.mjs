import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read = name => readFileSync(new URL('./'+name,import.meta.url),'utf8')
const sha = s => createHash('sha256').update(s).digest('hex')
const c = JSON.parse(read('fixed-candidate.json'))
assert.deepEqual([c.p,c.d1,c.d0,c.threshold,c.tieTolerance,c.target],[1.138,1,10,1,1e-9,.7])
const weight=d=>d<=c.d1?1:d>=c.d0?0:((c.d0-d)/(c.d0-c.d1))**c.p
const weights=Array.from({length:12},(_,d)=>weight(d))
assert.equal(weights[0],1);assert.equal(weights[1],1);assert.equal(weights[10],0)
assert(weights.every((v,i)=>v>=0&&v<=1&&(i===0||v<=weights[i-1])))
function wilson(k,n){
 if(!n)return null
 const z=1.959963984540054, p=k/n, den=1+z*z/n
 const mid=(p+z*z/(2*n))/den, half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den
 return [Math.max(0,mid-half),Math.min(1,mid+half)]
}
function evaluate(split){
 const inputText=read(split+'-conditions.json'), resultText=read(split+'-result.json')
 assert.equal(sha(inputText),c[split+'InputSha256'])
 if(split==='train')assert.equal(sha(resultText),c.trainResultSha256)
 const input=JSON.parse(inputText), result=JSON.parse(resultText)
 assert.equal(input.split,split);assert.equal(result.split,split)
 assert.deepEqual(result.ids,input.ids);assert.deepEqual(result.params,input.params);assert.equal(result.seed,input.seed)
 assert.equal(input.rows.length,1000);assert.equal(result.rows.length,1000)
 let TP=0,FP=0,FN=0,TN=0,undecided=0
 const rows=input.rows.map((r,i)=>{
  const actual=result.rows[i];assert.equal(r.id,actual.id);assert(['A','D','undecided'].includes(actual.outcome))
  if(actual.outcome==='undecided')undecided++
  const a=r.initial.slice(0,11).reduce((s,v,j)=>s+v*weights[j+1],0)
  const d=r.initial.slice(11).reduce((s,v,j)=>s+v*weights[j],0)
  assert(d>0)
  const selected=a-c.threshold*d>c.tieTolerance, won=actual.outcome==='A'
  if(selected){if(won)TP++;else FP++}else{if(won)FN++;else TN++}
  return {id:r.id,selected,outcome:actual.outcome}
 })
 const selected=TP+FP,totalWins=TP+FN
 assert.equal(totalWins,result.counts.A);assert.equal(undecided,result.counts.undecided)
 assert.equal(TP+FP+FN+TN,1000)
 const winRate=TP/selected,winCI=wilson(TP,selected),capture=TP/totalWins
 return {split,n:1000,selected,totalWins,TP,FP,FN,TN,undecided,baseline:totalWins/1000,winRate,winCI,capture,captureCI:wilson(TP,totalWins),deviation:winRate-c.target,targetInInterval:winCI[0]<=c.target&&c.target<=winCI[1],rows}
}
const train=evaluate('train')
assert.deepEqual({selected:train.selected,wins:train.TP,totalWins:train.totalWins},c.trainExpected)
if(process.argv.includes('--train-only'))console.log(JSON.stringify({...train,rows:undefined}))
else {
 const holdout=evaluate('holdout')
 const result={candidate:c,weights,train:{...train,rows:undefined},holdout}
 const body=JSON.stringify(result,null,2)+'\n'
 if(process.argv.includes('--check')){
  const expected=JSON.parse(read('fixed-evaluation.json'))
  // V8 pow implementations differ by one ULP across Node versions.
  // Only weights tolerate roundoff; candidate, counts, CIs, every ID and decision remain exact.
  assert.equal(expected.weights.length,weights.length)
  weights.forEach((v,i)=>assert(Math.abs(v-expected.weights[i])<=1e-14,'weight roundoff'))
  assert.deepEqual({...JSON.parse(body),weights:expected.weights},expected)
 }
 console.error(JSON.stringify({...holdout,rows:undefined}))
 process.stdout.write(body)
}
