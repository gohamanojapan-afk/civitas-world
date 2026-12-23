import {readFileSync,writeFileSync} from 'node:fs';
import {realCapillary} from './real-capillary-wet-resume.mjs';
const dir=new URL('.',import.meta.url), path=new URL('../../docs/wet-history/index.html',dir);
let html=readFileSync(path,'utf8');
const match=html.match(/const data=(\[.*?\]);const \$=/s);
if(!match)throw Error('map data missing');
const data=JSON.parse(match[1]);
if(data.length!==457||new Set(data.map(t=>t.id)).size!==457)throw Error('map geometry');
let shared;
for(const [a,name] of ['normal','wet'].entries()){
 const cp=JSON.parse(readFileSync(new URL(name+'-history-y4-checkpoint.json',dir),'utf8'));
 const [rate,mult,wetYears,rows,links]=JSON.parse(cp.config);
 const signature=JSON.stringify([rate,rows,links]);
 if(shared!==undefined&&shared!==signature)throw Error('unmatched arms');shared=signature;
 const result=realCapillary(rows,links,rate,mult,wetYears,6);
 if(result.err>.1||result.annual.length!==6)throw Error('water budget');
 const fourth=result.annual[3].ground, expected=cp.state.reduce((s,t)=>s+t.ground,0);
 if(Math.abs(fourth-expected)>.1)throw Error('checkpoint reproduction');
 const maps=result.annual.map(y=>new Map(y.tiles.map(t=>[t.id,t])));
 for(const t of data){
  t.values[a]=maps.map(m=>{const v=m.get(t.id);if(!v||!(t.area>0))throw Error('tile join');const pair=[v.ground/(t.area*1000),v.soil];if(!pair.every(Number.isFinite))throw Error('nonfinite');return pair;});
 }
}
html=html.replace(match[1],JSON.stringify(data)).replace(/<select id="year">.*?<\/select>/s,'<select id="year">'+Array.from({length:6},(_,i)=>'<option value="'+i+'"'+(i===5?' selected':'')+'>'+(i+1)+'年目</option>').join('')+'</select>').replace('2年目は同一の現代降雨','2〜6年目は同一の現代降雨').replace('[0,1].map(y=>Math.abs(value(t,a,y,m)))','[0,1,2,3,4,5].map(y=>Math.abs(value(t,a,y,m)))');
if(!html.includes('[0,1,2,3,4,5].map(y=>Math.abs'))throw Error('scale update');
new Function(html.match(/<script>(.*)<\/script>/s)[1]);
writeFileSync(path,html);
console.log('457 tiles, six years, matched checkpoint and fixed scales verified');
