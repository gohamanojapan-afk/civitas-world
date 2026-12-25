import assert from 'node:assert/strict';
import {initialGuilds,guildTotals,react} from './road-guild.mjs';
import {metabolism} from './road-choice.mjs';
import {prepareChemicalReturn} from './road-chemical-return.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const plant of [0,.1,7])for(const n of [0,.1])for(const p of [0,.01])for(const oxygen of [0,10]){
 const g={nodes:Array.from({length:7},()=>({parent:0}))};
 const s=initialGuilds(g);s.parents[0].plant=[plant,plant*n,plant*p];
 const l=s.parents.map(()=>({oxygen,co2:0,ureaN:0,phosphate:0}));
 const before=guildTotals(s),dt=1/192;
 for(let i=0;i<192;i++){
  react(g,s,dt);metabolism(g,s,dt,{returnMetabolism:prepareChemicalReturn(g,s,l,dt),stoichiometricGrowth:true});
  for(const k of ['animals','predators','scavengers'])for(const a of s[k]){
   assert.ok([...a.body,...a.reserve].every(x=>Number.isFinite(x)&&x>=-1e-12));
   assert.ok(Math.abs(a.body[1]-.1*a.body[0])<1e-9&&Math.abs(a.body[2]-.01*a.body[0])<1e-9);
  }
 }
 const after=guildTotals(s);after[0]+=l.reduce((v,x)=>v+x.co2,0);
 const errors=after.map((x,j)=>x-before[j]);for(const x of l)errors.push(x.oxygen+x.co2*32/12-oxygen);
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 cases++;
 if(performance.now()-t>6000)throw Error('budget exceeded');
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
