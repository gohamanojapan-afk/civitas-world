import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tripBudget,returnCargo} from '../src/models/dawn-expedition.mjs'
import {planExpedition,executeExpedition} from '../../controller/dawn-expedition.mjs'
import {exploreDawn} from '../../controller/dawn-exploration.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,home=land.patches.findIndex(p=>p.id===g.humans[0].patchId),i=land.patches[home].neighbors[0],targetId=land.patches[i].id
const options={id,targetId,people:10,huntHours:300}
const knowledge=exploreDawn(land,g,{requestsByTribe:{[id]:[{id:'explore',hours:1000}]},targetsByTribe:{[id]:[targetId]}}).knowledge
test('travel and cargo conservation',()=>{const b=tripBudget({distanceKm:24,people:10,huntHours:60});assert.equal(b.travelHours,120);assert.equal(b.days,3);const c=returnCargo({kg:400,kcalPerKg:1000,capacityKg:250,returnDays:1});assert.equal(c.deliveredKg+c.spoiledKg+c.discardedKg,400);assert.equal(c.deliveredKg,187.5)})
test('unknown target and empty supplies prevent departure',()=>{assert.throws(()=>planExpedition(land,g,options));assert.equal(planExpedition(land,g,{...options,knowledge}).feasible,false);assert.throws(()=>executeExpedition(land,g,{...options,knowledge}))})
test('forecast independent of actual stock, actual debit and food ledger',()=>{const s=structuredClone(g);s.foodInventories[0].lots=[{kind:'dried',kcal:1000000}];const a=planExpedition(land,s,{...options,knowledge});const changed=structuredClone(s);changed.nature.animals[i][1]=0;assert.deepEqual(planExpedition(land,changed,{...options,knowledge}),a);const before=JSON.stringify(s),x=executeExpedition(land,s,{...options,knowledge});assert.equal(s.nature.animals[i][1]-x.nature.animals[i][1],x.actual.heads);assert.ok(Math.abs(x.foodInventories[0].lots.reduce((n,l)=>n+l.kcal,0)-1000000-x.netKcal)<1e-7);assert.equal(JSON.stringify(s),before);assert.equal(executeExpedition(land,changed,{...options,knowledge}).actual.heads,0)})
