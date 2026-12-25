import {coupledDonorAcceptorStep} from './dawn-lab-coupled-donor-acceptor.mjs';
import {organicNitrogenAssimilationStep} from './dawn-lab-organic-nitrogen-assimilation.mjs';
const N=.014007;
// Split species by reaction provenance, never by inferred pH.
// ammoniacalN is a transient compatibility field, not an additional stock.
export function coupledNitrogenAssimilationStep(s,{redox={},assimilation={}}={}){
 if(Object.hasOwn(s,'ammoniacalN')||![s.nh4N,s.nh3N].every(x=>Number.isFinite(x)&&x>=0))throw RangeError('explicit nitrogen species required');
 const reaction=coupledDonorAcceptorStep({...s,ammoniacalN:0},redox);
 const {ammoniacalN,...rest}=reaction.state;
 const nh4=reaction.acceptor.extents.nitrate*N,nh3=reaction.acceptor.extents.fixation*2*N;
 if(Math.abs(ammoniacalN-nh4-nh3)>1e-10*Math.max(1,ammoniacalN))throw Error('nitrogen provenance mismatch');
 const incorporated=organicNitrogenAssimilationStep({...rest,nh4N:s.nh4N+nh4,nh3N:s.nh3N+nh3},assimilation);
 return {state:incorporated.state,reaction,incorporated,producedNH4N:nh4,producedNH3N:nh3};
}
