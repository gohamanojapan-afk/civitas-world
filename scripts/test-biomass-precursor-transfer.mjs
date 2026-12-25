import {biomassPrecursorTransferStep} from '../engine/src/models/dawn-lab-biomass-precursor-transfer.mjs';
const nitrogen=.014007;
let count=0,max=0;
const check=(a,b)=>{const d=Math.abs(a-b);max=Math.max(max,d);if(!(d<=1e-10))throw Error('residual '+d)};
for(const n of [0,.1,1,10])for(const p of [0,.1,1,10])for(const w of [0,.1,1,10])for(const demandMol of [0,.1,1,10]){
 const s={organicN:n*nitrogen,biomassOrganicN:.02,phosphateP:p*.003,biomassAssociatedP:.01,workKJ:w*2,water:3,acidEqMol:-2,electronSupplyMol:4,protonSupplyMol:5};
 const before=JSON.stringify(s),o=biomassPrecursorTransferStep(s,{demandMol,pPerMol:.003,costKJPerMol:2}),t=o.state;
 check(o.extentMol,Math.min(n,p,w,demandMol));
 for(const k of [1,5,9,4])check(k*(s.organicN+s.biomassOrganicN-t.organicN-t.biomassOrganicN)/nitrogen,0);
 check((s.phosphateP+s.biomassAssociatedP-t.phosphateP-t.biomassAssociatedP)/.030974,0);
 check(s.workKJ-t.workKJ-o.workUsedKJ,0);
 for(const k of ['water','acidEqMol','electronSupplyMol','protonSupplyMol'])check(s[k],t[k]);
 if(JSON.stringify(s)!==before||Object.entries(t).some(([k,v])=>k!=='acidEqMol'&&v<0))throw Error('mutation or negative');
 count++;
}
const s={organicN:.014007,biomassOrganicN:0,phosphateP:.003,biomassAssociatedP:0,workKJ:2};
const opts={demandMol:1,pPerMol:.003,costKJPerMol:2};
let invalid=0;
for(const k of Object.keys(s))for(const v of [-1,NaN,Infinity,undefined]){
 let rejected=false;try{biomassPrecursorTransferStep({...s,[k]:v},opts)}catch(e){rejected=e instanceof RangeError}if(!rejected)throw Error('invalid stock '+k);invalid++;
}
for(const k of Object.keys(opts))for(const v of [-1,NaN,Infinity]){
 let rejected=false;try{biomassPrecursorTransferStep(s,{...opts,[k]:v})}catch(e){rejected=e instanceof RangeError}if(!rejected)throw Error('invalid option '+k);invalid++;
}
for(const k of ['pPerMol','costKJPerMol']){let rejected=false;try{biomassPrecursorTransferStep(s,{...opts,[k]:0})}catch(e){rejected=e instanceof RangeError}if(!rejected)throw Error('zero cost');invalid++;}
const o=biomassPrecursorTransferStep(s,opts);
check(o.organicCarbonTransferred,5*.012011);
check(o.state.biomassOrganicN,s.organicN);
check(o.state.biomassAssociatedP,s.phosphateP);
// Intact phosphate: same species on both sides, test representative charge states.
for(const z of [-1,-2,-3])check(z*(s.phosphateP+s.biomassAssociatedP-o.state.phosphateP-o.state.biomassAssociatedP)/.030973762,0);
const nullResult=biomassPrecursorTransferStep(s,{...opts,demandMol:0});
if(JSON.stringify(nullResult.state)!==JSON.stringify(s))throw Error('null changed state');
console.log({count,invalid,max});
