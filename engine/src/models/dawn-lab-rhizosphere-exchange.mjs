// Elemental stocks kg/m2. Fungal P is a separately tracked mobile reserve.
// Exchange is optional; both partners must have a positive marginal benefit.
export function rhizosphereExchange(s,{dt,rate=.2,cost=20,price=40,plantCP=200,access=1,enabled=true,reserveFloor=0}){
 const {plant:p,fungus:f,resources:r}=s;
 if(![dt,rate,cost,price,plantCP,access,p.carbon,p.reserveC,p.phosphorus,f.carbon,f.phosphorus,r.phosphate,r.co2,r.oxygen].every(v=>Number.isFinite(v)&&v>=0)||access>1||!plantCP)throw RangeError('rhizosphere inputs');
 const deficit=Math.max(0,(p.carbon+p.reserveC)/plantCP-p.phosphorus);
 const affordable=Math.max(0,p.reserveC-reserveFloor);
 const useful=Math.max(0,(p.reserveC-reserveFloor)/(price+plantCP));
 const n=enabled&&price>cost&&price<plantCP?Math.min(rate*f.carbon*dt*access,f.phosphorus,affordable/price,useful,deficit/(1+price/plantCP),r.oxygen/(cost*32/12)):0;
 const paid=price*n,resp=cost*n;
 return {state:{...s,plant:{...p,reserveC:p.reserveC-paid,phosphorus:p.phosphorus+n},fungus:{...f,carbon:f.carbon+paid-resp,phosphorus:f.phosphorus-n},resources:{...r,co2:r.co2+resp,oxygen:Math.max(0,r.oxygen-resp*32/12)}},phosphorus:n,paid,resp};
}
