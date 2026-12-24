// Equal-area experimental tiles. No seeding, no minimum population.
export const guilds=['grazer','predator','scavenger'];
export function migrationScores(tiles,wet,g){
 return tiles.map((s,i)=>{const food=g==='grazer'?s.plants.p.carbon:g==='predator'?s.grazer.body+s.grazer.reserve+s.carcass[0]:s.carcass[0];return wet[i]*food/(food+.0001+s[g].body);});
}
export function migrationAllocations(tiles,edges,wet){
 const out=tiles.map(()=>({}));
 for(const g of guilds){const score=migrationScores(tiles,wet,g);
 for(const [i,j] of edges){out[i][g]=Math.max(out[i][g]??0,.5*Math.max(0,score[j]-score[i]));out[j][g]=Math.max(out[j][g]??0,.5*Math.max(0,score[i]-score[j]));}}
 return out;
}
export function migrateLocal(tiles,edges,wet,dt,{rate=1,cost=.02}={}){
 const flux=[],delta=tiles.map(()=>guilds.map(()=>[0,0])),resp=tiles.map(()=>0);
 for(const [k,g] of guilds.entries()){
  const score=migrationScores(tiles,wet,g);
  for(let i=0;i<tiles.length;i++){
   const a=tiles[i][g];if(!a.body)continue;
   const bids=edges.flatMap(([u,v])=>u===i?[v]:v===i?[u]:[]).map(j=>[j,Math.max(0,score[j]-score[i])]).filter(x=>x[1]>0);
   const sum=bids.reduce((s,x)=>s+x[1],0);if(!sum)continue;
   const fraction=Math.min(-Math.expm1(-rate*dt)*Math.min(1,sum),cost>0?(a.reserve/(a.reserve+cost*a.body))*(1-1e-12):1);
   if(!fraction)continue;
   let remaining=a.reserve,remainingBody=a.body;
   for(const [j,w] of bids){const b=Math.min(remainingBody,a.body*fraction*w/sum),c=cost*b,e=Math.min(a.reserve*fraction*w/sum,Math.max(0,remaining-c));
    if(!b||c>remaining||cost>0&&c===0)continue;
    if(c+e>remaining)continue;
    remaining-=c+e;remainingBody-=b;
    delta[i][k][0]-=b;delta[i][k][1]-=e+c;delta[j][k][0]+=b;delta[j][k][1]+=e;resp[i]+=c;flux.push({i,j,g,body:b,reserve:e,cost:c});}
  }
 }
 for(let i=0;i<tiles.length;i++){for(const [k,g] of guilds.entries()){tiles[i][g].body+=delta[i][k][0];const next=tiles[i][g].reserve+delta[i][k][1];if(next<0&&next<-Number.MIN_VALUE*4)throw Error('migration reserve debit');tiles[i][g].reserve=Math.max(0,next);}tiles[i].mineral[0]+=resp[i];}
 return flux;
}
