import {test} from 'node:test'
import assert from 'node:assert/strict'
import {soilFertility,nutrientDemand,nutrientAdequacy,nutritionState,effectiveLabor,supplyConcentration} from '../src/models/sm04.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('soil recovery and depletion',()=>{close(soilFertility(0,1,0,0,0,1),1-Math.exp(-1));assert.equal(soilFertility(.5,0,0,1,0,1),0)})
test('independent nutrient demand',()=>assert.deepEqual(nutrientDemand([10,20],[[2,3],[1,4]],.5),[20,55]))
test('adequacy can exceed one',()=>{assert.equal(nutrientAdequacy(120,100),1.2);assert.equal(nutrientAdequacy(0,0),null)})
test('nutrition memory and time partition',()=>{close(nutritionState(1,0,1,1,1),Math.exp(-1));close(nutritionState(nutritionState(.2,.7,.1,.2,2),.7,.1,.2,3),nutritionState(.2,.7,.1,.2,5))})
test('effective labor',()=>assert.equal(effectiveLabor([{labor:100,nutrition:.5,health:.8,skill:2}]),80))
test('supplier concentration',()=>{assert.equal(supplyConcentration([50,50]),.5);assert.equal(supplyConcentration([100,0]),1);assert.equal(supplyConcentration([0,0]),null)})
