import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/culture-recovery.mjs';
test('trade refers finance without title transfer',()=>{const r=m.describeHeritageTransfer({heritageId:'h',from:'a',to:'b',kind:'trade',marketPrice:10,evidenceId:'e'});assert.equal(r.financialReferral,'SM-06');assert.equal(r.automaticLegalTitleChange,false)});
test('destruction retains history',()=>assert.equal(m.describeCultureLoss({cultureId:'c',kind:'war',evidenceId:'e',affectedStock:10}).deleteHistory,false));
test('dormant records remain',()=>assert.deepEqual(m.describeCultureCarrier({cultureId:'c',carrierId:'a',kind:'archive',practitioners:0,recordIds:['r','r']}).recordIds,['r']));
test('rediscovery does not force renaissance',()=>assert.equal(m.describeRediscovery({cultureId:'c',sourceId:'s',actorId:'a',kind:'translation'}).automaticRevival,false));
