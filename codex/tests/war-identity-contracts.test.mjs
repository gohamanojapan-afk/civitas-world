import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-identity-contracts.mjs';
test('overlapping classifications',()=>{assert.equal(m.warKinds.length,14);assert.equal(m.describeWarIdentity({warId:'w',participants:['a','b'],kinds:['religious','succession']}).kinds.length,2)});
test('ceasefire not termination',()=>assert.equal(m.describeWarLegalStatus({warId:'w',declared:true,deFacto:false,civilWar:false,ceasefire:true,peace:false,unresolved:true}).automaticTermination,false));
test('crisis not automatic war',()=>assert.equal(m.describeWarDecision({crisisRef:'c',negotiationRef:'n',decisionRef:'d',calculationRef:'x'}).automaticWar,false));
test('institution survives',()=>assert.equal(m.describeMilitaryInstitution({organizationId:'o',kind:'regional',affiliationRef:'a',commandRef:'c',fundingRef:'f'}).automaticDissolution,false));
test('loyalties separate',()=>assert.equal(m.describeInstitutionalLoyalty({organizationId:'o',state:'s',government:null,dynasty:'d',person:null,religion:null,ideology:null,community:null,assessmentRef:'a'}).refs.dynasty,'d'));
test('no fixed sequence',()=>assert.equal(m.describeInstitutionalDevelopment({organizationId:'o',before:'a',after:'b',institutionRef:'i',calculationRef:'c'}).fixedSequence,false));
test('experience can decline',()=>assert.equal(m.describeExperienceContinuity({organizationId:'o',before:5,after:2,calculationRef:'c'}).after,2));
