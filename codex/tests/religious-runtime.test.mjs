import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeReligiousTransitions} from '../../controller/prototype-religious-transitions.mjs';
import {applyAnnualSocialProfiles} from '../../controller/annual-social.mjs';
const world=()=>({year:2,seed:42,tiles:[{id:'t',regionId:'r',legalOwnerId:null,effectiveControllerId:null}],entities:{religions:[{id:'faith',originTileId:'t',formedYear:1,doctrine:Array(12).fill(50),status:'active'}],institutions:[],populationGroups:[{id:'g',tileId:'t',population:100}]},annualChronicle:[]});
const conditions=[{id:'explicit',met:true}];
const common={conditions,hazardPerYear:1000,religionId:'faith',organizationId:'church',coefficientRef:'c'};
const organization={tileId:'t',kind:'organization',input:{...common,communityRef:'c',financeRef:'f',values:[.5,1,1,1],exponents:[1,1,1,1]}};
const reform={tileId:'t',kind:'reform',input:{...common,reformAssessmentRef:'r',values:Array(5).fill(.5),weights:[1,0,0,0,0],proposedDoctrine:Array(12).fill(60)}};
const schism={tileId:'t',kind:'schism',input:{...common,parentReligionId:'faith',candidateReligionId:'branch',reformAssessmentRef:'r',baseHazardPerYear:2000,sensitivity:1,pressure:.5,acceptance:.2,trust:.2,threshold:.1,separationCost:.1,schismConditionsMet:true,proposedDoctrine:Array(12).fill(70)}};
test('annual closing state can form organization and preserve affiliation',()=>{
 const opening=world(),closing=structuredClone(opening);
 applyAnnualSocialProfiles(opening,closing,[],{enabled:true,peaceVerified:true,currencyEligible:false,religiousTransitions:[organization]});
 assert.equal(closing.entities.institutions[0].religionId,'faith');
 assert.equal(closing.annualChronicle[0].assessmentLawId,'WL-SM-09-RELIGIOUS-ORGANIZATION');
 assert.deepEqual(closing.entities.populationGroups,opening.entities.populationGroups);assert.deepEqual(opening.entities.institutions,[]);
 closing.year++;
 applyPrototypeReligiousTransitions(closing,[reform]);
 assert.equal(closing.entities.religions[0].doctrine[0],60);assert.equal(closing.annualChronicle[1].priorDoctrine[0],50);
 closing.year++;
 applyPrototypeReligiousTransitions(closing,[schism]);
 assert.equal(closing.entities.religions[1].parentReligionId,'faith');assert.equal(closing.entities.religions[0].doctrine[0],60);
 assert.deepEqual(closing.entities.populationGroups,opening.entities.populationGroups);
});
test('missing organization, blocked conditions and duplicate proposals cannot create entities',()=>{
 const w=world();
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[reform]),/existing religious organization/);
 applyPrototypeReligiousTransitions(w,[{...organization,input:{...organization.input,conditions:[{id:'explicit',met:false}]}}]);
 assert.equal(w.entities.institutions.length,0);
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[organization,organization]),/duplicate/);
 assert.equal(w.entities.institutions.length,0);
});

test('ended institutions cannot authorize a reform or schism',()=>{
 const w=world();applyPrototypeReligiousTransitions(w,[organization]);w.year++;w.entities.institutions[0].status='ended';
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[reform]),/existing religious organization/);
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[schism]),/existing religious organization/);
 assert.equal(w.entities.religions.length,1);assert.equal(w.entities.religions[0].doctrine[0],50);
});
