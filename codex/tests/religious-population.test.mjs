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
