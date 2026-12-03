import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validateHistoricalGraph,uniqueMigrants,historicalAxisChanges,historicalRecordImproved} from '../src/models/sm18.mjs'
test('explicit causal graph permits convergent paths',()=>{const events=[{id:'a',time:0},{id:'b',time:1},{id:'c',time:2}];assert.deepEqual(validateHistoricalGraph(events,[{from:'a',to:'b',kind:'direct'},{from:'b',to:'c',kind:'promoting'},{from:'a',to:'c',kind:'background'}]),['a','b','c']);assert.throws(()=>validateHistoricalGraph(events,[{from:'c',to:'a',kind:'direct'}]))})
test('same-time cycle rejected',()=>assert.throws(()=>validateHistoricalGraph([{id:'a',time:0},{id:'b',time:0}],[{from:'a',to:'b',kind:'direct'},{from:'b',to:'a',kind:'direct'}])))
test('repeat migration counted once',()=>assert.equal(uniqueMigrants(['a','b','a']),2))
test('signed historical change',()=>assert.deepEqual(historicalAxisChanges([1,3],[2,1]),[1,-2]))
test('strict record update',()=>{assert.equal(historicalRecordImproved(null,0,'max'),true);assert.equal(historicalRecordImproved(10,10,'max'),false);assert.equal(historicalRecordImproved(10,9,'min'),true)})
