import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/person-family-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('migration preserves individual identity and global population',()=>{
 const x={...b,personId:'p',originId:'a',destinationId:'b',populationLedgerRef:'l',decisionRef:'d'};
 for(const reason of ['employment','marriage','exile','education']){const r=m.evaluatePersonMigration({...x,reason});assert.equal(r.globalPopulationDelta,0);assert.equal(r.preservePersonId,true);assert.equal(r.committed,false);}
 assert.throws(()=>m.evaluatePersonMigration({...x,destinationId:'a',reason:'education'}));
});
test('family formation does not transfer public assets',()=>{const r=m.evaluateFamilyFormation({...b,founderId:'p',familyId:'f',socialStatusRef:'s',privateAssetRef:'a',organizationRef:'o',achievementRef:'h'});assert.equal(r.automaticPublicAssetTransfer,false);assert.equal(r.automaticStateFormation,false)});
test('adoption preserves biological history and requires legal recognition',()=>{
 const x={...b,personId:'p',familyId:'f',legalRecognitionRef:'l',biologicalLineageRef:'b',nameSuccessionRef:'n',legallyRecognized:true};
 assert.equal(m.evaluateAdoptiveSuccession(x).preserveBiologicalLineage,true);
 assert.equal(m.evaluateAdoptiveSuccession({...x,legallyRecognized:false}).hazard,0);
});
test('branch reuses existing identity rule and blocks nested effects when ineligible',()=>{
 const x={...b,parentDynastyId:'a',childDynastyId:'b',lineageRef:'l',familyDecisionRef:'d',accepted:true};
 assert.equal(m.evaluateDynastyBranch(x).branch.effects.length,1);
 const r=m.evaluateDynastyBranch({...x,conditions:[{id:'external',met:false}]});assert.deepEqual(r.branch.effects,[]);assert.deepEqual(r.effects,[]);
});
test('marriage is not automatic state merger or succession',()=>{
 const x={...b,firstPersonId:'a',secondPersonId:'b',firstDynastyId:'x',secondDynastyId:'y',marriageDecisionRef:'m',diplomaticAssessmentRef:'d',successionAssessmentRef:'s',accepted:true};
 const r=m.evaluateDynasticMarriage(x);assert.equal(r.automaticStateMerger,false);assert.equal(r.automaticSuccession,false);
 assert.equal(m.evaluateDynasticMarriage({...x,accepted:false}).hazard,0);
});
