import {symbioticExchange} from './dawn-lab-symbiotic-exchange.mjs';
// Phenomenological marginal valuations, not an evolved negotiation mechanism.
export function dynamicSymbioticExchange(s,{dt,rate=.2,cost=8,plantCN=20,carbonHalf=.01,nitrogenHalf=.001,reserveHalf=.01,markup=4,tradeWidth=0}){
 const p=s.plant,r=s.resources;
 if(![dt,rate,cost,plantCN,carbonHalf,nitrogenHalf,reserveHalf,markup,p.reserveC,p.carbon,p.nitrogen,r.labileC,r.ammonium].every(v=>Number.isFinite(v)&&v>=0)||![cost,plantCN,carbonHalf,nitrogenHalf,reserveHalf].every(v=>v>0))throw RangeError('dynamic exchange inputs');
 const deficit=Math.max(0,(p.carbon+p.reserveC)/plantCN-p.nitrogen);
 const bid=plantCN*deficit/(deficit+nitrogenHalf)*nitrogenHalf/(nitrogenHalf+r.ammonium)*p.reserveC/(p.reserveC+reserveHalf);
 const ask=cost+markup*r.labileC/(r.labileC+carbonHalf);
 if(!Number.isFinite(tradeWidth)||tradeWidth<0)throw RangeError('trade width');
 const price=bid>ask?(bid+ask)/2:0;
 const activity=tradeWidth?Math.min(1,Math.max(0,(bid-ask)/tradeWidth)):1;
 return {...symbioticExchange(s,{dt,rate:rate*activity,cost,plantCN,price}),bid,ask,price};
}
