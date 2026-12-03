import test from 'node:test';
import assert from 'node:assert/strict';
import {socialLaws,evaluateSocialLaw} from '../src/social.mjs';
const fixture=id=>({factors:Object.fromEntries(socialLaws[id].factors.map(k=>[k,.4])),conditions:[{id:'fixture',met:true}],hazardPerYear:.2,parentIds:['a','b']});
for(const id of Object.keys(socialLaws))test(id+' pure proposal and eligibility',()=>{const x=fixture(id),before=JSON.stringify(x);assert.equal(evaluateSocialLaw(id,x).hazard,.2);assert.equal(JSON.stringify(x),before);x.conditions[0].met=false;assert.deepEqual(evaluateSocialLaw(id,x).effects,[])});
test('fusion and merger require distinct parents',()=>{for(const id of ['IDEA-FUSION','PARTY-MERGER']){const x=fixture(id);x.parentIds=['a'];assert.equal(evaluateSocialLaw(id,x).eligible,false);x.parentIds=['a','a'];assert.throws(()=>evaluateSocialLaw(id,x))}});
test('first idea does not require a predecessor or free speech',()=>{const x=fixture('IDEA-BIRTH');x.parentIds=[];x.factors.speechEnvironment=0;assert.equal(evaluateSocialLaw('IDEA-BIRTH',x).eligible,true)});
test('restoration does not prescribe absolute monarchy',()=>assert.deepEqual(evaluateSocialLaw('MONARCHY-RESTORATION',fixture('MONARCHY-RESTORATION')).effects,['propose-monarchy-restoration']));
