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

import {applyPrototypeCommodityMoney} from '../../controller/prototype-economic-transitions.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
test('commodity money convention needs eligibility and actual onward exchange across partners',()=>{
 const world=w();world.tiles.push({id:'c'});world.tiles.forEach(t=>t.annualSocial=createAnnualSocialProfile());
 const receipt={donor:'a',recipient:'b',food:10,goods:1},spending={donor:'c',recipient:'a',food:10,goods:1};
 for(let y=1;y<=100;y++){world.year=y;applyPrototypeCommodityMoney(world,[receipt,spending],false);applyPrototypeCommodityMoney(world,[receipt],true)}
 assert.equal((world.entities.currencies??[]).length,0);
 for(let y=101;y<2000;y++){world.year=y;applyPrototypeCommodityMoney(world,[receipt,spending],true);if(world.entities.currencies?.length)break}
 assert.equal(world.entities.currencies.length,1);
 const currency=world.entities.currencies[0];assert.equal(currency.originTileId,'a');assert.equal(currency.createsNewStock,false);
 assert.equal(currency.unit,'existing-goods-item');assert.equal(world.annualChronicle.at(-1).assessmentLawId,'WL-SM06-MONEY-FORMATION');
 world.year++;applyPrototypeCommodityMoney(world,[receipt,spending],true);assert.equal(world.entities.currencies.length,1);assert.equal(currency.lastCirculationYear,world.year);
});

import {applyPrototypeCommoditySettlement} from '../../controller/prototype-economic-transitions.mjs';
test('compatible prior commodity conventions account for real settlement once',()=>{
 const world=w();world.year=2;
 const c=id=>({id:'currency:'+id,originTileId:id,kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:1});
 world.entities.currencies=[c('a'),c('b')];
 const x={donor:'a',recipient:'b',food:20,goods:1};
 applyPrototypeEconomicTransitions(world,[],[],[x,x]);
 applyPrototypeCommoditySettlement(world,[x,x],true);
 const m=world.entities.markets[0];
 assert.deepEqual(m.commoditySettlement,{year:2,unit:'existing-goods-item',currencyIds:['currency:a','currency:b'],goods:2,food:40});
 assert.equal(m.annualGoods,2);assert.equal(m.goodsVolume,2);
 assert.throws(()=>applyPrototypeCommoditySettlement(world,[x,x,x],true),/exceeds verified/);
 world.year++;applyPrototypeEconomicTransitions(world,[],[],[x]);world.entities.currencies[1].formedYear=world.year;
 applyPrototypeCommoditySettlement(world,[x],true);assert.equal(m.commoditySettlement,null);
 world.entities.currencies[1].formedYear=1;applyPrototypeCommoditySettlement(world,[x],false);assert.equal(m.commoditySettlement,null);
});

test('early commodity circulation uses actual distinct partners over several years',()=>{
 const world=w();world.tiles.push({id:'c'});world.tiles.forEach(t=>t.annualSocial=createAnnualSocialProfile());world.prototypeCommunityTrade=true;world.seed=42
 const receipt={donor:'a',recipient:'b',food:10,goods:1},spending={donor:'c',recipient:'a',food:10,goods:1}
 for(let y=1;y<2000;y++){world.year=y;applyPrototypeCommodityMoney(world,y%2?[receipt]:[spending],true);if(world.entities.currencies?.length)break}
 assert.equal(world.entities.currencies[0].originTileId,'a');assert.equal(world.entities.currencies[0].createsNewStock,false)
 assert.ok(world.commodityCirculation.every(r=>r.year>world.year-5))
 world.year+=6;applyPrototypeCommodityMoney(world,[],true);assert.deepEqual(world.commodityCirculation,[])
})
