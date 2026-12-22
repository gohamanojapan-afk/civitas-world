import test from 'node:test';
import assert from 'node:assert/strict';
import {herbivoreStep} from '../src/models/dawn-lab-herbivore.mjs';
const s={grass:100,dryGrass:100,leaf:100,animals:.1,mineral:0,wasteN:0};
test('bounded consumption and nitrogen conservation',()=>{for(const animals of [0,.001,.1,100]){const r=herbivoreStep({...s,animals},{},.25);assert.ok(Math.abs(r.nResidual)<1e-10);assert.ok(Object.values(r.state).every(x=>x>=0));assert.ok(r.eaten.every(x=>x<=100));}});
test('starvation without food and no spontaneous animals',()=>{const r=herbivoreStep({...s,grass:0,dryGrass:0,leaf:0},{},1);assert.equal(r.births,0);assert.ok(r.state.animals<s.animals);assert.equal(herbivoreStep({...s,animals:0},{},1).state.animals,0);});
test('diet quality and preference',()=>{const a=herbivoreStep({...s,dryGrass:0,leaf:0},{},.25),b=herbivoreStep({...s,grass:0,leaf:0},{},.25);assert.ok(a.nutrition>b.nutrition);assert.ok(a.births>b.births);});

test('quality selection and density-limited access preserve nitrogen',()=>{
 const a=herbivoreStep(s,{selection:'quality'},.25);
 const b=herbivoreStep(s,{selection:'quality',searchHalfSaturation:50},.25);
 const c=herbivoreStep(s,{},.25);
 assert.equal(a.nutrition,1);assert.ok(a.nutrition>c.nutrition);assert.ok(b.nutrition<a.nutrition);
 for(const r of [a,b,c])assert.ok(Math.abs(r.nResidual)<1e-10);
});
