import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-civilian-governance.mjs';
test('loss categories refer to population owner',()=>assert.equal(m.describeLossCategories({warId:'w',militaryRef:'m',civilianRef:'c',diseaseRef:'d',famineRef:'f'}).owner,'SM-03'));
test('political consequences not automatic',()=>assert.equal(m.describePoliticalConsequences({fatigueRef:'f',trustRef:'t',movementRef:'m',governmentRef:'g'}).automaticTransition,false));
test('administration owner',()=>assert.equal(m.describeCivilAdministration({regionId:'r',taxRef:'t',justiceRef:'j',servicesRef:'s'}).owner,'SM-07'));
test('autonomy not automatic',()=>assert.equal(m.describeAutonomyMovements({regionId:'r',autonomyRef:'a',independenceRef:'i',restorationRef:'s'}).automaticTransition,false));
test('postwar diplomacy referral',()=>assert.equal(m.describePostwarOrder({treatyRef:'t',diplomacyRef:'d',communityRef:'c',influenceRef:'i'}).owner,'SM-12'));
test('only distinct ended failures count',()=>{const e={movementId:'m',civilizationId:'c',warId:'a',status:'ended',outcome:'failure'};const x={movementId:'m',civilizationId:'c',records:[e,e,{...e,warId:'b'},{...e,warId:'c',status:'ceasefire'},{...e,warId:'d',movementId:'other'},{...e,warId:'foreign',civilizationId:'other'}]};assert.equal(m.reviewHistoricalMovement(x).reviewRequired,false);x.records.push({...e,warId:'e'});assert.equal(m.reviewHistoricalMovement(x).reviewRequired,true);assert.throws(()=>m.reviewHistoricalMovement({...x,records:[e,{...e,outcome:'success'}]}))});
test('authority transfer requires external decision',()=>assert.equal(m.describeAuthorityReview({movementId:'m',reviewRef:'r',authorityRef:'a',relocationRef:'l',reconstructionRef:'c'}).automaticTransfer,false));

test('missing civilization identity cannot count as a failure',()=>assert.throws(()=>m.reviewHistoricalMovement({movementId:'m',civilizationId:'c',records:[{movementId:'m',warId:'w',status:'ended',outcome:'failure'}]})));

test('authority review eligibility derives from scoped history, never transfers authority',()=>{
 const e={movementId:'m',civilizationId:'c',warId:'1',status:'ended',outcome:'failure'};
 const x={movementId:'m',civilizationId:'c',reviewRef:'r',authorityRef:'a',relocationRef:'l',reconstructionRef:'b'};
 const records=[e,e,{...e,warId:'2'},{...e,warId:'3',status:'ceasefire'},{...e,warId:'4',civilizationId:'other'}];
 const notYet=m.evaluateLiberationAuthorityReview({...x,records});
 assert.equal(notYet.eligible,false);assert.equal(notYet.referral,null);
 const ready=m.evaluateLiberationAuthorityReview({...x,records:[...records,{...e,warId:'5'}]});
 assert.equal(ready.eligible,true);assert.deepEqual(ready.failures,['1','2','5']);
 assert.equal(ready.referral.automaticTransfer,false);assert.equal(ready.automaticTransfer,false);
 assert.equal(ready.committed,false);assert.deepEqual(ready.effects,[]);
 assert.throws(()=>m.evaluateLiberationAuthorityReview({...x,reviewRef:null,records:[...records,{...e,warId:'5'}]}));
});
