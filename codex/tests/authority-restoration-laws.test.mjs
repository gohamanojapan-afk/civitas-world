import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/authority-restoration-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('occupation does not extinguish civilization lineage or authority automatically',()=>{
 const r=m.evaluateCivilizationOccupation({...b,civilizationId:'c',cityId:'o',occupationRef:'a',lineageRef:'l',authorityInstitutionRef:'i',occupied:true});
 assert.equal(r.preserveLineage,true);assert.equal(r.automaticAuthorityExtinction,false);
});
test('relocation requires three distinct ended failures and approval',()=>{
 const x={...b,originCityId:'o',hostCityId:'h',institutionId:'i',hostDecisionRef:'d',resourceAssessmentRef:'s',movementId:'m',civilizationId:'c',reviewRef:'r',authorityRef:'a',relocationRef:'rel',reconstructionRef:'rec',approved:true};
 const failure=warId=>({warId,movementId:'m',civilizationId:'c',status:'ended',outcome:'failure'});
 assert.equal(m.evaluateAuthorityRelocation({...x,records:[failure('1'),failure('1'),failure('2')]}).hazard,0);
 const records=['1','2','3'].map(failure);
 assert.equal(m.evaluateAuthorityRelocation({...x,records}).eligible,true);
 assert.equal(m.evaluateAuthorityRelocation({...x,records,approved:false}).hazard,0);
});
test('rival authority recognition stays domain specific',()=>{
 const r=m.evaluateRivalAuthority({...b,originalInstitutionId:'o',relocatedInstitutionId:'r',recognitionAssessmentRef:'a',originalRecognition:[1,0,0,0,0,0],relocatedRecognition:[0,1,0,0,0,0]});
 assert.deepEqual(r.recognition.slice(0,2),[{old:1,exile:0},{old:0,exile:1}]);assert.equal(r.automaticExclusiveSuccessor,false);
});
test('reconciliation preserves both histories',()=>{
 const x={...b,originalInstitutionId:'o',relocatedInstitutionId:'r',agreementRef:'a',decisionRef:'d',route:'role-sharing',approved:true};
 assert.equal(m.evaluateAuthorityReconciliation(x).preserveBothHistories,true);assert.equal(m.evaluateAuthorityReconciliation({...x,approved:false}).hazard,0);
});
test('restoration score does not automatically restore old regime',()=>{
 const x={...b,dynastyId:'d',stateId:'s',legitimacyRef:'l',institutionRef:'i',decisionRef:'a',coefficientRef:'c',values:Array(6).fill(.5),weights:[1,0,0,0,0,0],approved:true};
 const r=m.evaluateDynastyRestoration(x);assert.equal(r.score,.5);assert.equal(r.automaticOldRegimeRestoration,false);assert.equal(m.evaluateDynastyRestoration({...x,approved:false}).hazard,0);
});

test('reconstruction uses authority dynamics without sovereign transfer',()=>{
 const x={...b,institutionId:'i',cityId:'c',authorityTypeRef:'t',resourceAssessmentRef:'r',achievementRef:'a',coefficientRef:'k',current:.5,achievement:1,loss:0,alpha:1,beta:1,years:1};
 const r=m.evaluateAuthorityReconstruction(x);assert.ok(r.proposedAuthority>.5);assert.equal(r.automaticSovereigntyChange,false);assert.equal(r.preserveOriginalLineage,true);
 assert.equal(m.evaluateAuthorityReconstruction({...x,conditions:[{id:'external',met:false}]}).proposedAuthority,null);
});
test('return permits peaceful route without exclusive recognition',()=>{
 const x={...b,institutionId:'i',currentCityId:'a',originalCityId:'b',agreementRef:'g',resourceAssessmentRef:'r',decisionRef:'d',route:'peaceful',returnConditionsMet:true,approved:true};
 const r=m.evaluateAuthorityReturn(x);assert.equal(r.automaticExclusiveRecognition,false);assert.equal(r.preserveBothHistories,true);
 assert.equal(m.evaluateAuthorityReturn({...x,route:'post-liberation'}).eligible,true);
 assert.equal(m.evaluateAuthorityReturn({...x,approved:false}).hazard,0);
 assert.throws(()=>m.evaluateAuthorityReturn({...x,originalCityId:'a'}));
});

