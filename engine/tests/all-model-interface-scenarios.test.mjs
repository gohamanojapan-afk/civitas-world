import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hazardProbability} from '../src/models/sm01.mjs'
import {configuredRoadTime,configuredIndustrialOutput,configuredLending} from '../src/models/configured-economy.mjs'
import {annualFoodPopulationProjection} from '../src/models/food-population-connection.mjs'
import {configuredSoilFertility} from '../src/models/configured-environment.mjs'
import {configuredScienceAdoption} from '../src/models/configured-science.mjs'
import {configuredStateFormation} from '../src/models/configured-government.mjs'
import {configuredIdeologyBirthHazard,configuredPoliticalSupport} from '../src/models/configured-ideology.mjs'
import {configuredReligionFormation,configuredReligiousAffiliation} from '../src/models/configured-religion.mjs'
import {configuredAuthorityAfter} from '../src/models/configured-persons.mjs'
import {configuredNationalIdentity,configuredFormerStateIdentity} from '../src/models/configured-integration.mjs'
import {configuredDiplomaticDrivers,configuredDiplomaticMemories} from '../src/models/configured-diplomacy.mjs'
import {configuredWarFatigue,configuredPostConflictRates} from '../src/models/configured-conflict.mjs'
import {configuredFrontierAfter,configuredFrontierRecovery} from '../src/models/configured-frontier.mjs'
import {configuredCulturalCreation,configuredCulturalAdjustment} from '../src/models/configured-culture.mjs'
import {configuredHistoricalMemory,configuredHistoricalSignificance} from '../src/models/configured-relations.mjs'
import {configuredHistoricalLegacy} from '../src/models/configured-history.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
// Explicit, synthetic interface scenarios. They are not a new world law or
// calibrated simulation. The test supplies normalized mappings where needed.
test('SM16 -> SM04 -> SM03 -> SM07: scarce water and soil constrain food and formation capacity',()=>{
 const base={waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},area:10,potentialYield:100,temperatureSuitability:1,fertility:.5,population:1,imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:1}
 const healthy=annualFoodPopulationProjection(base),dry=annualFoodPopulationProjection({...base,waterAvailable:.5})
 assert.equal(healthy.produced,500);assert.equal(dry.produced,250)
 assert.ok(dry.capacity<healthy.capacity)
 const next=configuredSoilFertility({current:base.fertility,improvement:0,degradation:0,years:1})
 assert.ok(annualFoodPopulationProjection({...base,fertility:next}).produced>healthy.produced)
 const formation=x=>configuredStateFormation({axes:[1,Math.min(1,x.capacity/base.population),1,1,1,1],accumulatedYears:10,base:.1,sensitivity:5,years:1,eligible:true})
 assert.ok(formation(dry).score<formation(healthy).score)
 assert.ok(formation(dry).probability<formation(healthy).probability)
})
test('SM15 -> SM05 -> SM02, SM06: adoption affects potential output but financing and transport remain constraints',()=>{
 const a=configuredScienceAdoption({current:.1,conditions:1,capacity:1,years:1}).adoption
 assert.ok(a>.1)
 const out=x=>configuredIndustrialOutput({productivity:1+x,capital:100,labor:100,facility:1e3,inputs:[]})
 assert.ok(out(a)>out(.1))
 assert.ok(configuredRoadTime(1,out(a),100)>configuredRoadTime(1,out(.1),100))
 const credit=configuredLending({eligible:true,equity:10,riskWeightedAssets:100,newRiskWeight:1,liquidityLimit:100,borrowerLimit:100})
 close(credit,25)
 // A scenario funding ceiling bounds output independently of productivity.
 const constrained=configuredIndustrialOutput({productivity:1+a,capital:100,labor:100,facility:credit,inputs:[]})
 close(constrained,credit)
})
test('SM01, SM08, SM09, SM17: candidate formation probabilities stay bounded and eligibility stays independent',()=>{
 const ideology={eligible:true,primordial:false,base:.1,knowledge:1,communication:1,grievance:0,experience:0,diversity:0,alpha:1,beta:1,a:1,b:1,c:1}
 const religion={eligible:true,primordial:false,base:.1,drivers:Array(5).fill(0),coefficients:Array(5).fill(1)}
 const culture={eligible:true,initialEligible:false,base:.1,inputs:Array(5).fill(1),exponents:Array(5).fill(1)}
 for(const [f,input] of [[configuredIdeologyBirthHazard,ideology],[configuredReligionFormation,religion],[configuredCulturalCreation,culture]]){
  const p=hazardProbability(f(input),1);assert.ok(p>0&&p<1);assert.equal(hazardProbability(f({...input,eligible:false}),1),0)
 }
 const faith=configuredReligiousAffiliation([90,10],[[1,0],[0,1]])
 const support=configuredPoliticalSupport({kind:'ideology',current:[1,0],utilities:[0,0],temperature:1,years:5})
 assert.deepEqual(faith,[90,10]);close(support.reduce((s,v)=>s+v,0),1)
})
test('SM10, SM11, SM12, SM17, SM18: independent authority, national identity and historical memory',()=>{
 const a=configuredAuthorityAfter({kind:'historical',current:1,achievement:0,loss:1,gainMultiplier:1,lossMultiplier:1,titleAbuse:0,years:100})
 close(a,.5)
 close(configuredFormerStateIdentity({current:1,years:100}),.5)
 const identity=configuredNationalIdentity({current:0,economicContact:1,socialContact:0,trust:1,discrimination:0,lossRate:0,years:1})
 assert.ok(identity>0)
 const m=configuredDiplomaticMemories({grievance:{current:100,severity:[0],association:[1],severityClass:'major'},gratitude:{current:100,severity:[0],association:[1],severityClass:'minor'},years:20})
 close(m.grievance,configuredHistoricalMemory(100,0,20,'majorDiplomatic'))
 close(m.gratitude,configuredHistoricalMemory(100,0,20,'minorDiplomatic'))
 const culture=configuredCulturalAdjustment({preference:{current:0,target:1},authority:{current:0,target:1},ethnicMemory:{current:1,reactivation:0},years:20})
 close(culture.ethnicMemory,configuredHistoricalMemory(1,0,20,'ethnicCulture'))
 const signals=configuredDiplomaticDrivers({threatsA:[0],threatsB:[0],ideology:0,religion:0,economicDependency:0,grievance:m.grievance/100,gratitude:m.gratitude/100})
 assert.ok(signals.grievance<0&&signals.gratitude>0)
 const score=configuredHistoricalSignificance([1,.8,.5,culture.ethnicMemory,.5])
 assert.ok(score>0&&score<1)
})
test('SM13, SM14, SM18: recovery and historical eligibility do not force political restoration',()=>{
 const fatigue=configuredWarFatigue({current:1,accumulation:0,recovery:.1,years:1})
 assert.ok(fatigue<1)
 const post=configuredPostConflictRates({resources:Array(10).fill(.5),weights:Array(10).fill(.1),recoveryRate:1,loyaltyRate:.1})
 close(post.capacity,.5)
 const output=configuredFrontierRecovery({maximum:100,recoveryPotential:50,availability:{labor:1,capital:post.capacity,material:1,energy:1,technology:1}})
 close(output,25)
 const frontier=configuredFrontierAfter({current:.5,governance:0,years:1})
 assert.ok(frontier>.5)
 const recovered=configuredFrontierAfter({current:frontier,governance:1,years:1})
 assert.ok(recovered<frontier)
 const legacy=configuredHistoricalLegacy({kind:'golden',active:false,duration:29,score:.9,enter:.8,years:1})
 assert.equal(legacy.eligible,true)
 assert.equal(configuredHistoricalLegacy({kind:'golden',active:legacy.active,duration:0,score:.9,enter:.8,years:1}).eligible,false)
})
