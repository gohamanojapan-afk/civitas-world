import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypePartyTransitions} from '../../controller/prototype-party-transitions.mjs';
import {applyPrototypePartySupport,validatePrototypePartySupport} from '../../controller/prototype-party-support.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
const fixture=()=>({year:2,seed:42,tiles:[{id:'t',legalOwnerId:'s',annualSocial:{...createAnnualSocialProfile(),social:Array(6).fill(1),government:{...createAnnualSocialProfile().government,institutionTrust:1}}}],entities:{populationGroups:[{id:'g',tileId:'t',population:100}],parties:['a','b'].map(id=>({id,stateId:'s',originTileId:'t',formedYear:1,status:'active',ideologyId:'i',supporters:30,supportShare:.3}))},annualChronicle:[]});
test('autonomous merger and faction split preserve support, original parties and chronology',()=>{
 const w=fixture();
 for(let y=2;y<1000;y++){w.year=y;applyPrototypePartyTransitions(w);if(w.entities.parties.length===3)break}
 const [a,b,m]=w.entities.parties;assert.ok(m);assert.equal(a.status,'merged');assert.equal(b.status,'merged');assert.equal(m.supporters,60);assert.deepEqual(m.parentPartyIds,['a','b']);assert.equal(m.factions.length,2);
 w.tiles[0].annualSocial.government.institutionTrust=0;
 for(let y=w.year+1;y<3000;y++){w.year=y;applyPrototypePartyTransitions(w);if(m.status==='split')break}
 assert.equal(m.status,'split');const children=w.entities.parties.slice(3);assert.equal(children.length,2);assert.ok(children.every(p=>p.id.length<100));assert.ok(m.id.length<100);
 assert.equal(children.reduce((s,p)=>s+p.supporters,0),60);assert.equal(children.reduce((s,p)=>s+p.supportShare,0),.6);assert.equal(w.entities.populationGroups[0].population,100);
 assert.deepEqual(children.map(p=>p.factionAncestorId),['a','b']);assert.equal(m.supporters,0);
 w.year++;applyPrototypePartySupport(w);assert.equal(a.status,'merged');assert.equal(m.status,'split');assert.equal(a.supporters,0);
 validatePrototypePartySupport(JSON.parse(JSON.stringify(w)));
 const bad=structuredClone(w);bad.entities.parties[2].parentPartyIds=['missing'];assert.throws(()=>validatePrototypePartySupport(bad),/invalid (party lineage|archived party)/);
});
test('different ideologies or foreign predecessor parties cannot merge automatically',()=>{
 const w=fixture();w.entities.parties[1].ideologyId='j';
 for(let y=2;y<200;y++){w.year=y;applyPrototypePartyTransitions(w)}
 assert.equal(w.entities.parties.length,2);
 w.entities.parties[1].ideologyId='i';w.entities.parties[1].stateId='other';
 for(let y=200;y<400;y++){w.year=y;applyPrototypePartyTransitions(w)}
 assert.equal(w.entities.parties.length,2);
});
