import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeOccupation,considerPrototypeOccupation,validatePrototypeOccupation,updatePrototypeOccupationAdministration,endPrototypeOccupations} from '../../controller/prototype-occupation.mjs';
import {applyPrototypeInternational,planPrototypeBarter} from '../../controller/prototype-international.mjs';
import {validatePrototypePoliticalState} from '../../controller/prototype-effects.mjs';
import {createAnnualSocialProfile} from '../../controller/annual-social.mjs';
const fixture=()=>({year:2,seed:42,tiles:['a','b'].map((id,i)=>({id,neighbors:[i?'a':'b'],regionId:'r'+id,legalOwnerId:id,effectiveControllerId:id,annualSocial:{...createAnnualSocialProfile(),fatigue:1}})),entities:{nations:['a','b'].map(id=>({id,tileIds:[id],governmentId:'g'+id,structure:'local-state',status:'active'})),governments:['a','b'].map(id=>({id:'g'+id,stateId:id,status:'active',formedYear:1})),wars:[{id:'war',pairId:JSON.stringify(['a','b']),parties:['a','b'],status:'active',startYear:1}]},annualChronicle:[]});
test('temporary control and legal title coexist, with exact state and war references',()=>{
 const w=fixture(),[a,b]=w.tiles,war=w.entities.wars[0];
 const o=applyPrototypeOccupation(w,war,a,'b');
 assert.equal(a.legalOwnerId,'a');assert.equal(a.effectiveControllerId,'b');
 assert.deepEqual(w.entities.nations[0].tileIds,['a']);
 assert.equal(validatePrototypeOccupation(w).get('a').id,o.id);
 validatePrototypePoliticalState(JSON.parse(JSON.stringify(w)));
 assert.throws(()=>applyPrototypeOccupation(w,war,a,'b'),/active opposing/);
 const damaged=structuredClone(w);damaged.entities.occupations=[];assert.throws(()=>validatePrototypePoliticalState(damaged),/unrecorded effective control/);
});
test('ordinary peace concludes temporary occupation without annexation or population transfer',()=>{
 const w=fixture();applyPrototypeOccupation(w,w.entities.wars[0],w.tiles[0],'b');w.year++;
 applyPrototypeInternational(w,[],{warEffects:true});
 assert.equal(w.entities.wars[0].status,'ended');
 assert.equal(w.entities.occupations[0].status,'ended');
 assert.equal(w.tiles[0].effectiveControllerId,'a');assert.equal(w.tiles[0].legalOwnerId,'a');
 assert.equal(w.annualChronicle.filter(e=>e.kind==='occupation-ended').length,1);
 validatePrototypePoliticalState(w);
});
test('abstract autonomous outcome requires an active war and does not erase the defeated state',()=>{
 const w=fixture(),[a,b]=w.entities.nations,[ta,tb]=w.tiles,war=w.entities.wars[0];
 for(let y=2;y<2000;y++){w.year=y;if(considerPrototypeOccupation(w,war,a,b,ta,tb,1,0))break}
 assert.equal(ta.effectiveControllerId,'b');assert.equal(a.status,'active');assert.equal(ta.legalOwnerId,'a');
 validatePrototypePoliticalState(w);
});
test('original city can be occupied while lineage and authority remain distinct',()=>{
 const w=fixture(),[a,b]=w.entities.nations,[ta,tb]=w.tiles,war=w.entities.wars[0];
 a.originalCivilizationId='civilization';w.entities.civilizations=[{id:'civilization',originTileId:'a',originalCityId:'city',authorityId:'authority'}];
 w.entities.settlements=[{id:'city',tileId:'a'}];w.entities.authorities=[{id:'authority',seatSettlementId:'city',profile:[50,50,50,50,50,50]}];
 const before=structuredClone(w.entities.authorities);
 for(let y=2;y<2000;y++){w.year=y;if(considerPrototypeOccupation(w,war,a,b,ta,tb,1,0))break}
 const o=w.entities.occupations[0];assert.equal(o.authorityContinuity.authorityId,'authority');assert.deepEqual(w.entities.authorities,before);
 assert.equal(ta.legalOwnerId,'a');assert.equal(ta.effectiveControllerId,'b');assert.equal(w.entities.civilizations[0].originTileId,'a');
 updatePrototypeOccupationAdministration(w);assert.ok(o.administration.capacity>0&&o.administration.capacity<1);assert.equal(o.administration.taxRevenue,null);
 const capacity=o.administration.capacity;w.year++;ta.annualSocial.foodDisrupted=true;updatePrototypeOccupationAdministration(w);
 assert.ok(o.administration.capacity>capacity);assert.equal(o.administration.serviceCapacity,0);
 applyPrototypeInternational(w,[],{warEffects:true});assert.equal(o.status,'ended');assert.equal(o.authorityContinuity.occupationEndedYear,w.year);assert.deepEqual(w.entities.authorities,before);
});
test('civic restoration arises separately and cession does not falsely mark success',()=>{
 const w=fixture(),t=w.tiles[0],war=w.entities.wars[0];t.annualSocial.foodDisrupted=true;t.annualSocial.social=Array(6).fill(1);t.annualSocial.identity=1;
 const o=applyPrototypeOccupation(w,war,t,'b');
 for(let y=3;y<2000;y++){w.year=y;updatePrototypeOccupationAdministration(w);if(o.restorationMovement)break}
 assert.ok(o.restorationMovement);assert.equal(o.restorationMovement.status,'active');assert.equal(t.legalOwnerId,'a');assert.equal(t.effectiveControllerId,'b');
 const copy=structuredClone(w);endPrototypeOccupations(copy,copy.entities.wars[0],'a');
 assert.equal(copy.entities.occupations[0].restorationMovement.status,'objective-unresolved');
 endPrototypeOccupations(w,war);assert.equal(o.restorationMovement.status,'objective-achieved');assert.equal(t.effectiveControllerId,'a');
});
test('old legal-owner barter does not automatically authorize occupied-territory commerce',()=>{
 const w=fixture();w.entities.wars=[];w.internationalRelations=[{id:JSON.stringify(['a','b']),treatyId:'trade'}];
 const ledger={population:new Map([['a',1],['b',1]]),food:new Map([['a',1000],['b',0]]),industrialInventory:new Map([['goods:a',0],['goods:b',1]]),inTransit:new Map([['barter:a',0],['barter:b',0]])};
 assert.equal(planPrototypeBarter(w,ledger,1).exchanges.length,1);
 w.tiles[0].effectiveControllerId='third-state';
 assert.equal(planPrototypeBarter(w,ledger,1).exchanges.length,0);
 assert.equal(ledger.food.get('a'),1000);
});

