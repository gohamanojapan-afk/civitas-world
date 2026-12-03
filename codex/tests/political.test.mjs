import test from 'node:test';
import assert from 'node:assert/strict';
import {politicalLaws,evaluateRevolution,evaluatePartyFormation} from '../src/political.mjs';
const input=def=>({factors:Object.fromEntries(def.factors.map(k=>[k,.4])),conditions:[{id:'fixture',met:true}],hazardPerYear:.2});
test('revolution does not impose two-thirds threshold',()=>{const x=input(politicalLaws.revolution);assert.equal(evaluateRevolution(x).hazard,.2);x.factors.populationSupport=.9;x.conditions[0].met=false;assert.equal(evaluateRevolution(x).hazard,0)});
test('revolution proposes rather than choosing regime or civil war',()=>{const r=evaluateRevolution(input(politicalLaws.revolution));assert.deepEqual(r.effects,['propose-revolution']);assert.equal(r.competition,'political-transition')});
test('party formation has no fixed count limit',()=>{const x=input(politicalLaws.party);x.partyCount=100000;assert.equal(evaluatePartyFormation(x).eligible,true);assert.equal(politicalLaws.party.fixedCountLimit,null)});
test('missing model factors fail closed',()=>{const x=input(politicalLaws.party);delete x.factors.funding;assert.throws(()=>evaluatePartyFormation(x),TypeError)});
