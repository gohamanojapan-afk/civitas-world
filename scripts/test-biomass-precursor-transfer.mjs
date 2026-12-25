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
console.log({count,max});
