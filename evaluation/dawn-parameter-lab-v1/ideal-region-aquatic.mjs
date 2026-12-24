import assert from 'node:assert/strict';
import {run,errors} from './ideal-region-transport.mjs';
import {reactiveHabitat,aquaticTotals,aquaticMetabolismStep} from '../../engine/src/models/dawn-lab-aquatic-metabolism.mjs';
import {advectNetwork} from '../../engine/src/models/dawn-lab-aqueous-network.mjs';

// Known-flow return and finite-substrate local metabolism tests.
const names=['decomposer','ammonia','nitrite','denitrifier','fixer','solubilizer'];
function pulse(){
 const seed=()=>{const s=reactiveHabitat(names);s.resources.labileC=.01;s.resources.ammonium=.003;s.resources.phosphate=.001;s.guilds.decomposer.active=.001;return s;};
 const a=seed(),total=aquaticTotals(a);
 const wet=aquaticMetabolismStep(a,{dt:.1,volume:100,area:100,temp:20,kind:'lake'});
 assert.ok(wet.growth>0&&wet.death>0&&wet.consumed>0);
 assert.ok(aquaticTotals(wet.state).slice(0,3).every((v,i)=>Math.abs(v-total[i])<1e-12));
 const dry=aquaticMetabolismStep(a,{dt:.1,volume:0,area:100,temp:20,kind:'lake'});
 assert.equal(dry.growth,0);
 const empty=aquaticMetabolismStep(reactiveHabitat(names),{dt:1,volume:100,area:100,temp:20,kind:'lake'});
 assert.equal(aquaticTotals(empty.state)[3],0);
 const traces={soilDrain:[],capillaryRise:[{from:0,to:0,source:'ground',target:'soil',q:25,donorWater:100}],transfers:{lateral:[],arrivals:[],local:[],spills:[]}};
 for(const [enable,mobile] of [[false,.1],[true,0],[true,.1]]){
  const soil=[reactiveHabitat(names)],waters=[{ground:seed(),lake:reactiveHabitat(names),river:reactiveHabitat(names)}];
  const z=advectNetwork(soil,waters,reactiveHabitat(names),traces,{returnSolutes:enable,capillaryMobile:mobile});
  assert.equal(z.soil[0].resources.ammonium,enable?.003*.25:0);
  assert.equal(z.soil[0].guilds.decomposer.active,enable?.001*.25*mobile:0);
  const sum=aquaticTotals(z.soil[0]).map((v,i)=>v+aquaticTotals(z.waters[0].ground)[i]);
  assert.ok(sum.every((v,i)=>Math.abs(v-total[i])<1e-12));
 }
 console.log(JSON.stringify({pulse:'passed'}));
}
pulse();
// All arms use identical capillary water physics, and identical CNP inventories.
// 'blocked' is an artificial perfect chemical barrier only for upward flow.
const arms=[
 ['mixed','passive-blocked',false,false,.1],
 ['mixed','passive-return',false,true,.1],
 ['mixed','active-blocked',true,false,.1],
 ['mixed','active-return',true,true,.1],
 ['mixed','active-filtered',true,true,0],
 ['independent-layout','active-return',true,true,.1]
];
let initial;
for(const [scenario,arm,aquatic,returnSolutes,capillaryMobile] of arms){
 const options={years:3,capillary:true,aquatic,returnSolutes,capillaryMobile};
 const [a,b]=[96,384].map(n=>run(scenario,'both',n,true,options));
 if(initial)assert.ok(b.initialTotal.every((v,i)=>Math.abs(v-initial[i])/Math.max(1,v)<1e-12));else initial=b.initialTotal;
 for(const z of [a,b]){
  assert.ok(z.flux.capillary>0);
  if(!returnSolutes)assert.ok(z.transported.capillary.every(v=>v===0));
  else assert.ok(z.transported.capillary[1]>0&&z.transported.capillary[2]>0);
  if(capillaryMobile===0)assert.ok(Math.abs(z.transported.capillary[3])<1e-9);
  if(aquatic)assert.ok(Object.values(z.aqFlux).reduce((v,f)=>v+f.growth,0)>0);
 }
 const fine=errors(a,b);
 const delta=b.tiles.map((t,i)=>Math.abs(t.aquatic-a.tiles[i].aquatic));
 fine.aquatic={maxAbs:Math.max(...delta),normalized:Math.max(...delta)/Math.max(1e-12,...b.tiles.map(t=>t.aquatic))};
 const gate=Object.fromEntries(Object.entries(fine).map(([k,v])=>[k,v.normalized<=.05]));
 // Accuracy is a diagnostic, not a forced ecological outcome.
 console.log(JSON.stringify({scenario,arm,fine,gate,runtimes:[a.ms,b.ms],maxWater:Math.max(a.waterError,b.waterError),maxCNP:a.maxLocal.map((v,i)=>Math.max(v,b.maxLocal[i])),fin:b}));
}
