import {geometry} from './road-layer.mjs';
import {initialGuilds,guildTotals,react} from './road-guild.mjs';
import {renew} from './road-renew.mjs';
import {autonomous,metabolism} from './road-choice.mjs';
const guilds=['animals','predators','scavengers'];
export function experiment(g,{mode='none',years=10,dt=.25,local=null,waterAt=()=>10}={}){
 if(!g.roads[mode]||!Number.isInteger(years)||years<1||!Number.isInteger(1/dt)||dt<=0|| (local!==null&&(!Number.isInteger(local)||local<0||local>=19)))throw Error('invalid configuration');
 const s=initialGuilds(g),start=performance.now(),series=[],flow={cost:0,on:0,off:0};let max=0,warned=false;
 if(local!==null){s.parents.forEach((p,i)=>{if(i!==local){p.plant.fill(0);p.soil.fill(0);p.water=0;}});g.nodes.forEach((n,i)=>{if(n.parent!==local)for(const k of guilds){s[k][i].body.fill(0);s[k][i].reserve.fill(0);}});}
 const initial=guildTotals(s);
 function water(t){s.parents.forEach((p,i)=>{p.water=local!==null&&i!==local?0:waterAt(t,i);if(!Number.isFinite(p.water)||p.water<0)throw Error('water forcing');});}
 function snap(year){const parents=s.parents.map(p=>({plant:[...p.plant],soil:[...p.soil],water:p.water,body:[0,0,0],reserve:[0,0,0],carrion:[0,0,0]}));g.nodes.forEach((n,i)=>{const p=parents[n.parent];guilds.forEach((k,j)=>{p.body[j]+=s[k][i].body[0];p.reserve[j]+=s[k][i].reserve[0];p.carrion[j]+=s.carrion[i][j];});});series.push({year,parents,flow:{...flow},total:guildTotals(s)});}
 water(0);snap(0);
 for(let i=1;i<=years/dt;i++){water((i-1)*dt);renew(g,s,dt);react(g,s,dt);if(local===null){const m=autonomous(g,s,mode,dt);for(const k of guilds)for(const q of Object.keys(flow))flow[q]+=m[k][q];}metabolism(g,s,dt);
 max=Math.max(max,...guildTotals(s).map((x,j)=>Math.abs(x-initial[j])));
 const values=[...s.parents.flatMap(p=>[...p.plant,...p.soil,p.water]),...s.carrion.flat(),...guilds.flatMap(k=>s[k].flatMap(a=>[...a.body,...a.reserve]))];
 if(max>1e-10||values.some(x=>!Number.isFinite(x)||x< -1e-12)||Object.values(flow).some(x=>!Number.isFinite(x)||x<0))throw Error('conservation/nonnegative');
 if(i%(1/dt)===0)snap(i*dt);
 const ms=performance.now()-start;if(ms>3000&&!warned){warned=true;console.error(JSON.stringify({mode,local,step:i,max,ms,heap:process.memoryUsage().heapUsed}));}if(ms>4000)throw Error('budget');
 }return {mode,local,years,dt,series,max,ms:performance.now()-start};
}
export function smoke(){const g=geometry();return [experiment(g,{years:1,local:0}),experiment(g,{years:1})].map(({mode,local,max,ms,series})=>({mode,local,max,ms,snapshots:series.length}));}
