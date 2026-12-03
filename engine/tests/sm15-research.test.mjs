import {test} from 'node:test'
import assert from 'node:assert/strict'
import {disciplinaryKnowledge,researcherEmergenceRate,researcherAbilities,academicEnvironment,applicationReadiness,researcherMigration} from '../src/models/sm15.mjs'
test('knowledge independent and uncapped',()=>{let v=Array(16).fill(0);v[4]=10000;let a=disciplinaryKnowledge(v);assert.equal(a.medicine,10000);assert.equal(a.physics,0);assert.equal(Object.keys(a).length,16)})
test('researcher emergence factors',()=>{assert.equal(researcherEmergenceRate(.01,1000,.5,1,1),5);assert.equal(researcherEmergenceRate(.01,1000,0,1,1),0)})
test('six researcher abilities',()=>assert.deepEqual(researcherAbilities([1,0,1,0,1,0]),[1,0,1,0,1,0]))
test('eight independent environment dimensions',()=>assert.equal(academicEnvironment([1,0,1,0,1,0,1,0]).length,8))
test('application requires all prerequisites',()=>assert.equal(applicationReadiness([1,1,1,1,1,0]),0))
test('researcher migration conserves people',()=>{assert.deepEqual(researcherMigration(20,10,5),{origin:15,destination:15});assert.throws(()=>researcherMigration(20,10,21))})
