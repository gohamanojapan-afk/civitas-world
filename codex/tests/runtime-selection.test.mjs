import test from 'node:test';import assert from 'node:assert/strict';
import {selectRuntimeProposal} from '../src/contract.mjs';
import {evaluateStateReligion} from '../src/state-religion.mjs';
import {evaluatePartyFormation,evaluateRevolution} from '../src/political.mjs';
import {competingHazardProbabilities} from '../../engine/src/models/sm01.mjs';
const conditions=[{id:'community',met:true}];
const religion=evaluateStateReligion('RELIGION-BIRTH',{conditions,factors:{spiritualDemand:1,socialExperience:1,knowledge:1,faithExchange:1,leadership:1},hazardPerYear:.2});
const party=evaluatePartyFormation({conditions,factors:{commonIdeas:1,potentialSupporters:10,leadership:1,organization:1,funding:1},hazardPerYear:.3});
const revolution=evaluateRevolution({conditions,factors:{populationSupport:.5,organization:1,effectivePower:1,governmentLegitimacy:1,reformPossibility:1,socialCrisis:1},hazardPerYear:.4});
const candidates=[{kind:'religion',law:religion,effect:'propose-religion-birth'},{kind:'party',law:party,effect:'propose-party-formation'},{kind:'revolution',law:revolution,effect:'propose-revolution'}];
test('runtime selection preserves historical draw ordering for existing laws',()=>{
 const p=competingHazardProbabilities([.2,.3,.4],1);
 for(let i=0;i<1000;i++){
  const uniform=i/1000;let draw=uniform,expected=null;
  for(let j=0;j<candidates.length;j++){if(draw>=p.events[j]){draw-=p.events[j];continue}expected=candidates[j];break}
  const r=selectRuntimeProposal({candidates,years:1,uniform});assert.deepEqual(r.selected,expected);assert.deepEqual(r.probabilities,p);
 }
});
test('invalid effects and duplicate routes cannot reach the controller',()=>{
 assert.throws(()=>selectRuntimeProposal({candidates:[{...candidates[0],effect:'propose-revolution'}],years:1,uniform:0}),/effect mismatch/);
 assert.throws(()=>selectRuntimeProposal({candidates:[candidates[0],candidates[0]],years:1,uniform:0}),/duplicate/);
 const blocked={...candidates[0],law:{...religion,eligible:false}};
 assert.equal(selectRuntimeProposal({candidates:[blocked],years:1,uniform:0}).selected,null);
});

test('state formation review shares the runtime selector and requires all prerequisites',()=>{
 const input={conditions,factors:{population:1,economy:1,administration:1,security:1,cohesion:1,legitimacy:1},required:{organization:true,residents:true,resources:true},route:'indigenous-unification',hazardPerYear:.2};
 const candidate=law=>({kind:'state-formation-review',law,effect:'propose-state-formation'});
 const law=evaluateStateReligion('STATE-FORMATION',input);
 const x={candidates:[candidate(law)],years:1,uniform:0};
 assert.equal(selectRuntimeProposal(x).selected.law.lawId,'WL-SM-07-STATE-FORMATION');
 assert.equal(selectRuntimeProposal({...x,uniform:.99}).selected,null);
 const denied=evaluateStateReligion('STATE-FORMATION',{...input,required:{...input.required,resources:false}});
 assert.equal(selectRuntimeProposal({...x,candidates:[candidate(denied)]}).selected,null);
});
