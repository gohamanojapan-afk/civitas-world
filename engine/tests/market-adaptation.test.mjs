import {test} from 'node:test'
import assert from 'node:assert/strict'
import {marketFormationScore,substituteDemand,supplyRecovery,economicAutonomyProfile} from '../src/models/market-adaptation.mjs'
test('market score retains zero access signal',()=>assert.equal(marketFormationScore(0,0,0,[1,1,1]),0))
test('substitution excludes unavailable goods',()=>assert.deepEqual(substituteDemand(10,[null,1000]),{allocated:[0,10],unmet:0}))
test('all unavailable leaves unmet demand',()=>assert.deepEqual(substituteDemand(10,[null,null]),{allocated:[0,0],unmet:10}))
test('substitution conserves demand within tolerance',()=>assert.ok(Math.abs(substituteDemand(100,[1,2,3]).allocated.reduce((a,b)=>a+b,0)-100)<1e-12))
test('recovery offsets shortages',()=>assert.deepEqual(supplyRecovery(100,40,20,10),{supply:70,shortfall:30}))
test('autonomy axes independent',()=>assert.equal(economicAutonomyProfile(1,0,1,1,1).energy,0))
