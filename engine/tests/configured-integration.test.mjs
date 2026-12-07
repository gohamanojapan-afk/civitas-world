import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredIntegrationProbability as join,configuredSeparationHazard as separate,configuredHegemonyHazard as hegemony,configuredNationalIdentity as identity,configuredFormerStateIdentity as former,configuredIntegrationAdjustment as adjust} from '../src/models/configured-integration.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('integration rate multiplier with explicit eligibility',()=>{const a={utility:0,base:.2,years:1,eligible:true};close(join(a),1-Math.exp(-.15));assert.equal(join({...a,eligible:false}),0)})
test('separation movement hazard is not separation success',()=>{const a={base:.2,drivers:Array(6).fill(0),weights:Array(6).fill(1),eligible:true};close(separate(a),.1);close(separate(a,{separationMultiplier:2}),.2);assert.equal(separate({...a,eligible:false}),0)})
test('hegemony multiplier never selects political outcomes',()=>{close(hegemony({eligible:true,evaluatedRate:.2},{hegemonyMultiplier:2}),.4);assert.equal(hegemony({eligible:false,evaluatedRate:.2}),0)})
test('economic and social identity gains independently connected',()=>{const a={current:0,economicContact:1,socialContact:1,trust:1,discrimination:0,lossRate:1,years:1};close(identity(a),1-Math.exp(-.065));close(identity({...a,socialContact:0}),1-Math.exp(-.025));close(identity({...a,economicContact:0}),1-Math.exp(-.04));assert.equal(identity({...a,trust:0}),0)})
test('former national identity persists with century half-life',()=>{close(former({current:.8,years:100}),.4)})
test('institution and industry duration ranges are diagnostic',()=>{assert.deepEqual(adjust({institutionYears:4,industryYears:31}),{institution:'below-reference-range',industry:'above-reference-range'});assert.deepEqual(adjust({institutionYears:20,industryYears:30}),{institution:'within-reference-range',industry:'within-reference-range'})})
