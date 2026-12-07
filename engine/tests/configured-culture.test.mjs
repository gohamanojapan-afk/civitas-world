import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredCulturalCreation as creation,configuredCulturalTransmission as transmission,configuredCulturalFusionRate as fusion,configuredCulturalAdjustment as adjust,configuredCulturalGoldenAge as golden} from '../src/models/configured-culture.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('culture creation initial advantage conditional',()=>{const a={base:.1,inputs:Array(5).fill(1),exponents:Array(5).fill(1),initialEligible:false,eligible:true};close(creation(a),.1);close(creation({...a,initialEligible:true}),.2);assert.equal(creation({...a,eligible:false}),0)})
test('transmission scales incoming rates and fusion does not erase parent cultures',()=>{const a={current:0,sourceShares:[1],rates:[.1],decay:0,years:1};close(transmission(a,{transmissionMultiplier:2}),1-Math.exp(-.2));close(fusion({eligible:true,evaluatedRate:.1},{fusionMultiplier:2}),.2);assert.equal(fusion({eligible:false,evaluatedRate:.1}),0)})
test('cultural preference authority and ethnic memory independent half lives',()=>{const a={preference:{current:0,target:1},authority:{current:0,target:1},ethnicMemory:{current:1,reactivation:0},years:20};const r=adjust(a);close(r.preference,.5);close(r.authority,1-2**(-.4));close(r.ethnicMemory,2**(-20/150))})
test('cultural golden age requires continuous 30 years',()=>{assert.deepEqual(golden({previous:29,satisfied:true,years:1}),{duration:30,eligible:true});assert.deepEqual(golden({previous:29,satisfied:false,years:1}),{duration:0,eligible:false})})
