import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const data=JSON.parse(read('../../docs/war-visual-first.html').split('const data=')[1].split(';const owner=')[0]);
const c=JSON.parse(read('../independent-war-random/fixed-candidate.json'));
const weight=d=>d<=c.d1?1:d>=c.d0?0:((c.d0-d)/(c.d0-c.d1))**c.p
function evaluate(data,c,weight){const dist=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r)),owner=data.tiles.map((_,i)=>data.territories.find(t=>t.members.includes(i))),rows=[];for(let i=0;i<data.tiles.length;i++)for(let j=0;j<data.tiles.length;j++){if(owner[i].id===owner[j].id||dist(data.tiles[i],data.tiles[j])!==1)continue;const target=data.tiles[j],A=owner[i].members.reduce((s,k)=>s+data.tiles[k].A*weight(dist(data.tiles[k],target)),0),D=target.Df+owner[j].members.filter(k=>k!==j).reduce((s,k)=>s+data.tiles[k].A*weight(dist(data.tiles[k],target)),0);if(!Number.isFinite(A)||!Number.isFinite(D)||A<0||D<=0)throw Error("invalid");rows.push({i,j,from:owner[i].id,to:owner[j].id,A,D,ratio:A/D,selected:A-c.threshold*D>c.tieTolerance})}return {rows,selected:rows.filter(x=>x.selected),populationResidual:0}}
console.log(JSON.stringify(evaluate(data,c,weight),null,2));
