// C and N are elemental masses. Plant carbon reserve is already photosynthesized.
export function symbioticExchange(s,{dt,rate=.2,price=12,cost=8,plantCN=20,microbeCN=10}){
 const r=s.resources,b=s.guilds.fixer.active,p=s.plant;
 if(![dt,rate,price,cost,plantCN,microbeCN,b,p.reserveC,p.carbon,p.nitrogen,r.n2,r.oxygen,r.labileC,r.co2].every(x=>Number.isFinite(x)&&x>=0)||!cost||!plantCN||!microbeCN)throw RangeError('exchange inputs');
 // Plant values nitrogen only up to the deficit for its existing carbon reserve.
 const deficit=Math.max(0,(p.carbon+p.reserveC)/plantCN-p.nitrogen);
 // Price must cover respiratory cost, yet leave plant enough carbon to use the N.
 const cap=price>cost&&price<plantCN?Math.min(rate*b*dt*r.oxygen/(.001+r.oxygen)*.01/(.01+r.oxygen),r.n2,r.oxygen/(cost*32/12),p.reserveC/price,deficit/(1+price/plantCN)):0;
 const n=cap,c=price*n,resp=cost*n;
 return {state:{...s,plant:{...p,reserveC:p.reserveC-c,nitrogen:p.nitrogen+n},resources:{...r,n2:r.n2-n,oxygen:Math.max(0,r.oxygen-resp*32/12),co2:r.co2+resp,labileC:r.labileC+c-resp}},nitrogen:n,carbon:c,netMicrobialCarbon:c-resp};
}
