import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-storage.mjs';
test('permanent cache cannot be evicted',()=>assert.equal(m.proposeStorageRelief({layer:'CACHE',regenerable:true,permanent:true,recordId:'r'}).deletePermanent,false));
test('regenerable cache eviction',()=>assert.deepEqual(m.proposeStorageRelief({layer:'CACHE',regenerable:true,permanent:false,recordId:'r'}).effects,['propose-cache-eviction']));
test('branch distinct from parent',()=>{const x={parentWorldId:'a',childWorldId:'b',at:500,checkpointId:'c'};assert.equal(m.proposeHistoryBranch(x).overwriteParent,false);assert.throws(()=>m.proposeHistoryBranch({...x,childWorldId:'a'}))});
test('replay manifest not verification',()=>assert.equal(m.describeReplayManifest({initialStateRef:'s',seed:'1',modelVersion:'v',coefficientRef:'c',interventions:[]}).verified,false));
test('intervention explicit origin',()=>assert.equal(m.describeIntervention({worldId:'w',interventionId:'i',at:1,payloadRef:'p'}).origin,'god-intervention'));
test('digest comparison not engine verification',()=>{assert.equal(m.compareReplayDigests({sequentialDigest:'a',batchDigest:'b'}).digestsMatch,false);assert.equal(m.compareReplayDigests({sequentialDigest:'a',batchDigest:'a'}).engineVerified,false)});
