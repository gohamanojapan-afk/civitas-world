import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeIdeologies,validatePrototypeIdeologies} from '../../controller/prototype-ideology.mjs';
import {applyPrototypeMajorEvents,createPrototypeEventIndex} from '../../controller/prototype-effects.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
const fixture=()=>({year:1,seed:42,tiles:[{id:'t',legalOwnerId:'n',effectiveControllerId:'n',annualSocial:{...createAnnualSocialProfile(),social:Array(6).fill(1),authority:1,prosperity:.5}}],entities:{populationGroups:[{id:'g',tileId:'t',population:100}],institutions:[{id:'c',kind:'prototype-community',tileId:'t'}]},annualChronicle:[]});
test('independent ideas arise repeatedly without creating a party or state',()=>{
 const w=fixture();w.tiles[0].legalOwnerId=null;w.tiles[0].effectiveControllerId=null;
 for(let y=1;y<300;y++){w.year=y;applyPrototypeIdeologies(w);if(w.entities.ideologies?.length>=2)break}
 assert.ok(w.entities.ideologies.length>=2);assert.equal(w.entities.parties,undefined);
 assert.notDeepEqual(w.entities.ideologies[0].profile,w.entities.ideologies[1].profile);
 validatePrototypeIdeologies(JSON.parse(JSON.stringify(w)));
 w.entities.parties=[{id:'p',originTileId:'t',formedYear:++w.year,status:'active'}];applyPrototypeIdeologies(w);
 assert.ok(w.entities.ideologies.some(r=>r.id===w.entities.parties[0].ideologyId&&r.formedYear<w.year));
});
test('no resident community means no autonomous ideological formation',()=>{
 const w=fixture();w.entities.populationGroups[0].population=0;
 for(let y=1;y<100;y++){w.year=y;applyPrototypeIdeologies(w)}
 assert.equal((w.entities.ideologies??[]).length,0);
});
test('political parties may arise repeatedly in the same tile without a fixed cap',()=>{
 const w=fixture(),t=w.tiles[0],profile=t.annualSocial;
 for(let y=1;y<300;y++){w.year=y;applyPrototypeMajorEvents(w,t,{food:1,residents:100,profile,index:createPrototypeEventIndex(w)});if(w.entities.parties?.length>=3)break}
 assert.ok(w.entities.parties.length>=3);
 assert.equal(new Set(w.entities.parties.map(p=>p.id)).size,w.entities.parties.length);
 assert.ok(w.entities.parties.every(p=>p.stateId==='n'));
});
