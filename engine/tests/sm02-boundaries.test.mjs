import {test} from 'node:test'
import assert from 'node:assert/strict'
import {geographicAreaTransition,periodicUpdateDue} from '../src/models/geographic-transition.mjs'
import {landAreaResidual,riverSupplyChain,terrainCostMultiplier,roadTravelTime,infrastructureConditionAfter,renewableStockStep,generalizedTransportCost} from '../src/models/sm02.mjs'
test('sea level change retains permanent identity',()=>assert.deepEqual(geographicAreaTransition('tile-1',100,80,0,20),{id:'tile-1',total:100,land:60,water:40}))
test('invalid inundation rejected',()=>assert.throws(()=>geographicAreaTransition('x',100,20,0,21)))
test('quarterly cadence crosses two boundaries',()=>assert.equal(periodicUpdateDue(2,7,3),2))
test('land area conserved after transfer',()=>assert.equal(landAreaResidual(100,[30,20,10,10,10,10,5,5]),0))
test('upstream demand reduces downstream supply',()=>assert.ok(riverSupplyChain(100,[80,50]).reaches[1].consumed<riverSupplyChain(100,[20,50]).reaches[1].consumed))
test('technology reduces terrain penalty',()=>assert.ok(terrainCostMultiplier(4,100,.04)<terrainCostMultiplier(4,0,.04)))
test('congestion increases travel time',()=>assert.ok(roadTravelTime(1,20,10,.15,4)>roadTravelTime(1,10,10,.15,4)))
test('abandonment and restoration',()=>{const h=infrastructureConditionAfter(1,0,.1,0,10);assert.ok(h<1);assert.ok(infrastructureConditionAfter(h,1,.1,0,10)>h)})
test('overharvest reduces stock without negative inventory',()=>assert.equal(renewableStockStep(10,100,.1,100,1).stock,0))
test('border cost increases transport cost',()=>assert.equal(generalizedTransportCost(10,1,0,1,0,5,true)-generalizedTransportCost(10,1,0,1,0,0,true),5))
