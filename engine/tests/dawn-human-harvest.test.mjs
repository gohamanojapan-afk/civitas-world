import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {harvestDawnQuarter} from '../../controller/dawn-human-harvest.mjs'
import {huntYield,gatherYield} from '../src/models/dawn-human-harvest.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),id=g.humans[0].id,i=land.patches.findIndex(p=>p.id===g.humans[0].patchId)
test('zero effort, zero stock and cap',()=>{
 const p={stock:100,areaKm2:1,hours:100,searchKm2PerHour:1,success:1,maxFraction:.15}
 assert.equal(huntYield(p),15);assert.equal(huntYield({...p,hours:0}),0);assert.equal(huntYield({...p,stock:0}),0);assert.equal(huntYield({...p,areaKm2:0}),0)
 assert.equal(gatherYield({stockKg:10,hours:100,edibleFraction:.05,kgPerHour:.5}),.5)
})
test('founder harvest debits exact animals and plants without changing genesis',()=>{
 const before=JSON.stringify(g),r=harvestDawnQuarter(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'hare',hours:10000},{id:'gazelle',hours:10000},{id:'wild-bovid',hours:10000},{id:'forbs',hours:1000}]}})
 assert.equal(JSON.stringify(g),before);assert.equal(r.nature.quarter,g.nature.quarter)
 const rows=r.receipts[0].rows;assert.equal(rows.reduce((n,x)=>n+x.hours,0),28400)
 for(let j=0;j<3;j++)assert.equal(g.nature.animals[i][j]-r.nature.animals[i][j],rows[j].heads)
 assert.deepEqual(r.nature.animals.filter((_,j)=>j!==i),g.nature.animals.filter((_,j)=>j!==i))
 assert.equal(r.receipts[0].foodKcal,rows.reduce((n,x)=>n+x.kcal,0))
})
test('gathering debits actual standing stock and competing tribes share remaining stock',()=>{
 const s=structuredClone(g);s.nature.plants[i][2]=100;s.humans.push({...s.humans[0],id:'tribe:z'})
 const r=harvestDawnQuarter(land,s,{requestsByTribe:{[id]:[{id:'forbs',hours:100}], 'tribe:z':[{id:'forbs',hours:100}]}})
 assert.equal(r.receipts[0].rows[0].kg,5);assert.equal(r.receipts[1].rows[0].kg,4.75);assert.equal(r.nature.plants[i][2],90.25)
})
test('invalid requests rejected and no work leaves nature unchanged',()=>{
 assert.deepEqual(harvestDawnQuarter(land,g).nature,g.nature)
 assert.throws(()=>harvestDawnQuarter(land,g,{requestsByTribe:{[id]:[{id:'fish',hours:1}]}}))
 assert.throws(()=>harvestDawnQuarter(land,g,{requestsByTribe:{unknown:[]}}))
})
