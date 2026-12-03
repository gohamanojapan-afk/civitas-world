import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-evaluation.mjs';
test('news thresholds',()=>{for(const [s,t] of [[0,'history-log'],[29.9,'history-log'],[30,'ordinary'],[60,'major'],[80,'breaking'],[90,'world-breaking'],[100,'world-breaking']])assert.equal(m.classifyNews({eventId:'e',assessedScore:s}).tier,t)});
test('invalid scores rejected',()=>assert.throws(()=>m.classifyNews({eventId:'e',assessedScore:101})));
test('low news retains event',()=>assert.equal(m.classifyNews({eventId:'e',assessedScore:0}).retainEvent,true));
test('news scope independent',()=>{const x={eventId:'e',scopeId:'r',scope:'region',axes:Object.fromEntries(m.newsAxes.map(k=>[k,10])),assessedScore:90};assert.equal(m.describeNewsAssessment(x).assessedScore,90);assert.throws(()=>m.describeNewsAssessment({...x,scope:'invalid'}))});
test('historical score independent of initial severity',()=>{const x={eventId:'e',axes:Object.fromEntries(m.importanceAxes.map(k=>[k,10])),historicalScore:80};assert.equal(m.describeHistoricalImportance(x).historicalScore,80);assert.equal(m.describeHistoricalImportance(x).automaticAgeIncrease,false)});
test('perspective retains evaluator',()=>assert.equal(m.describeHistoricalPerspective({eventId:'e',evaluatorId:'p',kind:'historian',at:100,evaluationId:'v'}).evaluatorId,'p'));
