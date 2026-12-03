import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/medical-service-contracts.mjs';
test('workforce no duplicate people',()=>assert.throws(()=>m.describeMedicalWorkforce({personIds:['p','p']})));
test('facility maintenance bounded',()=>assert.throws(()=>m.describeMedicalFacility({facilityId:'f',regionId:'r',staffHours:1,equipmentCapacity:1,maintenance:2})));
test('inventory balance',()=>{const x={productId:'p',regionId:'r',before:10,production:3,imports:2,consumption:4,exports:1,loss:1,after:9};assert.equal(m.validateMedicalInventory(x).after,9);assert.throws(()=>m.validateMedicalInventory({...x,after:10}))});
test('demand needs population evidence',()=>assert.throws(()=>m.describeMedicalDemand({regionId:'r',demand:1})));
test('bottleneck and zero demand',()=>{const x={regionId:'r',demand:10,capacities:{staff:8,facility:9,supplies:4}};assert.equal(m.assessMedicalServiceCapacity(x).unmet,6);assert.equal(m.assessMedicalServiceCapacity({...x,demand:0}).coverage,null)});
test('finance not posted',()=>assert.equal(m.describeMedicalFinance({regionId:'r',expenditure:1,ledgerRef:'l'}).committed,false));
test('access independent of technology',()=>assert.equal(m.describeMedicalAccessGroup({regionId:'r',groupId:'g',classId:'c',legalStatusId:'l',income:1,access:0,technologyRef:'t'}).access,0));
test('population owns mortality',()=>assert.equal(m.describeHealthOutcome({regionId:'r',diseaseRef:'d',nutritionRef:'n',medicalRef:'m',environmentRef:'e',health:.5,mortalityRef:'a',lifeExpectancyRef:'b'}).populationOwner,'SM-03'));
