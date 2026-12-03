import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-legacy-conditions.mjs';
const x={subjectId:'s',evidenceId:'e',population:100,coveredPopulation:90,continuousYears:10};
test('ideology and religion require duration',()=>{for(const kind of ['ideology','religion']){assert.equal(m.evaluateLegacyCandidate({...x,kind}).provisionalConditionMet,true);assert.equal(m.evaluateLegacyCandidate({...x,kind,continuousYears:9}).provisionalConditionMet,false)}});
test('politics and empire source thresholds',()=>{assert.equal(m.evaluateLegacyCandidate({...x,kind:'politics',coveredPopulation:89}).provisionalConditionMet,false);assert.equal(m.evaluateLegacyCandidate({...x,kind:'empire',coveredPopulation:50}).provisionalConditionMet,true)});
test('peace boundary',()=>{assert.equal(m.evaluateLegacyCandidate({...x,kind:'peace',warFreeYears:99}).provisionalConditionMet,false);assert.equal(m.evaluateLegacyCandidate({...x,kind:'peace',warFreeYears:100}).automaticEstablishment,false)});
test('migration deduplicates',()=>{assert.equal(m.evaluateLegacyCandidate({...x,kind:'migration',windowYears:20,personIds:Array(10).fill('p')}).provisionalConditionMet,false)});
test('tragedy requires assessment',()=>assert.equal(m.describeLegacyTragedy({eventId:'e',kind:'war',evidenceId:'r'}).historicalAssessmentRequired,true));
test('no fixed kind limit',()=>assert.equal(m.describeLegacyDefinition({kindId:'k',group:'g',conditionRef:'c'}).fixedKindLimit,false));
