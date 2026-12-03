import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodTransitBalance,routeFoodCapacity,foodDependency,affordableFood,effectiveFoodAid,feasibleFarmInvestment,cropOutput,nutritionState,effectiveLabor,nutrientAdequacy} from '../src/models/sm04.mjs'
import {foodSupportedPopulation,populationPressure} from '../src/models/sm03.mjs'
test('transit conservation including loss',()=>{const r=foodTransitBalance(100,20,50,30,10,5);assert.deepEqual(r,{origin:70,transit:35,destination:60,losses:5});assert.equal(r.origin+r.transit+r.destination+r.losses,170);assert.throws(()=>foodTransitBalance(10,0,0,5,6,0),RangeError)})
test('shared route capacity',()=>{assert.equal(routeFoodCapacity(100,[20,30],2),25);assert.equal(routeFoodCapacity(10,[20],1),0)})
test('independent dependency measures',()=>assert.deepEqual(foodDependency(120,100,60,40),{selfSufficiency:1.2,importDependence:.4}))
test('affordability differs from nutritional need',()=>{assert.equal(affordableFood(20,2,100),10);assert.equal(affordableFood(0,0,100),100)})
test('aid delivery constraints',()=>assert.equal(effectiveFoodAid(100,80,60,.5),30))
test('investment funding ceiling',()=>assert.equal(feasibleFarmInvestment(100,20,30),50))
test('SM03-SM04 food shortage feedback and relief, illustrative external response',()=>{const step=(n,aid)=>{const labor=effectiveLabor([{labor:100,nutrition:n,health:1,skill:1}]);const output=cropOutput({area:100,potentialYield:1,suitability:1,fertility:1,inputFactor:labor/100});const capacity=foodSupportedPopulation(output,aid,0,0,0,1);return {output,pressure:populationPressure(100,capacity),nutrition:nutritionState(n,nutrientAdequacy(output+aid,100),.2,.8,1)}};const first=step(.6,0),second=step(first.nutrition,0),relief=step(first.nutrition,100);assert.ok(first.pressure>1&&second.output<first.output&&second.nutrition<first.nutrition);assert.ok(relief.nutrition>first.nutrition&&relief.pressure<1)})
