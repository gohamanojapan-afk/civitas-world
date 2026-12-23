import {rainNetworkStep} from './dawn-lab-rain-network.mjs';
export function refinedRainNetworkStep(nodes,edges,dt,maxStep=1/1536){
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(maxStep)||maxStep<=0)throw RangeError('step');
 const n=Math.ceil(dt/maxStep),h=dt/n;
 if(n>100000)throw RangeError('substeps');
 let state=nodes,tot={rain:0,landEvap:0,et:0,drain:0,runoff:0,evap:0,outlet:0,recharge:0,lateral:0,residual:0};
 for(let i=0;i<n;i++){const z=rainNetworkStep(state,edges,h);state=z.state;for(const k of Object.keys(tot))tot[k]+=z[k];}
 return {state,...tot};
}
