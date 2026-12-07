import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/ideology-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('birth uses ME hazard and does not create party',()=>{
 const x={...b,candidateIdeologyId:'i',thinkerRef:'t',knowledgeRef:'k',socialAssessmentRef:'s',coefficientRef:'c',base:.2,K:1,C:1,G:0,E:0,D:0,alpha:1,beta:1,a:1,b:1,c:1};
 assert.equal(m.evaluateIdeologyBirth(x).hazard,.2);assert.equal(m.evaluateIdeologyBirth({...x,K:0}).hazard,0);assert.equal(m.evaluateIdeologyBirth(x).automaticPartyFormation,false);
});
test('fusion preserves parent IDs and weighted doctrine',()=>{
 const x={...b,candidateIdeologyId:'c',lineageRef:'l',challengeRef:'g',coefficientRef:'k',mode:'fusion',parentIds:['a','b'],parents:[Array(12).fill(0),Array(12).fill(100)],weights:[.5,.5],challenge:Array(12).fill(0),eta:0,innovation:Array(12).fill(0)};
 const r=m.evaluateIdeologyDerivation(x);assert.equal(r.profile[0],50);assert.equal(r.preserveParentHistory,true);assert.throws(()=>m.evaluateIdeologyDerivation({...x,parentIds:['a','a']}));
});
test('support changes preserve normalized shares',()=>{
 const x={...b,groupId:'g',populationRef:'p',coefficientRef:'c',ideologyIds:['a','b'],current:[.5,.5],utilities:[1,0],temperature:1,rate:1,years:1};
 const r=m.evaluateIdeologySupport(x);assert.ok(r.proposedShares[0]>.5);assert.ok(Math.abs(r.proposedShares.reduce((a,b)=>a+b,0)-1)<1e-12);assert.equal(m.evaluateIdeologySupport({...x,conditions:[{id:'external',met:false}]}).proposedShares,null);
});
test('underground support is redistribution not loss',()=>{
 const x={...b,groupId:'g',ideologyId:'i',assessmentRef:'a',publicCount:80,hiddenCount:20,toHidden:15,toPublic:5};
 assert.deepEqual(m.evaluateHiddenIdeology(x).proposedCounts,{publicCount:70,hiddenCount:30});assert.equal(m.evaluateHiddenIdeology(x).totalSupportDelta,0);assert.throws(()=>m.evaluateHiddenIdeology({...x,toHidden:81}));
});
test('dormancy and revival retain history',()=>{
 const x={...b,ideologyId:'i',organizationRef:'o',archiveRef:'a',assessmentRef:'r',supporters:0,activeOrganizations:0};
 for(const mode of ['dormancy','revival','decline','international-spread'])assert.equal(m.evaluateIdeologyContinuity({...x,mode}).preserveIdeologyId,true);
});
