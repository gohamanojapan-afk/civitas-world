import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/frontier-society.mjs';
test('primary population conserved',()=>{const x={population:100,groups:[{id:'neutral',population:40},{id:'autonomy',population:60}]};assert.equal(m.assessPrimarySupport(x).secondarySympathyMayOverlap,true);assert.throws(()=>m.assessPrimarySupport({...x,population:99}))});
test('local currency possible',()=>assert.equal(m.proposeFrontierCurrency({actorId:'a',kind:'local-currency',accepted:true}).effects.length,1));
test('nonstate trade',()=>assert.equal(m.proposeFrontierExchange({from:'a',to:'b',kind:'trade',accepted:true}).effects.length,1));
test('legitimacy evaluation',()=>assert.equal(m.assessGovernanceLegitimacy({actorId:'a',sustainedServices:true,sustainedEconomy:true}).effects.length,1));
test('diversity does not force conflict',()=>assert.equal(m.assessCoexistence({multipleAuthorities:true,ethnicDiversity:true,religiousDiversity:true}).automaticConflict,false));
test('nonstate alliance',()=>assert.equal(m.proposeNonstateDiplomacy({from:'a',to:'b',kind:'alliance',accepted:true}).effects.length,1));
test('dependence not obedience',()=>{assert.equal(m.assessSupportDependence({external:9,total:10}).dependence,.9);assert.equal(m.assessSupportDependence({external:0,total:0}).dependence,null);assert.throws(()=>m.assessSupportDependence({external:11,total:10}))});
