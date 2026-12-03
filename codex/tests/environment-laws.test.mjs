import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/environment-laws.mjs';
test('watershed independent of borders',()=>assert.equal(m.describeEnvironmentalBoundary({environmentId:'w',level:'watershed'}).politicalBoundaryIndependent,true));
test('natural climate without human emissions',()=>assert.equal(m.describeClimateDrivers({humanEmission:0,naturalEmission:2,naturalAbsorption:1}).fixedClimateEra,false));
test('crop suitability referral',()=>assert.deepEqual(m.proposeCropSuitabilityChange({regionId:'r',cropId:'c',factors:{temperature:1,water:0,soil:1,growingPeriod:1}}).effects,['refer-to-SM04']));
test('forest area conserved',()=>assert.throws(()=>m.validateForestLand({tileId:'t',landArea:10,forestArea:8,otherLandArea:3,biomass:20})));
test('land recovery not automatic',()=>assert.equal(m.proposeLandRecovery({tileId:'t',kind:'afforestation',accepted:false}).effects.length,0));
test('water allocations constrained',()=>{const x={watershedId:'w',available:5,allocations:{domestic:1,agriculture:1,industry:1,power:1,ecosystem:1}};assert.equal(m.validateWaterAllocation(x).total,5);assert.throws(()=>m.validateWaterAllocation({...x,available:4}))});
test('river crisis not automatic war',()=>assert.equal(m.proposeRiverDiplomacy({watershedId:'w',upstream:'a',downstream:'b',kind:'crisis',accepted:true}).automaticWar,false));
