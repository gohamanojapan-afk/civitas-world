import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateInheritanceAllocation} from '../src/inheritance-laws.mjs';
const base={kind:'asset',successors:['a','b','c'],weights:[1n,1n,1n],total:10n,ledgerRef:'l',negotiationRef:'n',stockId:'s',conditions:[{id:'negotiated',met:true}],hazardPerYear:.2};
test('asset and debt allocations conserve exact units',()=>{
 for(const kind of ['asset','debt']){
 const r=evaluateInheritanceAllocation({...base,kind});
 assert.equal(r.allocations.reduce((s,a)=>s+a.amount,0n),10n);assert.equal(r.unallocated,0n);assert.equal(r.eligible,true);assert.equal(r.committed,false);
 assert.deepEqual(r.allocations.map(a=>a.successorId),base.successors);
 }
});
test('unallocated positive stock and rejected negotiations block proposal',()=>{
 const r=evaluateInheritanceAllocation({...base,weights:[0n,0n,0n]});assert.equal(r.unallocated,10n);assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
 const blocked=evaluateInheritanceAllocation({...base,conditions:[{id:'negotiated',met:false}]});assert.equal(blocked.hazard,0);assert.deepEqual(blocked.effects,[]);
});
test('ambiguous inheritance inputs rejected',()=>{
 assert.throws(()=>evaluateInheritanceAllocation({...base,successors:['a','a','b']}));
 assert.throws(()=>evaluateInheritanceAllocation({...base,weights:[1n]}));
 assert.throws(()=>evaluateInheritanceAllocation({...base,total:-1n}));
 assert.throws(()=>evaluateInheritanceAllocation({...base,conditions:[]}));
});
