import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredSoilFertility,configuredForestBiomassRate,configuredInfrastructureRecovery,configuredAnnualSoilFoodProjection} from '../src/models/configured-environment.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('C-008 soil recovery matches source and explicit override',()=>{
 const input={current:.5,improvement:0,degradation:0,years:1}
 close(configuredSoilFertility(input),1-.5*Math.exp(-.01))
 close(configuredSoilFertility(input,{soilRecovery:0}),.5)
 assert.throws(()=>configuredSoilFertility(input,{soilRecovery:-1}))
})
test('forest biomass source rate and harvest balance',()=>{
 const input={stock:50,capacity:100,harvest:2,damage:1,planting:.5}
 close(configuredForestBiomassRate(input),.03*50*.5-2-1+.5)
 close(configuredForestBiomassRate(input,{forestRegeneration:0}),-2.5)
})
test('infrastructure recovery source coefficient and resource gate',()=>{
 const input={current:.2,domesticCapacity:1,aidRate:0,years:2}
 close(configuredInfrastructureRecovery(input),1-.8*Math.exp(-.24))
 close(configuredInfrastructureRecovery({...input,domesticCapacity:0}),.2)
 assert.throws(()=>configuredInfrastructureRecovery({...input,domesticCapacity:1.1}))
})
const food={population:1,area:10,potentialYield:100,temperatureSuitability:1,waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},dailyEnergy:1,days:360,imports:0,exports:0,reserveRelease:0,loss:0}
const soil={current:.5,improvement:0,degradation:0,years:1}
test('SM04 reads opening fertility, SM16 alone calculates next fertility',()=>{
 const result=configuredAnnualSoilFoodProjection(food,soil)
 close(result.projection.produced,500)
 close(result.nextFertility,1-.5*Math.exp(-.01))
 assert.equal(soil.current,.5)
 assert.equal(Object.hasOwn(food,'fertility'),false)
})
test('next period consumes prior closing fertility exactly once',()=>{
 const a=configuredAnnualSoilFoodProjection(food,soil)
 const b=configuredAnnualSoilFoodProjection(food,{...soil,current:a.nextFertility})
 close(b.projection.produced,1000*a.nextFertility)
 close(b.nextFertility,1-.5*Math.exp(-.02))
})
test('reject duplicate fertility input and nonannual interval',()=>{
 assert.throws(()=>configuredAnnualSoilFoodProjection({...food,fertility:.5},soil))
 assert.throws(()=>configuredAnnualSoilFoodProjection(food,{...soil,years:2}))
})
