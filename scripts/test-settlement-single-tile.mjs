import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const started=performance.now();
const html=readFileSync(new URL('../docs/settlement-single-tile.html',import.meta.url),'utf8');
const core=html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const ui=html.match(/<script id="ui">([\s\S]*?)<\/script>/)[1];
const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],{style:{}}]));
const sandbox=vm.createContext({document:{getElementById:id=>elements[id]}});
vm.runInContext(core+ui,sandbox);
const inspect=()=>JSON.parse(vm.runInContext('JSON.stringify({phase,state,initial,fixture})',sandbox));
const completed=inspect();assert.equal(completed.phase,4);elements.reset.onclick();for(let i=0;i<3;i++)elements.next.onclick();
const x=inspect(),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} != ${b}`);
assert.equal(x.phase,3);
near(x.state.B+x.state.L,100);near(x.state.L/x.state.B,.5);
[.5,1,.1].forEach((v,i)=>{near(x.state.D[i],v);near(x.initial.inventory[i],v);near(x.state.production[i],v);near(x.state.E[i],0);assert.ok(x.initial.capacity[i]>=x.state.production[i]);});
assert.ok(elements.goods.innerHTML.includes('0.500'));assert.equal(elements.next.disabled,false);
elements.reset.onclick();assert.equal(inspect().phase,0);assert.deepEqual(inspect().state,{});
elements.next.onclick();assert.equal(inspect().phase,1);assert.equal(inspect().state.production,undefined);
elements.next.onclick();assert.equal(inspect().phase,2);assert.equal(inspect().state.D,undefined);
elements.next.onclick();assert.deepEqual(inspect(),x);
elements.next.onclick();assert.deepEqual(inspect(),completed);elements.reset.onclick();elements.all.onclick();assert.deepEqual(inspect(),completed);
assert.deepEqual(inspect().initial.inventory,x.initial.inventory);
const cases=[];let maxResidual=0;
for(const ratio of [.5,1,1.5]){
  elements.ratio.value=String(ratio);elements.ratio.onchange();
  const y=inspect();assert.equal(y.phase,4);assert.equal(elements.next.disabled,true);
  assert.deepEqual(y.initial.capacity,x.initial.capacity);assert.deepEqual(y.state.production,x.state.production);
  for(let i=0;i<3;i++){
    const D=y.state.D[i],V=y.initial.inventory[i],C=y.state.C[i],R=y.state.Vafter[i],U=y.state.unmet[i];
    near(V,D*ratio);near(C,D*Math.min(1,ratio));near(R,D*Math.max(0,ratio-1));near(U,D*Math.max(0,1-ratio));
    assert.ok([V,C,R,U].every(v=>Number.isFinite(v)&&v>=0));
    maxResidual=Math.max(maxResidual,Math.abs(V-C-R),Math.abs(D-C-U));
  }
  assert.ok(elements.consumption.innerHTML.includes('0.000'));
  assert.ok(elements.ledger.textContent.includes('0.000'));
  elements.reset.onclick();for(let i=0;i<4;i++)elements.next.onclick();assert.deepEqual(inspect(),y);
  cases.push({ratio,inventory:y.initial.inventory,consumed:y.state.C,remaining:y.state.Vafter,unmet:y.state.unmet});
}
near(maxResidual,0);elements.ratio.value="1";elements.ratio.onchange();assert.deepEqual(inspect(),completed);
const elapsedMs=performance.now()-started;assert.ok(elapsedMs<2000,'budget exceeded');
console.log(JSON.stringify({checks:['fixed baseline and ratio','demand and production balance','nonnegative and capacity bounds','render','reset and step','all and repeatability','inventory unchanged'],populationResidual:x.state.B+x.state.L-100,maxResidual,cases,fixture:x.fixture,state:completed.state,initial:x.initial,elapsedMs},null,2));
