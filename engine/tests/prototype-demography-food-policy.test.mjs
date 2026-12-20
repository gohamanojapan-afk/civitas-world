import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialScenarioCohorts,effectiveFarmArea,openingStorageLoss,annualFoodDiscard,scenarioFertilityRates,scenarioMortalityBand,scenarioNaturalHazard} from '../../controller/prototype-demography-food-policy.mjs'
test('synthetic founding cohorts conserve integer population and preserve separate legacy profile',()=>{
 for(const n of [1,2,49,50,51,1234])for(const u of [0,.25,.5,.999999]){
  const x=initialScenarioCohorts(n,'distributed',u)
  assert.equal(x.length,76);assert.equal(x.reduce((a,b)=>a+b,0),n);assert.ok(x.every(v=>Number.isSafeInteger(v)&&v>=0))
 }
 const x=initialScenarioCohorts(1000,'distributed',.5)
 assert.deepEqual([x.slice(0,15),x.slice(15,45),x.slice(45,75),x.slice(75)].map(a=>a.reduce((n,v)=>n+v,0)),[360,440,180,20])
 const legacy=initialScenarioCohorts(50,'founders20',.25)
 assert.equal(legacy[20],50);assert.equal(legacy.reduce((n,v)=>n+v,0),50)
})
test('farm utilization responds to working-age residents without exceeding land limit',()=>{
 const cohorts=Array(76).fill(0);cohorts[4]=20;cohorts[20]=50;cohorts[75]=20
 const g={cohorts}
 assert.equal(effectiveFarmArea(1000,.002,[g],'labor-limited',.005),.25)
 cohorts[20]=100;assert.equal(effectiveFarmArea(1000,.002,[g],'labor-limited',.005),.5)
 assert.equal(effectiveFarmArea(100,.002,[g],'labor-limited',.005),.2)
 assert.equal(effectiveFarmArea(100,.002,[g],'fixed',.005),.2)
 cohorts[20]=0;assert.equal(effectiveFarmArea(100,.002,[g],'labor-limited',.005),0)
})
test('annual loss and reserve cap preserve feasible consumption and account for all waste',()=>{
 const base={openingStock:2000,harvest:2000,demand:1000,spoilage:openingStorageLoss(2000,.1),closingPopulation:1,dailyEnergy:1,storageYears:2}
 assert.equal(base.spoilage,200);assert.equal(annualFoodDiscard(base),2280)
 assert.equal(2000+2000-1000-2280,720)
 assert.equal(annualFoodDiscard({...base,harvest:0,demand:2000}),200)
 assert.equal(annualFoodDiscard({...base,closingPopulation:0}),3000)
 assert.throws(()=>annualFoodDiscard({...base,spoilage:2001}))
})

test('age-dependent schedule matches approved provisional crude-rate range without fixing population outcome',()=>{
 const age=initialScenarioCohorts(100000,'distributed',.5),fertility=scenarioFertilityRates(76,'age-specific',.04)
 assert.ok(Math.abs(fertility.reduce((a,b)=>a+b,0)-4.8)<1e-12)
 const births=age.reduce((s,n,i)=>s+n*fertility[i]/2,0)/100000
 const naturalDeaths=age.reduce((s,n,i)=>s+n*(-Math.expm1(-scenarioNaturalHazard(scenarioMortalityBand(i,'age-specific'),'age-specific',.006))),0)/100000
 assert.ok(births>=.03&&births<=.045);assert.ok(naturalDeaths>=.025&&naturalDeaths<=.04)
 assert.equal(fertility[10],0);assert.equal(fertility[45],0);assert.ok(fertility[25]>fertility[15])
 assert.ok(scenarioNaturalHazard(scenarioMortalityBand(0,'age-specific'),'age-specific',.006)>scenarioNaturalHazard(scenarioMortalityBand(30,'age-specific'),'age-specific',.006))
 assert.ok(scenarioNaturalHazard(scenarioMortalityBand(75,'age-specific'),'age-specific',.006)>scenarioNaturalHazard(scenarioMortalityBand(30,'age-specific'),'age-specific',.006))
 assert.ok(scenarioFertilityRates(76,'age-specific',0).every(n=>n===0))
 assert.equal(scenarioNaturalHazard(0,'age-specific',0),0)
 assert.ok(Math.abs(scenarioFertilityRates(76,'legacy',.04).reduce((a,b)=>a+b,0)-1.2)<1e-12)
})
