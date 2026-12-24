// Equal-area tiles; carbon-equivalent energy, fixed body N/P ratios.
export function survivalChoice(stay,travel,destination,duration,horizon){
 if(duration>horizon)return 0;
 return Math.max(0,Math.exp(-travel*duration-destination*(horizon-duration))-Math.exp(-stay*horizon));
}
// Food surplus must already be earmarked in reserve by consumerBudget.
export function depart(tiles,transit,i,j,g,dt,{stay,travel,destination,duration=.1,horizon=1,rate=2,cost=.1,catabolism=.3,known=true,prior=1}){
 const s=tiles[i],a=s[g],adv=survivalChoice(stay,travel,known?destination:prior,duration,horizon);
 const fraction=-Math.expm1(-rate*adv*dt),b=a.body*fraction,e=a.reserve*fraction;
 if(!(b>0))return 0;
 const q=cost*b,fromReserve=Math.min(e,q),fromBody=q-fromReserve;
 if(fromBody>b*catabolism||fromBody>=b)return 0;
 a.body-=b;a.reserve-=e;
 s.mineral[0]+=q;s.mineral[1]+=.1*fromBody;s.mineral[2]+=.01*fromBody;
 transit.push({i,j,g,body:b-fromBody,reserve:e-fromReserve,remaining:duration,travel});
 return b;
}
export function advance(tiles,transit,dt){
 let dead=0,arrived=0;
 for(let k=transit.length-1;k>=0;k--){
 const p=transit[k],t=Math.min(dt,p.remaining),f=-Math.expm1(-p.travel*t),b=p.body*f,e=p.reserve*f;
 // Provisional edge mortality deposited at origin; no explicit edge geography yet.
 const c=tiles[p.i].carcass;c[0]+=b+e;c[1]+=.1*b;c[2]+=.01*b;
 p.body-=b;p.reserve-=e;dead+=b;p.remaining-=t;
 if(p.remaining<=1e-14){const a=tiles[p.j][p.g];a.body+=p.body;a.reserve+=p.reserve;arrived+=p.body;transit.splice(k,1);}
 }
 return {dead,arrived};
}
export function transitTotals(transit){return transit.reduce((a,p)=>[a[0]+p.body+p.reserve,a[1]+.1*p.body,a[2]+.01*p.body],[0,0,0]);}
