import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-query.mjs';
const records=[{subjectId:'s',metricId:'m',unit:'u',at:2,value:5,evidenceId:'e'},{subjectId:'s',metricId:'m',unit:'u',at:1,value:3,evidenceId:'f'}];
test('series ordered by time',()=>assert.deepEqual(m.queryHistoricalSeries({records,subjectId:'s',metricId:'m',unit:'u'}).records.map(r=>r.at),[1,2]));
test('search filters region and severity',()=>assert.deepEqual(m.searchHistory({events:[{eventId:'e',at:1,regionIds:['r'],severity:80}],regionId:'r',minimumSeverity:70}).matches,['e']));
test('export filters subject and retains actual event',()=>{const e={eventId:'e',at:1,availableAt:1,perspectives:[],recordedText:'record',eraId:'a',subjectIds:['s']};const r=m.exportHistoria({kind:'state',subjectId:'s',revisionId:'r',perspective:'omniscient',asOf:2,events:[e,{...e,eventId:'f',subjectIds:['t']}]});assert.equal(JSON.parse(r.content).chapters[0].entries.length,1)});
test('record comparison respects unit',()=>assert.equal(m.compareRecordValues({records:[...records,{...records[0],unit:'other'}],metricId:'m',unit:'u'}).records.length,2));
test('lineage retains evidence',()=>assert.equal(m.describeHistoricalLineage({kind:'dynasty',from:'a',to:'b',evidenceId:'e'}).permanent,true));
