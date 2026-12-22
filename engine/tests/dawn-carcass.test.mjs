import test from 'node:test'
import assert from 'node:assert/strict'
import {butcherCarcass,loadMaterials} from '../src/models/dawn-carcass.mjs'
import {guilds} from '../../controller/dawn-ecology.mjs'
import {harvestDawnQuarter} from '../../controller/dawn-human-harvest.mjs'
import {readFileSync} from 'node:fs'
test('mass conserved for all hunted guilds and zero heads',()=>{for(const g of guilds.slice(0,3))for(const heads of [0,1,100]){const x=butcherCarcass({activity:g.id,heads,meatKgPerHead:g.carcassKg});assert.ok(Math.abs(x.wholeKg-x.meatKg-x.wasteKg-Object.values(x.materials).reduce((a,b)=>a+b,0))<1e-8);assert.equal(x.meatKg,heads*g.carcassKg)}assert.throws(()=>butcherCarcass({activity:'lion',heads:1,meatKgPerHead:1}))})
test('cargo capacity and material conservation',()=>{const x=loadMaterials({hide:3,bone:4},5);assert.deepEqual(x.delivered,{hide:3,bone:2});assert.deepEqual(x.left,{hide:0,bone:2});assert.equal(x.remaining,0)})
test('local harvest debits animals once and reports byproducts',()=>{const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,i=land.patches.findIndex(p=>p.id===g.humans[0].patchId),a=harvestDawnQuarter(land,g,{requestsByTribe:{[id]:[{id:'gazelle',hours:10000}]}}),row=a.receipts[0].rows[0];assert.ok(row.heads>0);assert.equal(g.nature.animals[i][1]-a.nature.animals[i][1],row.heads);assert.equal(row.carcass.materials.hide,3*row.heads);assert.equal(row.kcal,row.kg*1400)})
