import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/party-class-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('class movement preserves integer population across eleven classes',()=>{
 const x={...b,groupId:'g',populationLedgerRef:'l',institutionRef:'i',classIds:Array.from({length:11},(_,i)=>'c'+i),population:[10,...Array(10).fill(0)],matrix:Array.from({length:11},(_,i)=>Array.from({length:11},(_,j)=>i===0?(j===1?1:0):(i===j?1:0)))};
 const r=m.evaluateClassTransition(x);assert.equal(r.proposedPopulation[1],10);assert.equal(r.proposedPopulation.reduce((a,b)=>a+b,0),10);assert.equal(r.globalPopulationDelta,0);
});
test('party formation reuses existing law and capacity',()=>{
 const x={...b,candidatePartyId:'p',organizationRef:'o',coefficientRef:'c',values:[.5,1,1,1,1],exponents:[1,1,1,1,1],factors:{commonIdeas:1,potentialSupporters:1,leadership:1,organization:1,funding:1}};
 const r=m.assessPartyFormation(x);assert.equal(r.capacity,.5);assert.equal(r.lawId,'WL-SM08-PARTY-FORMATION');
});
test('party merger keeps parent factions and requires agreement',()=>{
 const x={...b,firstPartyId:'a',secondPartyId:'b',mergedPartyId:'c',lineageRef:'l',agreementRef:'g',scale:2,power:1,finance:1,conflict:1,identity:1,approved:true};
 const r=m.evaluatePartyMerger(x);assert.equal(r.utility,2);assert.equal(r.preserveParentFactions,true);assert.equal(m.evaluatePartyMerger({...x,approved:false}).hazard,0);
});
test('party split conserves faction members',()=>{
 const x={...b,parentPartyId:'p',lineageRef:'l',decisionRef:'d',total:10,factions:[{factionId:'a',members:4},{factionId:'b',members:6}],approved:true};
 assert.equal(m.evaluatePartySplit(x).factions[1].members,6);assert.throws(()=>m.evaluatePartySplit({...x,total:11}));
});
test('minority coalition is allowed without automatic government',()=>{
 const x={...b,legislatureId:'l',agreementRef:'g',decisionRef:'d',partyIds:['a','b','c'],seats:[30,20,50],members:[0],approved:true};
 const r=m.evaluateCoalition(x);assert.equal(r.majority,false);assert.equal(r.eligible,true);assert.equal(r.automaticGovernmentFormation,false);
 assert.equal(m.evaluateCoalition({...x,members:[0,2]}).majority,true);
});
