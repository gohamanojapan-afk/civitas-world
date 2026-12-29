import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
const n=1000,min=50,max=300,span=max-min+1
const seeds={train:'civitas-war-random-train-v1',holdout:'civitas-war-random-holdout-v1'}
const params={k:.025,SM:.5,daysPerTile:4,horizon:300}
const ids=['A','D'].flatMap(s=>Array.from({length:11},(_,i)=>s+i))
const seen=new Set()
function generate(split){
 const seed=seeds[split];let counter=0
 const draw=()=>{
  while(true){
   const v=createHash('sha256').update(seed+':'+counter++).digest().readUInt32BE(0)
   if(v<Math.floor(2**32/span)*span)return min+v%span
  }
 }
 const rows=Array.from({length:n},(_,i)=>({id:split+'-'+String(i+1).padStart(4,'0'),initial:ids.map(draw)}))
 for(const row of rows){
  assert.equal(row.initial.length,22)
  assert(row.initial.every(v=>Number.isInteger(v)&&v>=min&&v<=max))
  const key=row.initial.join(',');assert(!seen.has(key),'duplicate fixture');seen.add(key)
 }
 return {experiment:'WAR-03b-RANDOM-01',split,seed,params,ids,rows}
}
for(const split of ['train','holdout']){
 const data=generate(split)
 const body=JSON.stringify({...data,rows:undefined}).slice(0,-1)+',"rows":[\n'+data.rows.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n'
 const url=new URL('./'+split+'-conditions.json',import.meta.url)
 if(process.argv.includes('--write'))writeFileSync(url,body,{flag:'wx'})
 else assert.equal(readFileSync(url,'utf8'),body)
 console.log(split+' '+data.rows.length+' unique conditions verified')
}
assert.equal(seen.size,2000)
