import {geometry} from './road-layer.mjs';
import {generate} from './road-network.mjs';
import {experiment} from './road-return.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const g=geometry(),p=generate(),centers=[9,0,2,7,11,16,18],results=[];
const total=(s,k,j=0)=>s.parents.reduce((a,p)=>a+p[k][j],0);
for(const center of centers){const a=p.nodes[center],dry=p.nodes.flatMap((n,i)=>Math.max(Math.abs(n.q-a.q),Math.abs(n.r-a.r),Math.abs(n.q+n.r-a.q-a.r))<=1?[i]:[]);
for(const mode of ['none','C','F']){const x=experiment(g,{mode,years:20,dt:.125,waterAt:(t,i)=>t>=5&&t<10&&dry.includes(i)?0:10});results.push({center,dry,...x});}}
for(let i=0;i<results.length;i+=3)for(let j=1;j<3;j++)assert.deepEqual(results[i].series[0],results[i+j].series[0]);
const summary=results.map(x=>{const s=x.series.at(-1),pre=x.series[5],end=x.series[10];return {center:x.center,mode:x.mode,dry:x.dry,max:x.max,ms:x.ms,flow:s.flow,plant:total(s,'plant'),body:[0,1,2].map(j=>total(s,'body',j)),recoveryYear:x.series.slice(10).find(v=>total(v,'plant')>=total(pre,'plant'))?.year??null,droughtPlant:total(end,'plant')};});
console.log(JSON.stringify(summary));writeFileSync('road-return-drought.json',JSON.stringify({summary,results}));
const maps=results.map(x=>'<h3>'+x.center+' / '+x.mode+' (dry: '+x.dry.join(',')+')</h3><svg viewBox="0 0 300 210" width="300">'+g.edges.filter(e=>g.roads[x.mode].has(g.key(e))).map(e=>{const a=g.nodes[e.u],b=g.nodes[e.v];return '<line x1="'+(150+a.x*4)+'" y1="'+(105+a.y*4)+'" x2="'+(150+b.x*4)+'" y2="'+(105+b.y*4)+'" stroke="#555"/>';}).join('')+p.nodes.map((n,i)=>{const v=x.series[10].parents[i].plant[0];return '<circle cx="'+(150+n.x*4)+'" cy="'+(105+n.y*4)+'" r="'+Math.min(14,3+v)+'" fill="'+(x.dry.includes(i)?'#c87b32':'#378a55')+'" opacity=".7"><title>tile '+i+' plant C '+v+'</title></circle>';}).join('')+'</svg>').join('');
writeFileSync('road-return-drought.html','<!doctype html><meta charset="utf-8"><title>Road drought comparison</title><h1>Year 10 vegetation C</h1><p>Orange: drought; circle size: vegetation C; lines: roads. Boundary neighborhoods are clipped.</p>'+maps);
