import test from 'node:test';import assert from 'node:assert/strict';import * as d from '../src/dynastic-offices.mjs';
test('informal power without office',()=>assert.deepEqual(d.assessOffice({personId:'p',titles:[],ranks:[],offices:[],legalPowers:[],effectivePowers:['military'],assetIds:[],authorityIds:[]}).effectivePowers,['military']));
test('nominal office persists',()=>assert.equal(d.assessNominalOffice({officeId:'o',legalExists:true,effectivePower:false}).automaticAbolition,false));
test('second candidate may accede',()=>assert.equal(d.proposeAccession({rankedCandidateIds:['a','b'],chosenCandidateId:'b',accepted:true}).firstRanked,false));
test('unknown candidate rejected',()=>assert.throws(()=>d.proposeAccession({rankedCandidateIds:['a'],chosenCandidateId:'b',accepted:true})));
test('personal union preserves states',()=>assert.equal(d.assessPersonalUnion({rulerId:'p',stateIds:['a','b'],integrated:{diplomacy:true,military:false,finance:false,currency:false,legislation:false,judiciary:false,appointments:false}}).automaticStateMerger,false));
test('death alone does not dissolve union',()=>assert.deepEqual(d.proposeUnionDissolution({stateIds:['a','b'],rulerDied:true,successionDiverged:false,accepted:false}).effects,[]));
test('title dilution not automatic',()=>assert.equal(d.assessTitleValue({issuerAuthority:1,recipientQuality:1,standardTrust:1,scarcity:1,computedValue:1}).automaticDilution,false));
test('legacy office survives collapse',()=>assert.equal(d.assessLegacyOffice({officeId:'o',centralCollapsed:true,recognized:true}).automaticDeletion,false));
