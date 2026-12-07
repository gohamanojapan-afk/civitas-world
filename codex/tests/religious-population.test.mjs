import test from 'node:test';import assert from 'node:assert/strict';
import {affiliationStocks,moveReligiousPopulation,applyReligiousVitalFlows,convertPrimaryAffiliation,validateReligiousPopulation,applyPrototypeAffiliation} from '../../controller/religious-population.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
import {applyPrototypeMajorEvents,createPrototypeEventIndex} from '../../controller/prototype-effects.mjs';
const group=(id,tileId,population,religiousAffiliations)=>({id,tileId,population,religiousAffiliations});
test('migration preserves primary faith across groups; births and deaths match population',()=>{
 const a=group('a','x',100,[{religionId:'r',population:60},{religionId:'unaffiliated',population:40}]),b=group('b','y',20);
 moveReligiousPopulation(a,b,30);a.population-=30;b.population+=30;
 assert.equal(affiliationStocks(a).get('r'),42);assert.equal(affiliationStocks(b).get('r'),18);
 applyReligiousVitalFlows(a,10,5);a.population+=5;
 assert.equal([...affiliationStocks(a).values()].reduce((x,y)=>x+y,0),75);
 assert.equal(affiliationStocks(a).get('r'),45);
 assert.throws(()=>moveReligiousPopulation(a,b,76));
});
test('explicit conversion conserves population including nonaffiliation',()=>{
 const a=group('a','x',100,[{religionId:'r',population:60},{religionId:'unaffiliated',population:40}]);
 assert.equal(convertPrimaryAffiliation(a,'unaffiliated','s',.25,'e'),10);
 assert.equal(convertPrimaryAffiliation(a,'r','s',.5,'e2'),30);
 assert.deepEqual([...affiliationStocks(a)], [['r',30],['s',40],['unaffiliated',30]]);
 assert.equal(a.population,100);
 const world={entities:{religions:[{id:'r'},{id:'s'}],populationGroups:[a]}};
 validateReligiousPopulation(world);world.entities.religions.pop();assert.throws(()=>validateReligiousPopulation(world),/unknown primary/);
});
test('autonomous propagation gradually converts only unaffiliated residents',()=>{
 const g=group('g','t',1000),world={year:2,seed:42,tiles:[{id:'t',annualSocial:{...createAnnualSocialProfile(),faith:1,social:Array(6).fill(1)}}],entities:{religions:[{id:'r',originTileId:'t',status:'active',formedYear:1}],populationGroups:[g]}};
 for(let year=2;year<20;year++){world.year=year;applyPrototypeAffiliation(world)}
 assert.ok(affiliationStocks(g).get('r')>0);assert.equal(g.population,1000);
 assert.equal([...affiliationStocks(g).values()].reduce((a,b)=>a+b,0),1000);
});
test('independent religions can form repeatedly in a populated tile',()=>{
 const tile={id:'t',regionId:'r',legalOwnerId:null,effectiveControllerId:null};
 const world={year:1,seed:42,tiles:[tile],entities:{institutions:[{id:'c',tileId:'t',kind:'prototype-community'}]},annualChronicle:[]};
 const profile=createAnnualSocialProfile();
 for(let y=1;y<=200;y++){world.year=y;applyPrototypeMajorEvents(world,tile,{food:1,residents:100,profile,index:createPrototypeEventIndex(world)});if((world.entities.religions??[]).length>=3)break}
 assert.ok(world.entities.religions.length>=3);
 assert.ok(world.entities.religions.every(r=>r.parentReligionId===undefined));
 assert.notDeepEqual(world.entities.religions[0].doctrine,world.entities.religions[1].doctrine);
});

test('branch gains believers gradually even without unaffiliated residents',()=>{
 const g=group('g','t',1000,[{religionId:'r',population:1000}]);
 const w={year:3,seed:42,tiles:[{id:'t',annualSocial:{...createAnnualSocialProfile(),faith:1,social:Array(6).fill(1)}}],entities:{religions:[{id:'r',originTileId:'t',status:'active',formedYear:1},{id:'s',originTileId:'t',status:'active',formedYear:2,parentReligionId:'r'}],populationGroups:[g]}};
 for(let y=3;y<50;y++){w.year=y;applyPrototypeAffiliation(w)}
 assert.ok(affiliationStocks(g).get('s')>0);assert.ok(affiliationStocks(g).get('r')>0);assert.equal(g.population,1000);assert.equal([...affiliationStocks(g).values()].reduce((a,b)=>a+b,0),1000);
});
import {updateAnnualPopulationGroups} from '../../controller/annual-population-groups.mjs';
test('existing annual demographic commit reconciles affiliation with exact tile ledger',()=>{
 const a=group('a','x',100,[{religionId:'r',population:60},{religionId:'unaffiliated',population:40}]),b=group('b','y',20);
 const opening={tiles:[{id:'x'},{id:'y'}],entities:{religions:[{id:'r'}],populationGroups:[a,b]}},closing=structuredClone(opening);
 updateAnnualPopulationGroups(opening,closing,{population:new Map([['x',100],['y',20]])},{population:new Map([['x',75],['y',50]])},[{id:'x',realized:{births:10,deaths:5}},{id:'y',realized:{births:0,deaths:0}}],[{kind:'movePopulation',from:'x',to:'y',amount:30}],{vital:[{id:'a',births:10,deaths:5},{id:'b',births:0,deaths:0}],moves:[{from:'a',to:'b',amount:30}]});
 assert.equal(affiliationStocks(closing.entities.populationGroups[0]).get('r'),45);
 assert.equal(affiliationStocks(closing.entities.populationGroups[1]).get('r'),18);
 assert.equal(a.population,100);
});

