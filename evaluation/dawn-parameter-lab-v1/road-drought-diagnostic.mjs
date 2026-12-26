import {geometry} from './road-layer.mjs';
import {initialGuilds,guildTotals,react} from './road-guild.mjs';
import {renew} from './road-renew.mjs';
import {metabolism} from './road-choice.mjs';
import {experiment} from './road-return.mjs';
import assert from 'node:assert/strict';
const g=geometry(), guilds=['animals','predators','scavengers'], dt=.125, years=20, local=0;
const sum=(a)=>a.reduce((x,y)=>x+y,0), waters={wet:t=>10,dry:t=>0,recovery:t=>t>=2&&t<7?0:10};
function run(name,recycle){
 const start=performance.now(),s=initialGuilds(g),sink=[0,0,0],series=[];
 const p=s.parents[local],indices=g.nodes.flatMap((n,i)=>n.parent===local?[i]:[]);
 const gs=k=>indices.map(i=>s[k][i]);
 for(let i=0;i<19;i++)if(i!==local){s.parents[i].plant.fill(0);s.parents[i].soil.fill(0);s.parents[i].water=0}
 for(let i=0;i<g.nodes.length;i++)if(g.nodes[i].parent!==local)for(const k of guilds){s[k][i].body.fill(0);s[k][i].reserve.fill(0)}
 const initial=guildTotals(s),body=()=>guilds.map(k=>sum(gs(k).map(a=>a.body[0]))),reserve=()=>guilds.map(k=>sum(gs(k).map(a=>a.reserve[0])));
 const stat=()=>({demand:0,eaten:0,feedMin:1,need:[0,0,0],paid:[0,0,0],paidMin:[1,1,1],grow:0,returned:[0,0,0],starved:0});
 let annual=stat(),overall=stat(),max=0,minPlant=Infinity,warned=false;
 const snap=year=>series.push({year,plant:[...p.plant],soil:[...p.soil],body:body(),reserve:reserve(),carrion:[0,1,2].map(j=>sum(indices.map(i=>s.carrion[i][j]))),sink:[...sink],...annual});
 snap(0);
 for(let i=1;i<=years/dt;i++){
 p.water=waters[name]((i-1)*dt);
 const decomp=[0,1,2].map(j=>sum(indices.map(i=>s.carrion[i][j]*Math.min(1,.1*dt))));
 const grow=renew(g,s,dt);
 if(!recycle)for(let j=0;j<3;j++){p.soil[j]-=decomp[j];sink[j]+=decomp[j]}
 const demand=body()[0]*.2*dt,plantBefore=p.plant[0];
 react(g,s,dt);
 const eaten=plantBefore-p.plant[0];
 const need=guilds.map(k=>sum(gs(k).map(a=>a.body[0]*.1*dt)));
 const paid=guilds.map(k=>sum(gs(k).map(a=>Math.min(a.body[0]*.1*dt,a.reserve[0]))));
 const before=[...p.soil];
 const m=metabolism(g,s,dt);
 const returned=p.soil.map((x,j)=>x-before[j]+decomp[j]);
 if(!recycle)for(let j=0;j<3;j++){sink[j]+=p.soil[j]-before[j];p.soil[j]=before[j]}
 for(const o of [annual,overall]){
 o.demand+=demand;o.eaten+=eaten;o.feedMin=Math.min(o.feedMin,demand?eaten/demand:1);o.grow+=grow;o.starved+=m.starved;
 for(let j=0;j<3;j++){o.need[j]+=need[j];o.paid[j]+=paid[j];o.paidMin[j]=Math.min(o.paidMin[j],need[j]?paid[j]/need[j]:1);o.returned[j]+=returned[j]}
 }
 max=Math.max(max,...guildTotals(s).map((x,j)=>Math.abs(x+sink[j]-initial[j])));
 const vals=[...s.parents.flatMap(p=>[...p.plant,...p.soil,p.water]),...s.carrion.flat(),...guilds.flatMap(k=>s[k].flatMap(a=>[...a.body,...a.reserve])),...sink];
 assert(max<1e-10&&vals.every(x=>Number.isFinite(x)&&x>=-1e-12));
 minPlant=Math.min(minPlant,p.plant[0]);
 const ms=performance.now()-start;if(ms>3000&&!warned){warned=true;console.error(JSON.stringify({name,recycle,step:i,ms,max,heap:process.memoryUsage().heapUsed}));}if(ms>4000)throw Error('budget');
 if(i%8===0){snap(i*dt);annual=stat()}
 }
 if(recycle){const control=experiment(g,{years,dt,local,waterAt:waters[name]});for(const [i,v] of series.entries()){const q=control.series[i].parents[local];for(const k of ['plant','soil','body','reserve','carrion'])for(let j=0;j<3;j++)assert(Math.abs(v[k][j]-q[k][j])<1e-10,k)}}
 return {name,recycle,max,minPlant,ms:performance.now()-start,overall,series};
}
const results=Object.keys(waters).flatMap(n=>[run(n,true),run(n,false)]);
for(let i=0;i<results.length;i+=2){const a=results[i],b=results[i+1];for(let t=0;t<a.series.length;t++)for(const k of ['body','reserve'])for(let j=0;j<3;j++)assert(Math.abs(a.series[t][k][j]-b.series[t][k][j])<1e-10);}
console.log(JSON.stringify({source:'b26e0f8374e631dacb0c10b52336c46268f4e9aa',dt,years,local,results}));
