import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypePartySupport,validatePrototypePartySupport} from '../../controller/prototype-party-support.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
const fixture=()=>({year:2,seed:42,tiles:[{id:'t',legalOwnerId:'s',regionId:'r',annualSocial:createAnnualSocialProfile()}],entities:{populationGroups:[{id:'g',tileId:'t',population:100}],parties:[{id:'a',stateId:'s',originTileId:'t',formedYear:1,status:'active'},{id:'b',stateId:'s',originTileId:'t',formedYear:1,status:'active'}]},annualChronicle:[]});
test('party preferences are exclusive and preserve population',()=>{
 const w=fixture();for(let y=2;y<60;y++){w.year=y;applyPrototypePartySupport(w)}
 const [a,b]=w.entities.parties;assert.ok(a.supporters>0&&b.supporters>0);assert.ok(a.supporters+b.supporters<=100);assert.equal(a.supporters,b.supporters);assert.equal(w.entities.populationGroups[0].population,100);
 validatePrototypePartySupport(JSON.parse(JSON.stringify(w)));
});
test('loss of residents produces dormancy and return revives the same party',()=>{
 const w=fixture();applyPrototypePartySupport(w);w.year++;w.entities.populationGroups[0].population=0;applyPrototypePartySupport(w);
 assert.ok(w.entities.parties.every(p=>p.status==='dormant'&&p.supporters===0));
 w.year++;w.entities.populationGroups[0].population=10000;applyPrototypePartySupport(w);
 assert.ok(w.entities.parties.every(p=>p.status==='active'&&p.supporters>0));assert.deepEqual(w.entities.parties.map(p=>p.id),['a','b']);
 assert.ok(w.annualChronicle.some(e=>e.kind==='party-dormancy'));assert.ok(w.annualChronicle.some(e=>e.kind==='party-revival'));
});
test('a predecessor state party does not gain current residents automatically',()=>{
 const w=fixture();applyPrototypePartySupport(w);w.year++;w.tiles[0].legalOwnerId='new';applyPrototypePartySupport(w);
 assert.ok(w.entities.parties.every(p=>p.supporters===0&&p.status==='dormant'&&p.stateId==='s'));
 w.entities.parties[0].supporters=101;assert.throws(()=>validatePrototypePartySupport(w),/exceeds residents/);
});

import {createPrototypeEventIndex} from '../../controller/prototype-effects.mjs';
test('known zero-support parties cannot satisfy organized opposition gate',()=>{
 const w=fixture(),key=JSON.stringify(['t','s']);
 w.entities.parties.forEach(p=>{p.supporters=0;p.supportShare=0});
 assert.equal(createPrototypeEventIndex(w).activePartyScopes.has(key),false);
 w.entities.parties[0].supporters=1;w.entities.parties[0].supportShare=.01;
 assert.equal(createPrototypeEventIndex(w).activePartyScopes.has(key),true);
});
