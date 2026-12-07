import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/authority-dynamics-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('local autonomy responds to numerical drivers without automatic independence',()=>{
 const x={...b,stateId:'s',regionId:'r',coefficientRef:'c',administrativeAssessmentRef:'a',current:.5,local:1,central:0,reintegration:0,alpha:1,beta:1,years:1};
 const r=m.evaluateLocalAutonomy(x);assert.ok(r.proposedAutonomy>.5);assert.equal(r.automaticIndependence,false);
 assert.ok(m.evaluateLocalAutonomy({...x,central:1,reintegration:1}).proposedAutonomy<.5);
 assert.equal(m.evaluateLocalAutonomy({...x,conditions:[{id:'external',met:false}]}).proposedAutonomy,null);
});
test('recognition preserves independent authority layers',()=>{
 const x={...b,recognizerId:'a',authorityHolderId:'b',recognitionDecisionRef:'d',authorityAssessmentRef:'a',capacity:Array(6).fill(.5),recognition:Array(6).fill(1),influence:Array(6).fill(0),approved:true};
 const r=m.evaluateAuthorityRecognition(x);assert.equal(r.layers.influence[0],0);assert.equal(r.automaticPoliticalCompliance,false);
 assert.equal(m.evaluateAuthorityRecognition({...x,approved:false}).hazard,0);
});
test('authority may rise or fall without sovereignty change',()=>{
 const x={...b,authorityHolderId:'a',authorityTypeRef:'t',achievementRef:'h',lossAssessmentRef:'l',coefficientRef:'c',current:.5,achievement:1,loss:0,alpha:1,beta:1,years:1};
 assert.ok(m.evaluateAuthorityChange(x).proposedAuthority>.5);const r=m.evaluateAuthorityChange({...x,achievement:0,loss:1});assert.ok(r.proposedAuthority<.5);assert.equal(r.automaticSovereigntyChange,false);
});
test('later authority can exceed original influence without erasing lineage',()=>{
 const profile=v=>({capacity:Array(6).fill(v),recognition:Array(6).fill(v),influence:Array(6).fill(v)});
 const r=m.evaluateLaterAuthority({...b,originalAuthorityId:'o',laterAuthorityId:'n',authorityDomainRef:'d',assessmentRef:'a',original:profile(.2),later:profile(.8)});
 assert.deepEqual(r.exceedingInfluenceAxes,[0,1,2,3,4,5]);assert.equal(r.preserveOriginalLineage,true);assert.equal(r.automaticReplacement,false);
});
test('title dilution compares supplied factors without revoking title',()=>{
 const x={...b,titleId:'t',issuerId:'i',priorAssessmentRef:'p',currentAssessmentRef:'c',grantPolicyRef:'g',before:{issuer:1,recipient:1,trust:1,scarcity:1},after:{issuer:1,recipient:1,trust:.5,scarcity:.5}};
 const r=m.evaluateTitleDilution(x);assert.equal(r.before,1);assert.equal(r.after,.25);assert.equal(r.change,-.75);assert.equal(r.automaticTitleRevocation,false);
});
