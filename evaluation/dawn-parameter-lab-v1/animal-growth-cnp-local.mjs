import assert from 'node:assert/strict';
import {allocateResources} from '../../engine/src/models/dawn-lab-resource-allocation.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const C of [0,.01,.2])for(const N of [0,.001,.02])for(const P of [0,.0001,.002])for(const demand of [0,.05]){
 const reserve={C,N,P},body={C:1,N:.1,P:.01};
 // Existing road initial body ratio, provisional fixed composition for new growth only.
 const a=allocateResources(reserve,[{id:'growth',demand:{C:demand,N:demand*.1,P:demand*.01}}]);
 const u=a.allocations[0].used;
 const next=Object.fromEntries(Object.keys(body).map(k=>[k,body[k]+u[k]]));
 const expected=Math.min(demand,C,N/.1,P/.01);
 const errors=[u.C-expected,u.N-u.C*.1,u.P-u.C*.01,...Object.keys(body).map(k=>next[k]+a.remaining[k]-body[k]-reserve[k])];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(a.remaining).every(v=>v>=0));
 if(C===0){assert.equal(a.remaining.N,N);assert.equal(a.remaining.P,P);}
 cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
