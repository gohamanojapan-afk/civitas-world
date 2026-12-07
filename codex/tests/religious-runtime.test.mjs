import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeReligiousTransitions,planPrototypeReligiousTransitions} from '../../controller/prototype-religious-transitions.mjs';
import {applyAnnualSocialProfiles,createAnnualSocialProfile} from '../../controller/annual-social.mjs';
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

test('normal major-events annual path generates organization, reform and schism autonomously',()=>{
 const w=world();w.tiles[0].annualSocial={...createAnnualSocialProfile(),faith:1,authority:1,social:Array(6).fill(1),prosperity:.2};
 w.entities.institutions.push({id:'community:t',kind:'prototype-community',tileId:'t'});
 w.entities.populationGroups[0].religiousAffiliations=[{religionId:'faith',population:100}];
 const original=structuredClone(w.entities.populationGroups);
 assert.deepEqual(planPrototypeReligiousTransitions(w),planPrototypeReligiousTransitions(structuredClone(w)));
 const kinds=new Set();
 let state=w;
 for(let year=2;year<5000;year++){
  const closing=structuredClone(state);closing.year=year;
  applyAnnualSocialProfiles(state,closing,[],{enabled:true,peaceVerified:true,currencyEligible:false,majorEvents:true});
  state=closing;
  for(const e of state.annualChronicle)kinds.add(e.kind);
  if(['religious-organization','religious-reform','religious-schism'].every(k=>kinds.has(k)))break;
 }
 for(const k of ['religious-organization','religious-reform','religious-schism'])assert.ok(kinds.has(k),k);
 assert.equal(state.entities.populationGroups[0].population,original[0].population);
 assert.equal(state.entities.populationGroups[0].religiousAffiliations.reduce((s,r)=>s+r.population,0),original[0].population);
 assert.ok(state.entities.religions.some(r=>r.parentReligionId));
 assert.ok(state.entities.religions.some(r=>r.id==='faith'));
 assert.ok(state.annualChronicle.filter(e=>e.kind==='religious-reform').every(e=>e.priorDoctrine.filter((v,i)=>v!==e.newDoctrine[i]).length===1));
});
test('autonomous planning needs a prior religion, populated community, and respects explicit override',()=>{
 const w=world();w.tiles[0].annualSocial=createAnnualSocialProfile();
 assert.deepEqual(planPrototypeReligiousTransitions(w),[]);
 w.entities.institutions.push({id:'community:t',kind:'prototype-community',tileId:'t'});
 w.entities.populationGroups[0].religiousAffiliations=[{religionId:'faith',population:100}];
 assert.equal(planPrototypeReligiousTransitions(w).length,1);
 w.entities.religions[0].formedYear=w.year;assert.deepEqual(planPrototypeReligiousTransitions(w),[]);
 w.entities.religions[0].formedYear=1;w.entities.populationGroups[0].population=0;w.entities.populationGroups[0].religiousAffiliations=[];assert.deepEqual(planPrototypeReligiousTransitions(w),[]);
 const closing=structuredClone(w);applyAnnualSocialProfiles(w,closing,[],{enabled:true,peaceVerified:true,currencyEligible:false,majorEvents:true,religiousTransitions:[]});
 assert.deepEqual(closing.annualChronicle,[]);
});

import {validatePrototypePoliticalState} from '../../controller/prototype-effects.mjs';
test('persisted religious references and doctrine are validated on restart',()=>{
 const w=world();applyPrototypeReligiousTransitions(w,[organization]);w.year++;applyPrototypeReligiousTransitions(w,[schism]);
 const saved=JSON.parse(JSON.stringify(w));validatePrototypePoliticalState(saved);
 const broken=structuredClone(saved);broken.entities.religions[1].parentReligionId='missing';assert.throws(()=>validatePrototypePoliticalState(broken),/lineage/);
 const badOrg=structuredClone(saved);badOrg.entities.institutions[0].religionId='missing';assert.throws(()=>validatePrototypePoliticalState(badOrg),/organization/);
 const badDoctrine=structuredClone(saved);badDoctrine.entities.religions[0].doctrine[0]=101;assert.throws(()=>validatePrototypePoliticalState(badDoctrine));
});

test('diaspora can establish local institutions without relocating the parent faith',()=>{
 const w=world();w.tiles.push({id:'u',regionId:'s',annualSocial:createAnnualSocialProfile()});
 w.entities.populationGroups.push({id:'g2',tileId:'u',population:100,religiousAffiliations:[{religionId:'faith',population:100}]});
 w.entities.institutions.push({id:'community:u',kind:'prototype-community',tileId:'u'});
 const planned=planPrototypeReligiousTransitions(w).find(p=>p.tileId==='u');
 assert.ok(planned);assert.equal(planned.kind,'organization');
 const abroad={...planned,input:{...planned.input,hazardPerYear:1000}};
 applyPrototypeReligiousTransitions(w,[organization,abroad]);
 assert.equal(w.entities.institutions.filter(i=>i.kind==='religious-organization').length,2);
 assert.equal(w.entities.religions[0].originTileId,'t');
 assert.equal(w.entities.religions.length,1);
 assert.equal(new Set(w.annualChronicle.map(e=>e.eventId)).size,2);
 w.year++;assert.equal(planPrototypeReligiousTransitions(w).some(p=>p.tileId==='u'),false);
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[{...abroad,kind:'reform',input:{...reform.input,organizationId:abroad.input.organizationId}}]),/local religious community/);
 validatePrototypePoliticalState(w);
});
test('diaspora institutions require actual local believers',()=>{
 const w=world();w.tiles.push({id:'u',regionId:'s'});
 w.entities.institutions.push({id:'community:u',kind:'prototype-community',tileId:'u'});
 assert.throws(()=>applyPrototypeReligiousTransitions(w,[{...organization,tileId:'u'}]),/local religious community/);
});
