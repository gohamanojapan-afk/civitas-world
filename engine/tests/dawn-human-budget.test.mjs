import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {humanQuarterBudget,allocateHumanHours,humanDefaults} from '../src/models/dawn-human-budget.mjs'
import {planDawnHumanQuarter} from '../../controller/dawn-human-budget.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../../evaluation/'+p,import.meta.url),'utf8'))
test('founder requirements and shared labor',()=>{
 const b=humanQuarterBudget(100)
 assert.deepEqual(b,{population:100,workers:60,personDays:9000,foodKcal:19800000,waterLiters:27000,workerHours:32400})
 assert.deepEqual(allocateHumanHours(b,[{id:'water',hours:4000},{id:'hunt',hours:30000}]),{allocations:[{id:'water',requested:4000,allocated:4000,unfilled:0},{id:'hunt',requested:30000,allocated:28400,unfilled:1600}],remaining:0})
})
test('zero population and invalid budgets',()=>{
 assert.equal(humanQuarterBudget(0).workerHours,0)
 assert.throws(()=>humanQuarterBudget(-1))
 assert.throws(()=>humanQuarterBudget(100,{...humanDefaults,workerFraction:1.1}))
 assert.throws(()=>allocateHumanHours(humanQuarterBudget(1),[{id:'a',hours:1},{id:'a',hours:1}]))
})
test('approved genesis remains unchanged during planning',()=>{
 const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),before=JSON.stringify(g)
 const [p]=planDawnHumanQuarter(land,g)
 assert.equal(p.population,100);assert.equal(p.foodKcal,19800000);assert.equal(p.waterSupplyLiters,null);assert.equal(p.foodSupplyKcal,null);assert.equal(JSON.stringify(g),before)
})
