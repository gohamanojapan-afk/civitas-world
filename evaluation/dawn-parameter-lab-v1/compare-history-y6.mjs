import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {realCapillary} from './real-capillary-wet-resume.mjs';
const dir=new URL('.',import.meta.url);
const out=resolve(process.argv[2]??'history-y6-output');
mkdirSync(out,{recursive:true});
const arms={};
let reference;
for(const name of ['normal','wet']){
 const cp=JSON.parse(readFileSync(new URL(name+'-history-y4-checkpoint.json',dir),'utf8'));
 const [rate,mult,wetYears,rows,links]=JSON.parse(cp.config);
 if(cp.year!==4||rows.length!==457||new Set(rows.map(x=>x.id)).size!==457)throw Error('invalid checkpoint');
 const shared=JSON.stringify([rate,rows,links]);
 if(reference!==undefined&&shared!==reference)throw Error('unmatched geography or rate');
 reference=shared;
 const result=realCapillary(rows,links,rate,mult,wetYears,6,cp);
 if(result.err>.1||result.annual.length!==2||result.annual.some((a,i)=>a.year!==5+i))throw Error('invalid continuation');
 writeFileSync(resolve(out,name+'-history-y6-checkpoint.json'),JSON.stringify(result.checkpoint));
 arms[name]=result.annual;
}
const comparison=arms.wet.map((w,i)=>{
 const n=arms.normal[i], byId=new Map(n.tiles.map(t=>[t.id,t]));
 const tiles=w.tiles.map(t=>{const b=byId.get(t.id);if(!b)throw Error('missing tile');return {id:t.id,groundDifference:t.ground-b.ground,soilDifference:t.soil-b.soil};});
 return {year:w.year,normalGround:n.ground,wetGround:w.ground,groundDifference:w.ground-n.ground,tiles};
});
writeFileSync(resolve(out,'comparison.json'),JSON.stringify({arms,comparison}));
console.log(JSON.stringify(comparison.map(({tiles,...summary})=>summary),null,2));
