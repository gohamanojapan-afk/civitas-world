import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateLiberationLaw as evaluate} from '../src/liberation.mjs';
const war=(id,extra={})=>({id,movementId:'a',ended:true,kind:'war',outcome:'failure',...extra});
const input={originalCivilization:true,movementId:'a',militaryRecoveryPrimary:true,wars:[war('1'),war('2'),war('3')]};
test('threshold and effects',()=>{assert.equal(evaluate({...input,wars:input.wars.slice(0,2)}).eligible,false);assert.equal(evaluate(input).eligible,true);assert.equal(evaluate(input).effects.length,2);assert.equal(evaluate(input).hazard,null)});
test('scope and ended wars only',()=>{for(const extra of [{kind:'battle'},{ended:false},{movementId:'b'},{outcome:'success'}])assert.equal(evaluate({...input,wars:[war('1'),war('2'),war('3',extra)]}).eligible,false);assert.equal(evaluate({...input,originalCivilization:false}).eligible,false);assert.equal(evaluate({...input,militaryRecoveryPrimary:false}).eligible,false)});
test('no mutation and duplicate rejection',()=>{const before=JSON.stringify(input);evaluate(input);assert.equal(JSON.stringify(input),before);assert.throws(()=>evaluate({...input,wars:[war('1'),war('1')]}),TypeError)});
