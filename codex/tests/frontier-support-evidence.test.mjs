import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/frontier-support-evidence.mjs';
test('support evidence elapsed time',()=>{const x={actorId:'a',regionId:'r',factors:{economy:1,security:1,services:1,legitimacy:1,affinity:1,rights:1,memory:1},before:.2,after:.3,years:1,calculationRef:'c'};assert.equal(m.describeSupportFormation(x).computed,false);assert.throws(()=>m.describeSupportFormation({...x,years:0}))});
test('compliance is not support',()=>assert.equal(m.describePoliticalCompliance({actorId:'a',groupId:'g',voluntarySupport:0,coercedCompliance:1}).automaticLegitimacy,false));
test('legal and effective rights distinct',()=>assert.equal(m.describeResidentRights({regionId:'r',groupId:'g',legalRightsRef:'l',effectiveRightsRef:'e',assessmentRef:'a'}).effectiveRightsRef,'e'));
test('legitimacy may overlap',()=>assert.equal(m.describeCompetingLegitimacy({regionId:'r',actors:[{actorId:'a',legitimacy:1},{actorId:'b',legitimacy:1}]}).actors.length,2));
test('support not posted',()=>assert.equal(m.describeForeignSupport({sponsorId:'s',recipientId:'r',sponsorKind:'diaspora',resourceRef:'x',ledgerRef:'l'}).committed,false));
test('dependence and autonomy independent',()=>assert.equal(m.describePoliticalAutonomy({actorId:'a',externalDependence:1,politicalAutonomy:1,assessmentRef:'e'}).politicalAutonomy,1));
test('exile connection not integration',()=>assert.equal(m.describeExileConnection({actorId:'a',exileId:'b',kind:'dynasty',relationshipRef:'r'}).automaticIntegration,false));

test('exile sponsor accepted',()=>assert.equal(m.describeForeignSupport({sponsorId:'s',recipientId:'r',sponsorKind:'exile',resourceRef:'x',ledgerRef:'l'}).sponsorKind,'exile'));
