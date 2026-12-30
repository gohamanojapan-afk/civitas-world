import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
function power(base){const sum=a=>a.reduce((s,v)=>s+v,0),tiles=base.tiles.map(t=>{const E=t.F+t.demand>0?t.N*Math.abs(t.F-t.demand)/(t.F+t.demand):0,M=t.I+t.demand>0?t.I/(t.I+t.demand):0;return {...t,E,M,A:E*t.S*M,Df:t.N*t.S*M}});if(tiles.length!==91||tiles.some(t=>![t.E,t.M,t.A,t.Df].every(v=>Number.isFinite(v)&&v>=0)||t.E>t.N||t.M>1||t.A>t.Df+1e-10||t.Df>t.N)||sum(tiles.map(t=>t.N))!==base.populationStats.total)throw Error("invariant");return {...base,tiles,powerStats:Object.fromEntries(["E","M","A","Df"].map(k=>{const v=tiles.map(t=>t[k]);return [k,{total:sum(v),min:Math.min(...v),max:Math.max(...v),mean:sum(v)/91}]}))}}
const base=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./production.mjs',import.meta.url))],{encoding:'utf8',timeout:6000}));
console.log(JSON.stringify(power(base),null,2));
