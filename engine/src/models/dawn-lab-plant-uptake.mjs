export function plantUptakeDemand(s,{dt,moisture=1,rate=1,halfN=.001,halfP=.0001,plantCN=20,plantCP=200}){
 const p=s.plant,r=s.resources;
 if(![dt,moisture,rate,halfN,halfP,plantCN,plantCP,p.carbon,p.reserveC,p.nitrogen,p.phosphorus,r.ammonium,r.nitrate,r.phosphate].every(v=>Number.isFinite(v)&&v>=0)||moisture>1||!halfN||!halfP||!plantCN||!plantCP)throw RangeError('uptake inputs');
 const n=r.ammonium+r.nitrate,cap=p.carbon*rate*dt*moisture;
 const N=Math.min(Math.max(0,(p.carbon+p.reserveC)/plantCN-p.nitrogen),cap/plantCN*n/(halfN+n));
 const P=Math.min(Math.max(0,(p.carbon+p.reserveC)/plantCP-p.phosphorus),cap/plantCP*r.phosphate/(halfP+r.phosphate));
 return {ammonium:n?N*r.ammonium/n:0,nitrate:n?N*r.nitrate/n:0,phosphate:P};
}
