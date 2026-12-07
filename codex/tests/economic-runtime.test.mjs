import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeEconomicTransitions} from '../../controller/prototype-economic-transitions.mjs';
import {industrialProductionProposal} from '../../engine/src/engine/industrial-production-proposal.mjs';
const w=()=>({year:1,tiles:[{id:'a',regionId:'x'},{id:'b',regionId:'y'}],entities:{},mineralDeposits:[{id:'ore',tileId:'a'}],annualChronicle:[]});
const recipe={id:'goods',potential:4,facility:4,laborLimit:4,transportLimit:4,fundingLimit:4,inputs:[{id:'ore-stock',perBatch:1}],outputs:[{id:'goods',perBatch:1}]};
test('actual constrained production creates industry; dormancy and recovery preserve identity',()=>{
 const world=w(),snapshot={population:new Map(),food:new Map(),accounts:new Map(),inTransit:new Map(),reserves:new Map(),industrialInventory:new Map([['ore-stock',3],['goods',0]])};
 const production=industrialProductionProposal(snapshot,[recipe]);
 applyPrototypeEconomicTransitions(world,[recipe],production.results,[]);
 const r=world.entities.industries[0],id=r.id;assert.equal(r.annualBatches,3);assert.equal(r.totalBatches,3);assert.equal(production.next.industrialInventory.get('goods'),3);
 world.year++;applyPrototypeEconomicTransitions(world,[],[],[]);
 assert.equal(r.status,'dormant');assert.equal(r.annualBatches,0);assert.equal(r.totalBatches,3);
 world.year++;applyPrototypeEconomicTransitions(world,[recipe],[{id:'goods',batches:1}],[]);
 assert.equal(r.status,'active');assert.equal(r.id,id);assert.equal(r.totalBatches,4);
 assert.deepEqual(world.annualChronicle.map(e=>e.kind),['industry-formed','industry-dormant','industry-recovered']);
 assert.equal(world.entities.firms,undefined);
});
test('market records actual bilateral exchange, not a treaty alone; no money or stock created',()=>{
 const world=w();applyPrototypeEconomicTransitions(world,[],[],[]);
 assert.equal((world.entities.markets??[]).length,0);
 const trade={donor:'a',recipient:'b',food:20,goods:1};
 applyPrototypeEconomicTransitions(world,[],[],[trade,{...trade,donor:'b',recipient:'a'}]);
 const m=world.entities.markets[0];assert.equal(m.annualFood,40);assert.equal(m.goodsVolume,2);
 const id=m.id;world.year++;applyPrototypeEconomicTransitions(world,[],[],[]);
 assert.equal(m.status,'dormant');assert.equal(m.annualFood,0);assert.equal(m.foodVolume,40);
 world.year++;applyPrototypeEconomicTransitions(world,[],[],[trade]);
 assert.equal(m.id,id);assert.equal(m.status,'active');assert.equal(m.foodVolume,60);
 assert.equal(world.entities.currencies,undefined);
});
test('zero output and unsupported recipes do not generate industry',()=>{
 const world=w();applyPrototypeEconomicTransitions(world,[recipe],[{id:'goods',batches:0}],[]);
 assert.equal((world.entities.industries??[]).length,0);
});