test('unaffiliated default is exact at zero and positive population',()=>{assert.equal(affiliationStocks(group('g','t',0)).size,0);assert.equal(affiliationStocks(group('g','t',10)).get('unaffiliated'),10)});

import {applyAnnualSocialProfiles} from '../../controller/annual-social.mjs';
function contactWorld(){
 const p={...createAnnualSocialProfile(),faith:1,social:Array(6).fill(1)};
 return {year:3,seed:42,tiles:['x','y','z'].map(id=>({id,annualSocial:structuredClone(p)})),entities:{religions:[{id:'r',originTileId:'x',status:'active',formedYear:1,doctrine:Array(12).fill(50)}],populationGroups:[group('a','x',1000,[{religionId:'r',population:1000}]),group('b','y',10000),group('c','z',10000)],institutions:[]},annualChronicle:[]};
}
test('verified trade spreads faith across regions with no same-year cascade',()=>{
 const w=contactWorld(),exchanges=[{donor:'x',recipient:'y',food:100,goods:1},{donor:'y',recipient:'z',food:100,goods:1}];
 const copy=structuredClone(w);
 applyPrototypeAffiliation(w,exchanges);applyPrototypeAffiliation(copy,[...exchanges].reverse());
 assert.deepEqual(w,copy);
 assert.ok(affiliationStocks(w.entities.populationGroups[1]).get('r')>0);
 assert.equal(affiliationStocks(w.entities.populationGroups[2]).get('r'),undefined);
 w.year++;applyPrototypeAffiliation(w,exchanges);
 assert.equal(w.entities.populationGroups[1].population,10000);
 validateReligiousPopulation(w);
});
test('migrant faith is available outside its birthplace without a trade link',()=>{
 const w=contactWorld();const g=w.entities.populationGroups[1];
 g.religiousAffiliations=[{religionId:'r',population:100},{religionId:'unaffiliated',population:9900}];
 applyPrototypeAffiliation(w);
 assert.ok(affiliationStocks(g).get('r')>100);
 assert.equal(affiliationStocks(w.entities.populationGroups[2]).get('r'),undefined);
});
test('annual social integration receives real exchanges, with no forced population change',()=>{
 const opening=contactWorld(),closing=structuredClone(opening);
 applyAnnualSocialProfiles(opening,closing,[],{enabled:true,peaceVerified:true,currencyEligible:false,majorEvents:true},[{donor:'x',recipient:'y',food:100,goods:1}]);
 assert.ok(affiliationStocks(closing.entities.populationGroups[1]).get('r')>0);
 assert.equal(affiliationStocks(opening.entities.populationGroups[1]).get('r'),undefined);
 assert.equal(closing.entities.populationGroups[1].population,10000);
});
test('invalid or empty trade cannot imply exposure',()=>{
 const w=contactWorld();assert.throws(()=>applyPrototypeAffiliation(w,[{donor:'x',recipient:'y',food:0,goods:1}]),/invalid religious trade/);
 applyPrototypeAffiliation(w,[]);
 assert.equal(affiliationStocks(w.entities.populationGroups[1]).get('r'),undefined);
});

test('independent existing religions can gain converts without a remaining unaffiliated pool',()=>{
 const g=group('g','x',1000,[{religionId:'r',population:1000}]);
 const w={year:2,seed:42,tiles:[{id:'x',annualSocial:{...createAnnualSocialProfile(),faith:1,social:Array(6).fill(1)}}],entities:{religions:['r','s'].map(id=>({id,originTileId:'x',formedYear:1,status:'active',doctrine:Array(12).fill(id==='r'?30:40)})),populationGroups:[g]}};
 for(let y=2;y<40;y++){w.year=y;applyPrototypeAffiliation(w)}
 const stocks=affiliationStocks(g);assert.ok(stocks.get('r')>0);assert.ok(stocks.get('s')>0);assert.equal(stocks.get('unaffiliated'),undefined);assert.equal([...stocks.values()].reduce((a,b)=>a+b,0),1000);
});
