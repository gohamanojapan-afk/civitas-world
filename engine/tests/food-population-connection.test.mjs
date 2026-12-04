import {test} from 'node:test'
import assert from 'node:assert/strict'
import {annualFoodPopulationProjection as project} from '../src/models/food-population-connection.mjs'
const i={waterAvailable:100,waterDemand:100,inputs:{labor:1,seed:1,energy:1,materials:1},area:100,potentialYield:803000,temperatureSuitability:1,fertility:1,imports:0,exports:0,reserveRelease:0,loss:0,population:100,days:365}
test('annual food capacity and reserve',()=>{const x=project(i);assert.equal(x.capacity,100);assert.equal(x.pressure,1);assert.equal(x.reserveTarget,160600000)})
test('water scarcity applied once',()=>{const x=project({...i,waterAvailable:50});assert.equal(x.capacity,50);assert.equal(x.pressure,2)})
test('zero supply does not force population change',()=>{const x=project({...i,waterAvailable:0});assert.equal(x.capacity,0);assert.equal(x.pressure,Infinity);assert.equal(i.population,100)})
test('imports and released reserve offset shortage',()=>assert.equal(project({...i,waterAvailable:50,imports:20075000,reserveRelease:20075000}).capacity,100))
test('configured energy demand and invalid period',()=>{assert.equal(project(i,{adultEnergy:4400}).capacity,50);assert.throws(()=>project({...i,days:0}))})
