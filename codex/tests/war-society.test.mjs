import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-society.mjs';
test('purposes independent',()=>assert.deepEqual(m.assessWarPurpose({actorId:'a',public:['p'],actual:['q'],domestic:[],revised:[]}).purposes.actual,['q']));
test('support independent of fatigue',()=>assert.equal(m.assessWarSupport({groupId:'g',support:90,fatigue:95}).support,90));
test('occupation legal and actual differ',()=>{const legal=Object.fromEntries(['autonomy','culturalTolerance','religiousTolerance','extraction','reconstruction','participation','oldAuthorityRespect','coercion'].map(k=>[k,50]));assert.equal(m.assessOccupationPolicy({regionId:'r',legal,actual:{...legal,autonomy:10}}).actual.autonomy,10)});
test('occupation may be net cost',()=>assert.equal(m.assessOccupationFinance({administration:2,security:3,services:4,reconstruction:5,revenue:10}).net,-4));
test('occupation does not force fusion',()=>assert.equal(m.proposeOccupationStatus({regionId:'r',status:'independence',accepted:true}).automaticEthnicFusion,false));
test('obligation not automatic participation',()=>assert.deepEqual(m.assessAllianceParticipation({actorId:'a',obligation:true,accepted:false,domesticSupport:20,financialCapacity:10}).effects,[]));
test('demobilization conserves population',()=>{assert.equal(m.proposeDemobilization({mobilized:100,returning:40,accepted:true}).populationDelta,0);assert.throws(()=>m.proposeDemobilization({mobilized:100,returning:101,accepted:true}))});
