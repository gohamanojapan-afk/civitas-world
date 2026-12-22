import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {guardProtection,shareGuardHours} from '../src/models/dawn-defense.mjs'
import {compareDawnDefense} from '../../controller/dawn-defense.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id
const opts={requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]},pledges:[{id,hours:5000}]}
test('protection bounded and diminishing',()=>{assert.equal(guardProtection(0,100),0);assert.equal(guardProtection(100,0),0);const a=guardProtection(10,1000),b=guardProtection(20,1000);assert.ok(b>a&&b-a<a&&b<1)})
test('joint contributions conserve integer hours and reject unfunded work',()=>{const p=[{id:'a',hours:3},{id:'b',hours:7}];assert.deepEqual(shareGuardHours(5,p),[{id:'a',hours:2},{id:'b',hours:3}]);assert.throws(()=>shareGuardHours(11,p));assert.throws(()=>shareGuardHours(1,[p[0],p[0]]))})
test('zero guard exact baseline; protection costs actual production',()=>{const before=JSON.stringify(g),a=compareDawnDefense(land,g,opts),b=compareDawnDefense(land,g,{...opts,guardHours:1000});assert.equal(a.netHours,0);assert.equal(a.foodCostKcal,0);assert.ok(b.foodCostKcal>0);assert.ok(b.avoidedDeaths>0);assert.equal(b.exposedHours,a.exposedHours);assert.equal(JSON.stringify(g),before);assert.throws(()=>compareDawnDefense(land,g,{...opts,guardHours:5001}))})
test('no wildlife makes guard labor a net cost',()=>{const s=structuredClone(g),i=land.patches.findIndex(p=>p.id===g.humans[0].patchId);s.nature.animals[i]=[0,0,0,0,0];assert.equal(compareDawnDefense(land,s,{...opts,guardHours:1000}).netHours,-1000)})
