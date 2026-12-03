import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-publication.mjs';
const e={eventId:'e',at:1,availableAt:3,perspectives:['contemporary'],recordedText:'Recorded event',eraId:'a'};
test('contemporary cannot see later discovery',()=>assert.equal(m.buildHistoria({perspective:'contemporary',asOf:2,events:[e]}).chapters.length,0));
test('omniscient uses recorded text only',()=>{const r=m.buildHistoria({perspective:'omniscient',asOf:2,events:[e]});assert.equal(r.chapters[0].entries[0].text,e.recordedText);assert.equal(r.externalAIRequired,false)});
test('future event excluded',()=>assert.equal(m.buildHistoria({perspective:'omniscient',asOf:0,events:[e]}).chapters.length,0));
test('record updates only on improvement',()=>{const x={metricId:'pop',unit:'people',subjectId:'s',evidenceId:'e',at:2,value:10,prior:{metricId:'pop',unit:'people',value:10}};assert.equal(m.proposeWorldRecord(x).effects.length,0);assert.equal(m.proposeWorldRecord({...x,value:11}).effects.length,1)});
test('extinct subject searchable',()=>assert.equal(m.searchHistoricalEncyclopedia({query:'kingdom',entries:[{subjectId:'s',name:'Old Kingdom',kind:'state',status:'extinct',relatedIds:['p','p']}]}).matches[0].relatedIds.length,1));
