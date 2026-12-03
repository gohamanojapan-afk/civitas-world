import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/resource-environment.mjs';
test('resource types bounded by availability',()=>{for(const kind of ['depletable','renewable','flow'])assert.throws(()=>m.validateResourceUse({resourceId:'r',kind,available:1,use:2}))});
test('economic exit before exhaustion',()=>{const x=m.proposeExtractionExit({resourceId:'r',remaining:10,revenue:1,cost:2,accepted:true});assert.equal(x.economicLoss,true);assert.equal(x.physicalExhaustion,false)});
test('revenue conserved',()=>{const x={stateId:'s',revenue:5,allocation:{consumption:1,education:1,financialAssets:1,infrastructure:1,otherIndustry:1}};assert.equal(m.validateResourceRevenue(x).automaticCollapse,false);assert.throws(()=>m.validateResourceRevenue({...x,revenue:4}))});
test('transition costs independent',()=>assert.equal(m.describeEnergyTransitionCosts({actorId:'a',investment:2,assetImpairment:3,laborMovement:4,trainingRequired:true}).assetImpairment,3));
test('eight loads required',()=>{assert.equal(m.environmentalLoads.length,8);assert.throws(()=>m.describeEnvironmentalLoads({regionId:'r',loads:{air:1}}))});
test('cleanup technology required',()=>assert.equal(m.proposePollutionCleanup({regionId:'r',kind:'air',resources:{funding:1,labor:1,equipment:1},technologyAvailable:false,accepted:true}).effects.length,0));
test('transboundary referral',()=>assert.deepEqual(m.proposeTransboundaryPollution({source:'a',affected:'b',channel:'river',evidenceId:'e',accepted:true}).effects,['refer-to-SM12']));
test('source removal not instantaneous recovery',()=>assert.equal(m.assessEnvironmentalRecovery({regionId:'r',sourceRemoved:true,remainingDamage:{forest:1,soil:2,waterQuality:3,ecosystem:4}}).automaticRecovery,false));
