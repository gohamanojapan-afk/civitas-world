import {symbioticExchange} from './dawn-lab-symbiotic-exchange.mjs';
// Phenomenological marginal valuations, not an evolved negotiation mechanism.
export function dynamicSymbioticExchange(s,{dt,rate=.2,cost=8,plantCN=20,carbonHalf=.01,nitrogenHalf=.001,reserveHalf=.01,markup=4}){
 const p=s.plant,r=s.resources;
 if(![dt,rate,cost,plantCN,carbonHalf,nitrogenHalf,reserveHalf,markup,p.reserveC,p.carbon,p.nitrogen,r.labileC,r.ammonium].every(v=>Number.isFinite(v)&&v>=0)||![cost,plantCN,carbonHalf,nitrogenHalf,reserveHalf].every(v=>v>0))throw RangeError('dynamic exchange inputs');
 const deficit=Math.max(0,(p.carbon+p.reserveC)/plantCN-p.nitrogen);
 const bid=plantCN*deficit/(deficit+nitrogenHalf)*nitrogenHalf/(nitrogenHalf+r.ammonium)*p.reserveC/(p.reserveC+reserveHalf);
 const ask=cost+markup*r.labileC/(r.labileC+carbonHalf);
 const price=bid>ask?(bid+ask)/2:0;
 return {...symbioticExchange(s,{dt,rate,cost,plantCN,price}),bid,ask,price};
}
