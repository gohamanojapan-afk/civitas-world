import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {populationQuarter,populationDefaults} from '../src/models/dawn-population.mjs'
import {settleDawnPopulation} from '../../controller/dawn-population.mjs'
import {planDawnHumanQuarter} from '../../controller/dawn-human-budget.mjs'
const base={population:100,requiredKcal:100,consumedKcal:100,random:()=>.5}
test('extinction absorbing, no artificial floor',()=>{const a=populationQuarter({...base,wildlifeDeaths:100});assert.equal(a.closingPopulation,0);assert.equal(populationQuarter({...base,population:0,requiredKcal:0,consumedKcal:0}).births,0)})
test('hunger mortality and no births at zero coverage',()=>{const p={...populationDefaults,naturalDeath:0,maxHungerDeath:1};const a=populationQuarter({...base,consumedKcal:0,parameters:p});assert.equal(a.hungerDeaths,100);assert.equal(a.births,0);assert.equal(a.closingPopulation,0)})
test('recovery and new injury labor carryover',()=>{const a=populationQuarter({...base,injured:10,newInjuries:5});assert.equal(a.recovered,10);assert.equal(a.closingInjured,5);assert.equal(a.workerHours,31800)})
test('integrated population ledger, reproducibility and next budget',()=>{const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,before=JSON.stringify(g),opts={requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]}};const a=settleDawnPopulation(land,g,opts),d=a.demographics[0];assert.deepEqual(a,settleDawnPopulation(land,g,opts));assert.equal(d.population+d.births-d.wildlifeDeaths-d.naturalDeaths-d.hungerDeaths,d.closingPopulation);assert.equal(planDawnHumanQuarter(land,{...g,humans:a.humans})[0].workerHours,d.workerHours);assert.equal(JSON.stringify(g),before)})
