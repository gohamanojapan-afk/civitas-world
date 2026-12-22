import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {wildlifeCasualties} from '../src/models/dawn-wildlife-risk.mjs'
import {evaluateDawnWildlife} from '../../controller/dawn-wildlife.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id
const base={animals:[0,0,0,0,100],areaKm2:1,workers:60,exposedHours:32400,random:()=>0}
test('no exposure or animals means no casualties',()=>{for(const p of [{...base,exposedHours:0},{...base,animals:[0,0,0,0,0]}]){const x=wildlifeCasualties(p);assert.equal(x.deaths+x.injured,0);assert.equal(x.expectedContacts,0)}})
test('bounded mutually exclusive casualties and labor loss',()=>{const x=wildlifeCasualties(base);assert.equal(x.deaths,60);assert.equal(x.injured,0);assert.equal(x.survivingWorkers,0);const y=wildlifeCasualties({...base,random:()=>.5});assert.equal(y.injured,60);assert.equal(y.lostHours,7200);assert.equal(y.deaths,0)})
test('density and exposure increase expected casualties',()=>{const a=wildlifeCasualties(base),b=wildlifeCasualties({...base,areaKm2:1000}),c=wildlifeCasualties({...base,exposedHours:100});assert.ok(a.expectedDeaths>b.expectedDeaths);assert.ok(a.expectedDeaths>c.expectedDeaths);assert.throws(()=>wildlifeCasualties({...base,exposedHours:32401}))})
test('integrated deterministic settlement and population conservation',()=>{const before=JSON.stringify(g),options={requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]},seed:42},a=evaluateDawnWildlife(land,g,options),b=evaluateDawnWildlife(land,g,options);assert.deepEqual(a,b);assert.equal(a.humans[0].population+a.casualties[0].deaths,100);assert.equal(a.casualties[0].exposedHours,32400);assert.equal(JSON.stringify(g),before);assert.ok(Math.abs(a.food[0].residual)<1e-6)})