import {applyPrototypeAuthorityDecisions} from '../../controller/prototype-civilization-history.mjs'
test('approved authority relocation and return change seat without transferring sovereignty',()=>{
 const profile={government:{institutionTrust:.8},foodDisrupted:false}
 const w={year:4,tiles:[{id:'o',regionId:'r1',legalOwnerId:'n',effectiveControllerId:'n',annualSocial:profile},{id:'h',regionId:'r2',legalOwnerId:'host',effectiveControllerId:'host',annualSocial:profile}],entities:{civilizations:[{id:'c',originalCityId:'origin',authorityId:'a'}],authorities:[{id:'a',seatSettlementId:'origin'}],settlements:[{id:'origin',tileId:'o',population:10},{id:'hostcity',tileId:'h',population:10}],nations:[{id:'n',status:'active',originalCivilizationId:'c'},{id:'host',status:'active'}],wars:['1','2','3'].map(id=>({id,status:'ended',parties:['n','host']})),liberationRecords:['1','2','3'].map(warId=>({warId,civilizationId:'c',movementId:'m',status:'ended',outcome:'failure'}))},annualChronicle:[]}
 const req={id:'decision',kind:'relocate',civilizationId:'c',targetSettlementId:'hostcity',movementId:'m',approved:true,hostApproved:true}
 const insufficient=structuredClone(w);insufficient.entities.liberationRecords.pop();assert.throws(()=>applyPrototypeAuthorityDecisions(insufficient,[req]),/not eligible/)
 assert.throws(()=>applyPrototypeAuthorityDecisions(w,[{...req,hostApproved:false}]),/conditions/)
 const original=structuredClone(w.entities.civilizations)
 applyPrototypeAuthorityDecisions(w,[req]);assert.equal(w.entities.authorities[0].seatSettlementId,'hostcity');assert.deepEqual(w.entities.civilizations,original);assert.equal(w.tiles[0].legalOwnerId,'n')
 w.year++;applyPrototypeAuthorityDecisions(w,[{...req,id:'return',kind:'return',targetSettlementId:'origin'}]);assert.equal(w.entities.authorities[0].seatSettlementId,'origin');assert.equal(w.entities.authorities[0].seatHistory.length,2);assert.equal(w.annualChronicle.at(-1).automaticSovereigntyChange,false)
})

import {planPrototypeAuthorityDecisions} from '../../controller/prototype-civilization-history.mjs'
test('autonomous authority decisions require actual failed liberation history and viable own-state host',()=>{
 const profile={government:{institutionTrust:1},foodDisrupted:false}
 const w={year:4,seed:42,prototypeCivilizationHistory:true,tiles:[{id:'o',regionId:'r1',legalOwnerId:'n',effectiveControllerId:'enemy',annualSocial:profile},{id:'h',regionId:'r2',legalOwnerId:'n',effectiveControllerId:'n',annualSocial:profile}],entities:{civilizations:[{id:'c',originalCityId:'origin',authorityId:'a'}],authorities:[{id:'a',seatSettlementId:'origin'}],settlements:[{id:'origin',tileId:'o',population:10},{id:'hostcity',tileId:'h',population:10}],nations:[{id:'n',status:'active',originalCivilizationId:'c'},{id:'enemy',status:'active'}],wars:['1','2','3'].map(id=>({id,status:'ended',parties:['n','enemy']})),liberationRecords:[]},annualChronicle:[]}
 for(let y=4;y<30;y++){w.year=y;assert.deepEqual(planPrototypeAuthorityDecisions(w),[])}
 w.entities.liberationRecords=['1','2','3'].map(warId=>({warId,civilizationId:'c',movementId:'m',status:'ended',outcome:'failure'}))
 let p=[]
 for(let y=30;y<1000&&!p.length;y++){w.year=y;p=planPrototypeAuthorityDecisions(w)}
 assert.equal(p[0].kind,'relocate');assert.equal(p[0].targetSettlementId,'hostcity');applyPrototypeAuthorityDecisions(w,p)
 assert.equal(w.entities.authorities[0].seatSettlementId,'hostcity')
 w.tiles[0].effectiveControllerId='n';p=[]
 for(let y=w.year+1;y<2000&&!p.length;y++){w.year=y;p=planPrototypeAuthorityDecisions(w)}
 assert.equal(p[0].kind,'return');applyPrototypeAuthorityDecisions(w,p)
 assert.equal(w.entities.authorities[0].seatSettlementId,'origin')
 assert.equal(w.entities.authorities[0].seatHistory.length,2);assert.equal(w.tiles[0].legalOwnerId,'n')
})
