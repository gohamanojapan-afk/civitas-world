import {test} from 'node:test'
import assert from 'node:assert/strict'
import {culturalDemand,travelDemand,feasibleTrips,presentPopulation,tourismExpenditure,tourismDependency,heroicInfluenceAfter} from '../src/models/sm17.mjs'
test('culture demand',()=>assert.equal(culturalDemand(100,2,1,.5,1,1,1),100))
test('travel cost and safety',()=>{assert.equal(travelDemand(100,1,1,0,1,1,1,1),100);assert.equal(travelDemand(100,1,1,0,0,1,1,1),0)})
test('capacity bottleneck',()=>assert.equal(feasibleTrips(100,50,40,30.5),30))
test('visitors conserve present population across regions',()=>{assert.equal(presentPopulation(100,20,10)+presentPopulation(200,10,20),300);assert.throws(()=>presentPopulation(100,101,0))})
test('sector expenditures',()=>assert.deepEqual(tourismExpenditure(10,[2,3,4]),[20,30,40]))
test('independent dependency axes',()=>assert.deepEqual(tourismDependency([10,20,0,1],[100,40,0,2]),[.1,.5,null,.5]))
test('heroic influence Euler step',()=>{assert.equal(heroicInfluenceAfter(10,2,3,1,.1,1),15);assert.throws(()=>heroicInfluenceAfter(10,0,0,0,2,1))})
