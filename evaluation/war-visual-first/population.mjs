import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
// User-approved initial condition only, no dynamic population model change.
function population(base){const start=Date.now(),tiles=base.tiles.map(t=>({...t,N:180*t.Fmax})),sum=a=>a.reduce((x,y)=>x+y,0),total=sum(tiles.map(t=>t.N)),res=Math.abs(total-180*sum(tiles.map(t=>t.Fmax)));if(tiles.length!==91||tiles.some(t=>!Number.isFinite(t.N)||t.N<0||Math.abs(.005*t.N-.9*t.Fmax)>1e-12)||res>1e-8||Date.now()-start>2000)throw Error("population invariant");return {...base,tiles,populationStats:{total,mean:total/91,min:Math.min(...tiles.map(t=>t.N)),max:Math.max(...tiles.map(t=>t.N)),res}}}
const base=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./resources.mjs',import.meta.url))],{encoding:'utf8',timeout:12000}));
console.log(JSON.stringify(population(base),null,2));
