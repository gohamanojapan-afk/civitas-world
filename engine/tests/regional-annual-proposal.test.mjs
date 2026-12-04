import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {regionalAnnualProposal as propose} from '../src/engine/regional-annual-proposal.mjs'
const make=()=>new ConservationLedger({population:new Map([['a',100],['b',50]]),food:new Map([['a',1000],['b',0]]),inTransit:new Map([['route',0]]),reserves:new Map(),accounts:new Map()})
const input={waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},area:0,potentialYield:0,temperatureSuitability:1,fertility:1,imports:0,exports:0,reserveRelease:0,loss:0,days:365}
const regions=['a','b'].map(id=>({id,input,realized:{births:0,deaths:0,discarded:0}}))
const transfers=[{kind:'movePopulation',from:'a',to:'b',amount:10},{kind:'dispatchFood',from:'a',to:'route',amount:600},{kind:'deliverFood',from:'route',to:'b',amount:400},{kind:'loseFoodInTransit',source:'route',amount:50}]
test('migration and transit conserved through annual commit',()=>{const l=make(),p=propose(l.snapshot(),regions,transfers);assert.equal(p.next.population.get('a'),90);assert.equal(p.next.population.get('b'),60);assert.equal(p.next.inTransit.get('route'),150);assert.equal(p.proposals.reduce((s,x)=>s+x.consumption.consumed,0),800);assert.equal(l.snapshot().food.get('a'),1000);l.commit('annual',p.operations);assert.deepEqual(l.snapshot(),p.next)})
test('invalid transfer cannot mutate original',()=>{const l=make();assert.throws(()=>propose(l.snapshot(),regions,[...transfers,{kind:'deliverFood',from:'route',to:'b',amount:151}]));assert.equal(l.snapshot().population.get('a'),100)})
test('duplicate regions and unauthorized operations rejected',()=>{assert.throws(()=>propose(make().snapshot(),[regions[0],regions[0]],[]));assert.throws(()=>propose(make().snapshot(),regions,[{kind:'recordHarvest',source:'a',amount:1}]))})
