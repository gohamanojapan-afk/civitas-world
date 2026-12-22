import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fishQuarter,fishCatch} from '../src/models/dawn-fish.mjs'
import {spinupFish,harvestWithFish} from '../../controller/dawn-fish.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),a=spinupFish(land),id=g.humans[0].id,i=a.patchIds.indexOf(g.humans[0].patchId)
test('fish mass balance, no spontaneous recovery from zero',()=>{const x=fishQuarter(50,100);assert.equal(x.stock,50-x.deaths+x.births);assert.equal(fishQuarter(0,100).stock,0);assert.equal(fishCatch(0,100,100),0);assert.ok(fishCatch(10,100,10000)<=10);assert.ok(fishCatch(10,100,100)>0)})
test('only mapped wet patches, stable spinup',()=>{assert.equal(a.stock.filter(x=>x>0).length,13);assert.ok(a.stock[i]>0);assert.ok(Math.abs(fishQuarter(a.stock[i],a.capacity[i]).stock-a.stock[i])<1e-8)})
test('fish debit and shared labor with hunting',()=>{const before=JSON.stringify(a),r=harvestWithFish(land,g,a,{requestsByTribe:{[id]:[{id:'fish',hours:20000},{id:'gazelle',hours:20000}]}});const f=r.receipts[0].rows.find(x=>x.activity==='fish');assert.equal(f.hours,20000);assert.equal(r.receipts[0].rows.find(x=>x.activity==='gazelle').hours,12400);assert.ok(Math.abs(a.stock[i]-r.aquatic.stock[i]-f.kg)<1e-8);assert.equal(JSON.stringify(a),before);assert.equal(r.aquatic.quarter,1200)})

test('effort splitting preserves total catch and remaining biomass',()=>{
 const B=17759.82546352856,K=22423.710063516057
 for(const parts of [[10000],[5000,5000],[1,9999],Array(100).fill(100)]){
  let remaining=B,total=0
  for(const h of parts){const c=fishCatch(remaining,K,h);remaining-=c;total+=c}
  assert.ok(Math.abs(total-fishCatch(B,K,10000))<1e-8)
  assert.ok(Math.abs(remaining+total-B)<1e-8)
 }
})
test('marginal catch declines, bounds and invalid input',()=>{
 const B=100,K=200,c1=fishCatch(B,K,10),c2=fishCatch(B-c1,K,10)
 assert.ok(c2<c1);assert.ok(fishCatch(B,K,100)<B)
 assert.equal(fishCatch(B,K,0),0);assert.equal(fishCatch(0,0,10),0)
 assert.throws(()=>fishCatch(B,K,-1));assert.throws(()=>fishCatch(201,K,10))
})
test('shared fish stock across two tribes is conserved and split invariant',()=>{
 const s=structuredClone(g);s.humans.push({...s.humans[0],id:'tribe:z'})
 const r=harvestWithFish(land,s,a,{requestsByTribe:{[id]:[{id:'fish',hours:5000}],'tribe:z':[{id:'fish',hours:5000}]}})
 const sum=r.receipts.reduce((n,x)=>n+x.rows.find(y=>y.activity==='fish').kg,0)
 assert.ok(Math.abs(sum-fishCatch(a.stock[i],a.capacity[i],10000))<1e-8)
 assert.ok(Math.abs(a.stock[i]-r.aquatic.stock[i]-sum)<1e-8)
 assert.ok(r.receipts[1].rows.find(y=>y.activity==='fish').kg<r.receipts[0].rows.find(y=>y.activity==='fish').kg)
})
