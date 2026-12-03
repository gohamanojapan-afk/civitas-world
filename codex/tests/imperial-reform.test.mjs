import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/imperial-reform.mjs';
test('overextension not automatic collapse',()=>assert.equal(m.assessOverextension({benefit:5,cost:6}).automaticCollapse,false));
test('six reform routes',()=>{for(const kind of ['federalization','autonomy','military-reduction','fiscal-reform','recognize-independence','capital-relocation'])assert.equal(m.proposeImperialReform({kind,accepted:true}).effects.length,1)});
test('hegemon may consider withdrawal',()=>assert.equal(m.assessHegemonBurden({defense:2,aid:2,currencyStability:2,infrastructure:2,orderMaintenance:2,benefit:9}).effects.length,2));
test('independence can skip stages',()=>assert.equal(m.proposeIndependenceStage({from:'autonomy-demand',to:'formal-independence',accepted:true}).effects.length,1));
test('autonomy not automatic pacification',()=>assert.equal(m.proposeIndependenceResponse({kind:'autonomy',accepted:true}).automaticPacification,false));
test('allocation conserved',()=>{const x={total:100,allocations:[{stateId:'a',amount:40},{stateId:'b',amount:60}],accepted:true};assert.equal(m.validateSuccessionAllocation(x).allocated,100);assert.throws(()=>m.validateSuccessionAllocation({...x,total:99}))});
