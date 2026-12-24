// Equal-area experimental tiles. No seeding, no minimum population.
export const guilds=['grazer','predator','scavenger'];
export function migrateLocal(tiles,edges,wet,dt,{rate=1,cost=.02}={}){
 const flux=[],delta=tiles.map(()=>guilds.map(()=>[0,0])),resp=tiles.map(()=>0);
 for(const [k,g] of guilds.entries()){
  const score=tiles.map((s,i)=>{const food=g==='grazer'?s.plants.p.carbon:g==='predator'?s.grazer.body+s.grazer.reserve+s.carcass[0]:s.carcass[0];return wet[i]*food/(food+.0001+s[g].body);});
  for(let i=0;i<tiles.length;i++){
   const a=tiles[i][g];if(!a.body)continue;
   const bids=edges.flatMap(([u,v])=>u===i?[v]:v===i?[u]:[]).map(j=>[j,Math.max(0,score[j]-score[i])]).filter(x=>x[1]>0);
   const sum=bids.reduce((s,x)=>s+x[1],0);if(!sum)continue;
   const fraction=Math.min(-Math.expm1(-rate*dt)*Math.min(1,sum),cost>0?a.reserve/(cost*a.body):1);
   for(const [j,w] of bids){const b=a.body*fraction*w/sum,e=a.reserve*fraction*w/sum,c=Math.min(e,cost*b);
    delta[i][k][0]-=b;delta[i][k][1]-=e;delta[j][k][0]+=b;delta[j][k][1]+=e-c;resp[i]+=c;flux.push({i,j,g,body:b,reserve:e,cost:c});}
  }
 }
 for(let i=0;i<tiles.length;i++){for(const [k,g] of guilds.entries()){tiles[i][g].body+=delta[i][k][0];tiles[i][g].reserve+=delta[i][k][1];}tiles[i].mineral[0]+=resp[i];}
 return flux;
}
