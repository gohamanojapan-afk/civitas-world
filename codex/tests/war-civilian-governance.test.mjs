import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-civilian-governance.mjs';
test('loss categories refer to population owner',()=>assert.equal(m.describeLossCategories({warId:'w',militaryRef:'m',civilianRef:'c',diseaseRef:'d',famineRef:'f'}).owner,'SM-03'));
test('political consequences not automatic',()=>assert.equal(m.describePoliticalConsequences({fatigueRef:'f',trustRef:'t',movementRef:'m',governmentRef:'g'}).automaticTransition,false));
test('administration owner',()=>assert.equal(m.describeCivilAdministration({regionId:'r',taxRef:'t',justiceRef:'j',servicesRef:'s'}).owner,'SM-07'));
test('autonomy not automatic',()=>assert.equal(m.describeAutonomyMovements({regionId:'r',autonomyRef:'a',independenceRef:'i',restorationRef:'s'}).automaticTransition,false));
test('postwar diplomacy referral',()=>assert.equal(m.describePostwarOrder({treatyRef:'t',diplomacyRef:'d',communityRef:'c',influenceRef:'i'}).owner,'SM-12'));
test('only distinct ended failures count',()=>{const e={movementId:'m',civilizationId:'c',warId:'a',status:'ended',outcome:'failure'};const x={movementId:'m',civilizationId:'c',records:[e,e,{...e,warId:'b'},{...e,warId:'c',status:'ceasefire'},{...e,warId:'d',movementId:'other'},{...e,warId:'foreign',civilizationId:'other'}]};assert.equal(m.reviewHistoricalMovement(x).reviewRequired,false);x.records.push({...e,warId:'e'});assert.equal(m.reviewHistoricalMovement(x).reviewRequired,true);assert.throws(()=>m.reviewHistoricalMovement({...x,records:[e,{...e,outcome:'success'}]}))});
test('authority transfer requires external decision',()=>assert.equal(m.describeAuthorityReview({movementId:'m',reviewRef:'r',authorityRef:'a',relocationRef:'l',reconstructionRef:'c'}).automaticTransfer,false));

test('missing civilization identity cannot count as a failure',()=>assert.throws(()=>m.reviewHistoricalMovement({movementId:'m',civilizationId:'c',records:[{movementId:'m',warId:'w',status:'ended',outcome:'failure'}]})));
