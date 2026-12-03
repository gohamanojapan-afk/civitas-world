import {test} from 'node:test'
import assert from 'node:assert/strict'
import {AUTOMATIC_SECULARIZATION,religiousAuthority,religionSurvival,religiousPolicyProfile,pilgrimageDemand,feasiblePilgrimage,faithStrengthAfter} from '../src/models/sm09.mjs'
test('no automatic secularization',()=>{assert.equal(AUTOMATIC_SECULARIZATION,0);assert.equal(faithStrengthAfter(.7,.7,8,10000),.7)})
test('authority independent of population',()=>assert.equal(religiousAuthority(Array(8).fill(.5),Array(8).fill(.125)),.5))
test('religion survives through memory',()=>assert.equal(religionSurvival([0,0,0,1,0],[0,0,0,1,0]),1))
test('legal and effective policy independent',()=>assert.deepEqual(religiousPolicyProfile(Array(6).fill(1),Array(6).fill(0)),{legal:Array(6).fill(1),effective:Array(6).fill(0)}))
test('pilgrimage demand falls with cost and blocked access',()=>{assert.equal(pilgrimageDemand(1000,.1,0,1,1,1),100);assert.equal(pilgrimageDemand(1000,.1,0,1,1,0),0);assert.ok(pilgrimageDemand(1000,.1,1,1,1,1)<100)})
test('pilgrimage capacity bottleneck',()=>assert.equal(feasiblePilgrimage(100,80,50,90,70),50))
test('faith strength half life',()=>assert.equal(faithStrengthAfter(0,1,8,8),.5))
