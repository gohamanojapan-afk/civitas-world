import {glutamateOxidationStep} from '../engine/src/models/dawn-lab-glutamate-oxidation.mjs';
const totals=s=>{const a=s.organicN/.014007,b=s.nh3N/.014007,w=s.water/.0180154;return [a*5*.012011+s.co2C,(9*a+3*b+2*w)*.001008,(4*a+2*s.co2C/.012011+w)*.0159994+s.oxygen,s.organicN+s.nh3N]};
let max=0,count=0;
for(const organicN of [0,.014007,.1,1])for(const oxygen of [0,.01,1,10])for(const demandMol of [0,.1,1,100])for(const water of [0,1,10]){
 const s={organicN,oxygen,water,co2C:1,nh3N:.02,acidEqMol:-1,biomassOrganicN:1},x=glutamateOxidationStep(s,{demandMol}),a=totals(s),b=totals(x.state);
 const q=Math.min(demandMol,organicN/.014007,oxygen/(4.5*.0319988));
 for(const k of ['organicN','oxygen','water','co2C','nh3N'])if(!Number.isFinite(x.state[k])||x.state[k]<0)throw Error('nonnegative');
 for(let i=0;i<4;i++)max=Math.max(max,Math.abs(a[i]-b[i]));
 if(Math.abs(x.extentMol-q)>1e-10||Math.abs(x.waterProduced-q*3*.0180154)>1e-10||max>1e-10||x.state.acidEqMol!==s.acidEqMol||x.state.biomassOrganicN!==s.biomassOrganicN)throw Error('balance');
 count++;
}
console.log(JSON.stringify({count,max}));
