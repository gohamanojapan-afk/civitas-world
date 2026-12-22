import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {settleFoodQuarter} from '../src/models/dawn-food.mjs'
import {integrateAquaticGenesis,settleDawnFood} from '../../controller/dawn-food.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),old=read('dawn-landscape-v2/genesis.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id
test('integrated genesis reproduces exact independent spinup',()=>{assert.deepEqual(integrateAquaticGenesis(land,old),g);assert.deepEqual(g.nature,old.nature);assert.deepEqual(g.humans,old.humans)})
test('empty stock, shortage and exact consumption',()=>{assert.equal(settleFoodQuarter({requiredKcal:900}).unmetKcal,900);const x=settleFoodQuarter({requiredKcal:900,harvest:[{kind:'freshFish',kcal:900}]});assert.equal(x.consumedKcal,900);assert.equal(x.spoiledKcal,0)})
test('drying trades processing loss for reduced spoilage',()=>{const p={opening:[{kind:'freshFish',kcal:10000}],requiredKcal:0,days:10},a=settleFoodQuarter(p),b=settleFoodQuarter({...p,dryingHours:100});assert.ok(b.closingKcal>a.closingKcal);assert.ok(b.processingLossKcal>0);assert.ok(Math.abs(b.residual)<1e-8)})
test('integrated food settlement preserves input and shares labor',()=>{const before=JSON.stringify(g),r=settleDawnFood(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'dry',hours:2000},{id:'fish',hours:16000},{id:'gazelle',hours:20000}]}});assert.equal(r.receipts[0].rows.find(x=>x.activity==='gazelle').hours,10400);assert.equal(r.food[0].acquiredKcal,r.receipts[0].foodKcal);assert.ok(Math.abs(r.food[0].residual)<1e-6);assert.equal(JSON.stringify(g),before)})
