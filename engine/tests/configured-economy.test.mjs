import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredRoadTime,configuredIndustrialOutput,configuredMonetaryPolicy,configuredLending,configuredTechnologyAdoption} from '../src/models/configured-economy.mjs'
test('road congestion coefficient',()=>{assert.equal(configuredRoadTime(10,100,100),11.5);assert.equal(configuredRoadTime(10,100,100,{roadAlpha:0}),10)})
test('industrial output constrained by materials',()=>assert.equal(configuredIndustrialOutput({productivity:1,capital:100,labor:100,facility:1000,inputs:[{available:20,perUnit:2}]}),10))
test('monetary policy requires eligible institution',()=>{assert.equal(configuredMonetaryPolicy({eligible:false}),null);assert.ok(Math.abs(configuredMonetaryPolicy({eligible:true,neutral:.01,inflation:.04,gap:0})-.06)<1e-12)})
test('capital ratio reaches lending limit',()=>{const i={eligible:true,equity:10,riskWeightedAssets:100,newRiskWeight:1,liquidityLimit:100,borrowerLimit:100};assert.equal(configuredLending(i),25);assert.equal(configuredLending(i,{capitalRatio:.1}),0);assert.equal(configuredLending({...i,eligible:false}),null)})
test('technology adoption coefficient applied',()=>{const i={current:0,conditions:1,years:1,capacity:1};assert.ok(configuredTechnologyAdoption(i)>0);assert.equal(configuredTechnologyAdoption(i,{initialAdoptionRate:0}),0)})
