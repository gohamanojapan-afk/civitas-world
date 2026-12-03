import {test} from 'node:test'
import assert from 'node:assert/strict'
import {intermediateDemand,totalIndustrialDemand,inputOutputEquilibrium,industrialPriceAfter,opportunityCost,landedImportPrice,constrainedIndustrialOutput} from '../src/models/sm05.mjs'
test('matrix orientation and final demand',()=>{assert.deepEqual(intermediateDemand([[0,.5],[.25,0]],[100,40]),[20,25]);assert.deepEqual(totalIndustrialDemand([[0,.5],[.25,0]],[100,40],[80,15]),[100,40])})
test('productive input-output equilibrium',()=>{const r=inputOutputEquilibrium([[0,.5],[.25,0]],[80,15],1e-9,100);assert.ok(r.converged);assert.ok(Math.abs(r.output[0]-100)<1e-8);assert.ok(Math.abs(r.output[1]-40)<1e-8)})
test('nonproductive matrix not marked converged',()=>assert.equal(inputOutputEquilibrium([[1]],[1],1e-9,10).converged,false))
test('industrial price response',()=>{assert.ok(industrialPriceAfter(10,100,50,1,0,0,[1,1,1],1)>10);assert.ok(Math.abs(industrialPriceAfter(10,100,100,1,0,0,[1,1,1],1)-10)<1e-10)})
test('opportunity cost',()=>{assert.equal(opportunityCost(100,50),2);assert.equal(opportunityCost(100,0),null)})
test('tariff and currency conversion',()=>assert.ok(Math.abs(landedImportPrice(100,2,.1,10)-230)<1e-10))
test('upstream shortage propagates through sequential production',()=>{const steel=constrainedIndustrialOutput(100,100,[{available:20,perUnit:2}]);const machines=constrainedIndustrialOutput(100,100,[{available:steel,perUnit:2}]);assert.equal(steel,10);assert.equal(machines,5)})
