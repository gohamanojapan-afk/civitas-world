import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-governance-registry.mjs';
test('source registry counts',()=>{assert.equal(Object.keys(m.schedule).length,9);assert.equal(Object.keys(m.owners).length,15);assert.equal(m.validationCases.length,12);assert.equal(Object.keys(m.provisional).length+Object.keys(m.fixed).length,10)});
test('no foreign writes or false verification',()=>{const x=m.describeWarGovernance();assert.equal(x.foreignWritesAllowed,false);assert.equal(x.validationVerified,false);assert.equal(x.fixed.liberationFailureReview,3)});
test('archive referral',()=>{assert.equal(m.describeWarArchive({kind:'peace',recordId:'p'}).storageVerified,false);assert.throws(()=>m.describeWarArchive({kind:'invalid',recordId:'p'}))});
