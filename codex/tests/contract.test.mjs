import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateConditions,describeStochasticLaw} from '../src/contract.mjs';
test('mandatory condition blocks even high hazard',()=>{assert.deepEqual(describeStochasticLaw({conditions:[{id:'claim',met:false}],hazardPerYear:100,effects:['proposal']}),{eligible:false,unmet:['claim'],hazard:0,hazardUnit:'year^-1',effects:[]})});
test('eligible rate preserved without probability calculation',()=>{const effects=['proposal'];const r=describeStochasticLaw({conditions:[{id:'claim',met:true}],hazardPerYear:.2,effects});assert.equal(r.hazard,.2);assert.notEqual(r.effects,effects)});
test('unknown or duplicate conditions rejected',()=>{for(const c of [[],[{id:'a'}],[{id:'a',met:true},{id:'a',met:false}]])assert.throws(()=>evaluateConditions(c),TypeError)});
