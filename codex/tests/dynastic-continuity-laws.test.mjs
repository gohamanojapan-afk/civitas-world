import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/dynastic-continuity-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('regency gates nested effects and cannot compel permanent succession',()=>{
 const x={...b,rulerId:'r',regentId:'g',reason:'illness',officeId:'o',institutionRef:'i',incapacityAssessmentRef:'a',authorityScopeRef:'s',accepted:true,reasonConfirmed:true};
 assert.equal(m.evaluateRegency(x).regency.effects.length,1);assert.equal(m.evaluateRegency(x).automaticPermanentSuccession,false);
 const r=m.evaluateRegency({...x,reasonConfirmed:false});assert.deepEqual(r.effects,[]);assert.deepEqual(r.regency.effects,[]);
});
test('partition inheritance conserves each stock independently',()=>{
 const x={...b,estateId:'e',ledgerRef:'l',inheritanceDecisionRef:'d',heirs:['a','b'],approved:true,stocks:[{stockId:'s',kind:'asset',total:7n,weights:[1n,1n]},{stockId:'r',kind:'exclusive-right',total:3n,weights:[1n,2n]}]};
 const r=m.evaluatePartitionInheritance(x);for(const a of r.allocations)assert.equal(a.allocations.reduce((s,v)=>s+v.amount,0n),a.total);assert.equal(r.committed,false);
 assert.equal(m.evaluatePartitionInheritance({...x,stocks:[{...x.stocks[0],weights:[0n,0n]}]}).hazard,0);
 assert.throws(()=>m.evaluatePartitionInheritance({...x,stocks:[x.stocks[0],x.stocks[0]]}));
});
test('personal union retains independent state identities',()=>{
 const x={...b,rulerId:'r',unionId:'u',institutionalDecisionRef:'d',stateIds:['a','b'],recognitions:[{stateId:'a',approved:true},{stateId:'b',approved:true}]};
 const r=m.evaluatePersonalUnion(x);assert.equal(r.preserveStateIds,true);assert.equal(r.automaticFiscalMerger,false);assert.equal(r.automaticTerritorialMerger,false);
 assert.equal(m.evaluatePersonalUnion({...x,recognitions:[x.recognitions[0],{stateId:'b',approved:false}]}).hazard,0);
});
test('union dissolution is a review, not compulsory on death',()=>{
 const x={...b,unionId:'u',successionAssessmentRef:'s',decisionRef:'d',stateIds:['a','b'],rulerDeceased:true,successionDiverges:false};
 assert.equal(m.evaluatePersonalUnionDissolution(x).automaticDissolution,false);
 assert.equal(m.evaluatePersonalUnionDissolution({...x,rulerDeceased:false}).hazard,0);
});
test('dynasty replacement does not erase state history or debt',()=>{
 const x={...b,stateId:'s',priorDynastyId:'a',nextDynastyId:'b',administrationRef:'ad',debtLedgerRef:'l',diplomaticHistoryRef:'dh',stateHistoryRef:'h',decisionRef:'d',approved:true};
 const r=m.evaluateDynastyReplacement(x);assert.equal(r.preserveStateId,true);assert.equal(r.automaticDebtCancellation,false);assert.equal(r.preserveHistoricalRecords,true);
 assert.equal(m.evaluateDynastyReplacement({...x,approved:false}).hazard,0);
});

test('local reunification reuses SM11 identity and gates, permits symbolic former dynasty',()=>{
 const x={...b,localCoalitionRef:'c',centralInstitutionRef:'i',formerDynastyRef:'f',reorganizationRef:'r',localConditionsMet:true,routeRef:'route',historicalAffinityRef:'h',currentSupportRef:'s',institutionalDecisionRef:'d',lineageRef:'l',fiscalAssessmentRef:'fiscal',predecessorIds:['a','b'],historicalStateId:'old',resultId:'old',mode:'restore',regimeMode:'new',accepted:true,institutionalConditionsMet:true,costs:[1,2,3,4,5]};
 const r=m.evaluateLocalReunification(x);assert.equal(r.lawId,'WL-SM11-REUNIFICATION-REVIEW');assert.equal(r.cost,15);assert.equal(r.symbolicFormerDynastyPossible,true);assert.equal(r.automaticFormerDynastyRestoration,false);
 const denied=m.evaluateLocalReunification({...x,localConditionsMet:false});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);assert.deepEqual(denied.identity.effects,[]);
});
