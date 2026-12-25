import assert from 'node:assert/strict';
import {metabolism} from './road-choice.mjs';
import {prepareChemicalReturn} from './road-chemical-return.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const C of [0,.1,.2])for(const N of [0,.01,.1])for(const P of [0,.001,.01])for(const oxygen of [0,2]){
 const g={nodes:[{parent:0}]};
 const s={parents:[{soil:[0,0,0]}],animals:[{body:[1,.1,.01],reserve:[C,N,P]}],predators:[],scavengers:[],carrion:[[0,0,0]]};
 const l=[{oxygen,co2:0,ureaN:0,phosphate:0}];
 const a=metabolism(g,s,1,{returnMetabolism:prepareChemicalReturn(g,s,l,1),stoichiometricGrowth:true});
 const b=s.animals[0],sum=j=>b.body[j]+b.reserve[j]+s.carrion[0][j]+s.parents[0].soil[j];
 const errors=[sum(0)+l[0].co2-1-C,sum(1)-.1-N,sum(2)-.01-P,b.body[1]-.1*b.body[0],b.body[2]-.01*b.body[0],l[0].oxygen+l[0].co2*32/12-oxygen];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok([...b.body,...b.reserve,...s.carrion[0]].every(x=>x>=-1e-12));if(N===0||P===0||C===0)assert.equal(a.births,0);cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
