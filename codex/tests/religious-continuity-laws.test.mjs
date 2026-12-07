import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/religious-continuity-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('pilgrimage demand is constrained by actual access capacity',()=>{
 const x={...b,siteId:'s',religionId:'r',ownershipRef:'o',controlRef:'c',managementRef:'m',accessPolicyRef:'a',coefficientRef:'k',population:100,participation:1,cost:0,beta:1,attraction:1,access:1,transport:80,lodging:50,funding:40,entry:10};
 const r=m.evaluateSacredSiteAccess(x);assert.equal(r.demand,100);assert.equal(r.feasible,10);assert.equal(r.automaticOwnershipChange,false);
 assert.equal(m.evaluateSacredSiteAccess({...x,access:0}).feasible,0);
});
test('site management does not imply sovereignty transfer',()=>{
 const x={...b,siteId:'s',managementAgreementRef:'a',ownershipRef:'o',controlRef:'c',accessRightsRef:'r',mode:'joint-management',approved:true};
 assert.equal(m.evaluateSacredSiteManagement(x).automaticSovereigntyTransfer,false);assert.equal(m.evaluateSacredSiteManagement({...x,approved:false}).hazard,0);
});
test('religion decline dimensions independent; permanent ID retained',()=>{
 const x={...b,religionId:'r',scriptureRef:'s',memoryRef:'m',traditionRef:'t',coefficientRef:'c',survivalAxes:Array(5).fill(.5),weights:[1,0,0,0,0],followers:10,activeOrganizations:0,before:[1,.5,.5,.5],after:[.5,.8,.5,.3]};
 const r=m.evaluateReligionContinuity(x);assert.deepEqual(r.decliningAxes,[0,3]);assert.equal(r.status,'dormant-organization');assert.equal(r.preserveReligionId,true);assert.equal(r.survival,.5);
 assert.equal(m.evaluateReligionContinuity({...x,followers:0}).status,'community-absent');
});
test('revival preserves old ID while reformation uses new identity',()=>{
 const x={...b,historicalReligionId:'r',candidateReligionId:'r',scriptureRef:'s',diasporaRef:'d',socialDemandRef:'a',coefficientRef:'c',mode:'revival',values:Array(6).fill(.5),weights:[1,0,0,0,0,0],approved:true};
 assert.equal(m.evaluateReligionRevival(x).capacity,.5);assert.equal(m.evaluateReligionRevival({...x,mode:'new-formation',candidateReligionId:'n'}).automaticConversion,false);
 assert.throws(()=>m.evaluateReligionRevival({...x,mode:'new-formation'}));assert.equal(m.evaluateReligionRevival({...x,approved:false}).hazard,0);
});

test('religious diplomacy reuses existing cooperation and rivalry laws',()=>{
 const x={...b,religiousAffinityRef:'a',religiousAuthorityRef:'r',historicalMemoryRef:'m',relationshipRef:'r1',affinityAssessmentRef:'a1',commonInterestRef:'i',legitimacyAssessmentRef:'l',competitionAssessmentRef:'c'};
 assert.equal(m.evaluateReligiousDiplomacy({...x,mode:'cooperation'}).lawId,'WL-SM-12-CROSS-IDEOLOGY-COOPERATION');
 assert.equal(m.evaluateReligiousDiplomacy({...x,mode:'competition'}).lawId,'WL-SM-12-LEGITIMACY-COMPETITION');
});
test('exile excludes immovable resources',()=>{
 const x={...b,organizationId:'o',religionId:'r',originId:'a',destinationId:'b',ledgerRef:'l',decisionRef:'d',approved:true,resources:[{resourceId:'s',kind:'scripture',stock:10,retention:.5,movable:true},{resourceId:'h',kind:'holy-site',stock:1,retention:1,movable:false}]};
 const r=m.evaluateReligiousExile(x);assert.deepEqual(r.resources.map(a=>a.retained),[5,0]);assert.equal(r.preserveReligionId,true);
 assert.throws(()=>m.evaluateReligiousExile({...x,resources:[{...x.resources[1],movable:true}]}));
});
test('civilization revival preserves lineage without automatic state creation',()=>{
 const x={...b,civilizationId:'c',organizationRef:'o',sacredSiteRef:'s',knowledgeRef:'k',lineageRef:'l',values:Array(6).fill(.5),weights:[1,0,0,0,0,0],revivalConditionsMet:true};
 const r=m.evaluateReligiousCivilizationRevival(x);assert.equal(r.capacity,.5);assert.equal(r.automaticStateFormation,false);assert.equal(r.preserveLineage,true);
 assert.equal(m.evaluateReligiousCivilizationRevival({...x,revivalConditionsMet:false}).hazard,0);
});
