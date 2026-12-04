import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {localAnnualProposal as propose} from '../src/engine/local-annual-proposal.mjs'
const make=()=>new ConservationLedger({population:new Map([['a',100]]),food:new Map([['a',0]]),inTransit:new Map(),reserves:new Map(),accounts:new Map()})
const i={waterAvailable:50,waterDemand:100,inputs:{labor:1,seed:1,energy:1,materials:1},area:100,potentialYield:803000,temperatureSuitability:1,fertility:1,imports:0,exports:0,reserveRelease:0,loss:0,days:365}
const f={births:2,deaths:1,discarded:0}
test('projection through atomic ledger',()=>{const l=make(),p=propose(l.snapshot(),'a',i,f);assert.equal(p.consumption.unmet,40150000);assert.equal(l.snapshot().population.get('a'),100);l.commit('year1',p.operations);assert.equal(l.snapshot().population.get('a'),p.next.population);assert.equal(l.snapshot().food.get('a'),p.next.food);assert.equal(p.next.population,101)})
test('replay does not duplicate harvest',()=>{const l=make(),p=propose(l.snapshot(),'a',i,f);l.commit('year1',p.operations);assert.equal(l.commit('year1',p.operations).duplicate,true)})
test('external flows require transfer path',()=>assert.throws(()=>propose(make().snapshot(),'a',{...i,imports:1},f)))
test('fractional harvest disclosed',()=>{const p=propose(make().snapshot(),'a',{...i,area:1,potentialYield:3},f);assert.equal(p.uncreditedProduction,.5)})
