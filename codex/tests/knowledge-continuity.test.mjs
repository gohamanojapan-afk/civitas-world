import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/knowledge-continuity.mjs';
test('absorption independent of exchange',()=>assert.equal(m.assessKnowledgeAbsorption({recipientId:'r',exchangeOpportunity:1,absorptionCapacity:0}).absorptionCapacity,0));
test('copy is nonrival',()=>assert.equal(m.proposeKnowledgeCopy({from:'a',to:'b',knowledgeId:'k',amount:2,accepted:true}).providerKnowledgeDelta,0));
test('migration delegated',()=>assert.deepEqual(m.proposeResearcherMigration({from:'a',to:'b',personId:'p',factors:Object.fromEntries(['income','funding','academicFreedom','safety','status','family','culturalAffinity'].map(k=>[k,.5])),persecution:true,accepted:true}).effects,['refer-to-SM03','refer-to-SM10']));
test('four layers independent',()=>assert.equal(m.assessKnowledgePreservation({knowledgeId:'k',layers:{human:0,document:1,institutional:0,material:0}}).layers.document,1));
test('dormancy and capacity',()=>{assert.equal(m.assessDormantKnowledge({knowledgeId:'k',stored:1,usable:0}).dormant,true);assert.throws(()=>m.assessDormantKnowledge({knowledgeId:'k',stored:1,usable:2}))});
test('loss cause and preservation',()=>assert.equal(m.assessKnowledgeLoss({knowledgeId:'k',cause:'war',preservation:1}).preservation,1));
test('medical axes independent',()=>assert.equal(m.assessMedicalCapacity({regionId:'r',capacities:{medicalKnowledge:1,diagnosis:1,treatment:0,personnel:0,facilities:0,supplies:0,publicHealth:0,access:0}}).capacities.treatment,0));

test('transfer constraints bounded',()=>assert.throws(()=>m.describeTransferConstraints({recipientId:'r',factors:{education:2}})));
test('brain drain no new people',()=>assert.equal(m.describeBrainDrain({from:'a',to:'b',personId:'p',skillRef:'s'}).populationCreated,0));
test('exchange distinct parties',()=>assert.throws(()=>m.describeAcademicExchange({kind:'conference',partyIds:['a','a']})));
test('carrier deduplicates',()=>assert.deepEqual(m.describeKnowledgeCarrier({carrierId:'c',regionId:'r',kind:'local-school',recordIds:['a','a']}).recordIds,['a']));
test('rediscovery not automatic revival',()=>assert.equal(m.proposeKnowledgeRediscovery({knowledgeId:'k',evidenceId:'e',method:'translation'}).automaticRevival,false));
test('revival independent of state',()=>assert.equal(m.describeScientificRevival({regionId:'r',knowledgeRef:'k',productionRef:'p',assessmentRef:'a'}).stateRestorationRequired,false));
