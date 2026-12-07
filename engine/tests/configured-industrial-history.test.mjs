import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredUrbanPopulationTier as tier,configuredMetropolitanLink as metro,configuredIndustrialRevolution as revolution} from '../src/models/configured-industrial-history.mjs'
test('source population boundaries and configurable candidate tier',()=>{assert.deepEqual([99,100,1000,5000,20000,100000,500000].map(v=>tier(v)),[0,1,2,3,4,5,6]);assert.equal(tier(100,{villagePopulation:200}),0);assert.throws(()=>tier(100,{villagePopulation:1000}))})
const policy={cityA:'a',cityB:'b',weights:[.2,.2,.2,.2,.2],minimum:.5}
const links=Array.from({length:11},(_,year)=>({year,cityA:'a',cityB:'b',axes:[.8,.8,.8,.8,.8]}))
test('metropolitan link ten full years, no population or national border threshold',()=>{assert.equal(metro(links,policy).eligible,true);assert.equal(metro(links.slice(1),policy).eligible,false);assert.equal(metro(links.slice(1),policy,{metropolitanPersistence:9}).eligible,true)})
test('metropolitan interruption or changed pair cannot establish persistence',()=>{const h=structuredClone(links);h[5].axes=[0,0,0,0,0];assert.equal(metro(h,policy).persistentYears,4);h[5].cityB='c';assert.throws(()=>metro(h,policy));assert.throws(()=>metro(links.filter(h=>h.year!==5),policy))})
const keys=['laborProductivity','manufacturingCapacity','energyUse','technologyAdoption','structuralChange']
const minimum=Object.fromEntries(keys.map(k=>[k,1]))
const history=Array.from({length:31},(_,year)=>({year,...Object.fromEntries(keys.map(k=>[k,year>=20?2:1]))}))
test('industrial revolution requires thirty-year history and ten full improved years',()=>{assert.equal(revolution(history,minimum).eligible,true);assert.equal(revolution(history.slice(1),minimum).eligible,false);assert.equal(revolution(history,minimum,{productivityPersistence:11}).eligible,false)})
test('single technology and interrupted improvement are insufficient',()=>{const h=structuredClone(history);h[25].manufacturingCapacity=1;assert.equal(revolution(h,minimum).persistentYears,4);assert.equal(revolution(h,minimum).eligible,false);assert.throws(()=>revolution(history,{...minimum,technologyAdoption:0}))})
test('invalid periods or missing observations fail closed',()=>{assert.throws(()=>revolution(history,minimum,{industrialChangeWindow:0}));assert.throws(()=>revolution(history,minimum,{productivityPersistence:31}));assert.throws(()=>revolution(history.filter(h=>h.year!==5),minimum))})
