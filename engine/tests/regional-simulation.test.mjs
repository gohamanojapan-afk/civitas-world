import {test} from 'node:test'
import assert from 'node:assert/strict'
import {simulateRegionalYears} from '../src/engine/regional-simulation.mjs'
const snapshot={population:new Map([['a',100],['b',100]]),food:new Map([['a',100],['b',100]]),inTransit:new Map([['route',0]]),reserves:new Map(),accounts:new Map()}
const input={waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},area:100,potentialYield:803000,temperatureSuitability:1,fertility:1,imports:0,exports:0,reserveRelease:0,loss:0,days:365}
const scenario=year=>({regions:['a','b'].map(id=>({id,input,realized:{births:1,deaths:1,discarded:0}})),transfers:[{kind:'movePopulation',from:year%2?'b':'a',to:year%2?'a':'b',amount:1}]})
for(const years of [100,1000,10000])test(years+' years conserve stocks',()=>{const x=simulateRegionalYears(snapshot,years,scenario);assert.equal(x.state.population.get('a'),100);assert.equal(x.births,BigInt(years)*2n);assert.equal(x.harvest,160600000n*BigInt(years));assert.equal(snapshot.food.get('a'),100)})
test('zero years and invalid years',()=>{assert.deepEqual(simulateRegionalYears(snapshot,0,scenario).state,snapshot);assert.throws(()=>simulateRegionalYears(snapshot,-1,scenario))})
