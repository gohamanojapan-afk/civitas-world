import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-news.mjs';
test('exceptional axis flagged without invented correction',()=>{const r=m.describeNewsCorrection({eventId:'e',axisScores:[100,0,0,0,0,0],baseScore:20});assert.equal(r.exceptionalReviewRequired,true);assert.equal(r.correctedScore,null)});
test('report does not replace fact',()=>assert.equal(m.describeNewsView({eventId:'e',observerId:'o',reportId:'r',interpretation:'view'}).replaceHistoricalFact,false));
test('headline contract',()=>assert.deepEqual(m.headlineContract,{heightPx:84,layoutShiftAllowed:false}));
test('unread and tier search',()=>{const e={eventId:'e',reportId:'r',read:false,tier:'major',text:'Trade'};assert.equal(m.queryNewsHistory({entries:[e,{...e,read:true}],unreadOnly:true,tier:'major',query:'trade'}).entries.length,1)});
test('pause default off and opt in',()=>{const x={eventId:'e',qualifies:true};assert.equal(m.proposeNewsPause(x).effects.length,0);assert.equal(m.proposeNewsPause({...x,enabled:true}).effects.length,1)});
