import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialScenarioCohorts,effectiveFarmArea,openingStorageLoss,annualFoodDiscard} from '../../controller/prototype-demography-food-policy.mjs'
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
