import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredDiplomaticMemories as memories,configuredDiplomaticDrivers as drivers,configuredDiplomaticProjection as project} from '../src/models/configured-diplomacy.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
const input={threatsA:[.8,.1],threatsB:[.8,.9],ideology:-.2,religion:.3,economicDependency:-.4,grievance:.5,gratitude:.6}
test('diplomatic memories independently decay at source half-lives',()=>{const a={current:100,severity:[0],association:[1],severityClass:'minor'};const r=memories({grievance:a,gratitude:{...a,severityClass:'major'},years:20});close(r.grievance,50);close(r.gratitude,100*2**(-.2))})
test('both gratitude and grievance may increase',()=>{const a={current:0,severity:[10],association:[1],severityClass:'minor'};const r=memories({grievance:a,gratitude:a,years:1});assert.ok(r.grievance>0&&r.gratitude>0)})
test('common threat multiplier and distinct signed drivers',()=>{const r=drivers(input);close(r.commonThreat,1.2);assert.equal(r.ideology,-.2);assert.equal(r.economicDependency,-.4);assert.equal(r.grievance,-.5);assert.equal(r.gratitude,.6);close(drivers(input,{religionMultiplier:2}).religion,.6)})
test('configured relation rate with explicit structural target',()=>{const weights=Object.fromEntries(Object.keys(drivers(input)).map(k=>[k,0]));const a={drivers:input,weights,baseline:50,min:-100,max:100,current:0,eventRate:0,years:1};close(project(a).value,50*(1-Math.exp(-.15)));assert.equal(project({...a,baseline:200}).target,100);assert.throws(()=>project({...a,weights:{}}))})