import {registerPrototypeLiberationObjectives,recordPrototypeLiberationOutcomes} from '../../controller/prototype-occupation.mjs'
test('only actual original-city liberation objectives generate ended outcomes',()=>{
 const w=fixture();w.entities.civilizations=[{id:'c',originTileId:'b',originalCityId:'original',authorityId:'authority'}];w.entities.nations[0].originalCivilizationId='c'
 const war=w.entities.wars[0];war.startYear=w.year;registerPrototypeLiberationObjectives(w,war)
 assert.equal(war.liberationObjectives.length,1);assert.equal(war.liberationObjectives[0].claimantStateId,'a')
 assert.throws(()=>recordPrototypeLiberationOutcomes(w,war),/ended/)
 w.year++;war.status='ended';war.endedYear=w.year;recordPrototypeLiberationOutcomes(w,war)
 assert.equal(w.entities.liberationRecords[0].outcome,'failure');assert.equal(w.entities.liberationRecords[0].warId,'war')
 assert.throws(()=>recordPrototypeLiberationOutcomes(w,war),/duplicate/)
 const next={id:'next',parties:['a','b'],status:'active',startYear:w.year};registerPrototypeLiberationObjectives(w,next)
 w.year++;next.status='ended';next.endedYear=w.year;w.tiles[1].legalOwnerId='a';w.tiles[1].effectiveControllerId='a'
 recordPrototypeLiberationOutcomes(w,next);assert.equal(w.entities.liberationRecords[1].outcome,'success')
 const ordinary={id:'ordinary',parties:['a','b'],status:'active',startYear:w.year};registerPrototypeLiberationObjectives(w,ordinary)
 assert.equal(ordinary.liberationObjectives,undefined)
 ordinary.status='ended';ordinary.endedYear=w.year;recordPrototypeLiberationOutcomes(w,ordinary);assert.equal(w.entities.liberationRecords.length,2)
})
