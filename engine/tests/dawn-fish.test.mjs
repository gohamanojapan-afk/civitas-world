import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fishQuarter,fishCatch} from '../src/models/dawn-fish.mjs'
import {spinupFish,harvestWithFish} from '../../controller/dawn-fish.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),a=spinupFish(land),id=g.humans[0].id,i=a.patchIds.indexOf(g.humans[0].patchId)
test('fish mass balance, no spontaneous recovery from zero',()=>{const x=fishQuarter(50,100);assert.equal(x.stock,50-x.deaths+x.births);assert.equal(fishQuarter(0,100).stock,0);assert.equal(fishCatch(0,100,100),0);assert.equal(fishCatch(10,100,10000),10)})
test('only mapped wet patches, stable spinup',()=>{assert.equal(a.stock.filter(x=>x>0).length,13);assert.ok(a.stock[i]>0);assert.ok(Math.abs(fishQuarter(a.stock[i],a.capacity[i]).stock-a.stock[i])<1e-8)})
test('fish debit and shared labor with hunting',()=>{const before=JSON.stringify(a),r=harvestWithFish(land,g,a,{requestsByTribe:{[id]:[{id:'fish',hours:20000},{id:'gazelle',hours:20000}]}});const f=r.receipts[0].rows.find(x=>x.activity==='fish');assert.equal(f.hours,20000);assert.equal(r.receipts[0].rows.find(x=>x.activity==='gazelle').hours,12400);assert.ok(Math.abs(a.stock[i]-r.aquatic.stock[i]-f.kg)<1e-8);assert.equal(JSON.stringify(a),before);assert.equal(r.aquatic.quarter,1200)})
