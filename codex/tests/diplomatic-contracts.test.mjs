import test from 'node:test';import assert from 'node:assert/strict';import * as d from '../src/diplomatic-contracts.mjs';
const axes={favor:-35,ideology:0,religion:0,strategicInterest:0,grievance:85,gratitude:0,trust:25,threat:80,commonThreat:0,culture:0,economicDependence:75,authorityDependence:60};
test('direction and independent axes',()=>{assert.equal(d.assessDirectionalRelation({from:'a',to:'b',axes}).axes.economicDependence,75);assert.throws(()=>d.assessDirectionalRelation({from:'a',to:'b',axes:{...axes,trust:-1}}))});
test('incapacity distinct from intention',()=>{const x={treatyId:'t',willing:true,capable:false,performed:false};assert.equal(d.assessTreatyPerformance(x).classification,'incapacity');assert.equal(d.assessTreatyPerformance({...x,willing:false}).classification,'intentional-nonperformance')});
test('individual succession decision',()=>assert.equal(d.proposeTreatySuccession({treatyId:'t',outcome:'renegotiate',accepted:true}).effects.length,1));
test('conflicting obligations',()=>assert.equal(d.assessTreatyConflict({incompatiblePairs:[['a','b']]}).effects.length,1));
test('sanctions affect three groups',()=>assert.equal(d.proposeEconomicSanction({sender:'a',target:'b',kind:'tariff',accepted:true}).effects.length,3));
test('adaptation routes',()=>assert.equal(d.assessSanctionAdaptation({routes:['alternative-imports','innovation']}).effects.length,1));
test('crisis can regress or stall; war referred',()=>{assert.equal(d.proposeCrisisStage({from:'military-tension',to:'protest',accepted:true}).effects.length,1);assert.equal(d.proposeCrisisStage({from:'protest',to:'protest',accepted:true}).effects.length,0);assert.deepEqual(d.proposeCrisisStage({from:'concern',to:'war-referral',accepted:true}).effects,['refer-to-SM13'])});
