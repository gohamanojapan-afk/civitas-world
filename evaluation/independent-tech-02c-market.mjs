// TECH-02c: actual 457-tile checkpoint / archived static two-good market regression.
// Run: node evaluation/independent-tech-02c-market.mjs
// 100 geometric bisections as in TRADE-03d; no time evolution, migration or industrial trading.
// Budget: expected <1s, check at 1.5s, hard stop 2s.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const input=JSON.parse(fs.readFileSync(new URL('./independent-trade-03b-resume2.json',import.meta.url)));
const archived=JSON.parse(fs.readFileSync(new URL('./independent-trade-03d.json',import.meta.url)));
const start=performance.now(), sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const old=input.rows.map(x=>({...x,I:x.ic*x.N,Q:x.N*x.L/(1+x.N/100),B:x.s0+.4*x.U/(x.U+2*x.N||1)}));
const tech=input.rows.map(x=>({...x,I:x.ic*(x.N*(1+0)),Q:x.N*x.L/(1+x.N/100),B:x.s0+.4*x.U/(x.U+2*x.N||1)}));
function clear(rows){
 const active=rows.filter(x=>x.N>=1);
 const demand=(x,p)=>{const w=x.F+p*x.Q,c=.2*x.N;return Math.max(0,Math.min(w/p,Math.sqrt(.2*c*(w+p*c)/(p*(x.B+.2)))-c));};
 const residual=p=>sum(active,x=>demand(x,p)-x.Q);
 let lo=1e-8,hi=1e8;
 assert(residual(lo)>=0&&residual(hi)<=0);
 for(let i=0;i<100;i++){if(performance.now()-start>2000)throw Error('budget');let p=Math.sqrt(lo*hi);if(residual(p)>0)lo=p;else hi=p;}
 const p=Math.sqrt(lo*hi);
 const output=rows.map(x=>{const q=x.N>=1?demand(x,p):x.Q;const f=x.N>=1?x.F+p*(x.Q-q):x.F;const K=(f)*(x.B+.2*q/(q+.2*x.N||1));const K0=x.F*(x.B+.2*x.Q/(x.Q+.2*x.N||1));return {...x,q,f,K,K0};});
 const a=output.filter(x=>x.N>=1);
 return {p,output,active:a.length,K0:sum(a,x=>x.K0),K:sum(a,x=>x.K),Fres:sum(a,x=>x.f-x.F),Qres:sum(a,x=>x.q-x.Q),minGain:Math.min(...a.map(x=>x.K-x.K0)),foodImporters:a.filter(x=>x.f>x.F).length};
}
const a=clear(old), b=clear(tech), err=(x,y)=>Math.abs(x-y)/Math.max(1,Math.abs(y));
let neutral=err(a.p,b.p), historical=err(b.p,archived.result.p);
for(let i=0;i<a.output.length;i++){for(const k of ['I','Q','B','f','q','K','K0']){assert(Number.isFinite(b.output[i][k])&&b.output[i][k]>=0);neutral=Math.max(neutral,err(b.output[i][k],a.output[i][k]));}}
const byId=new Map(b.output.map(x=>[x.id,x]));
assert.equal(archived.rows.length,b.active);
for(const x of archived.rows){const y=byId.get(x.id);assert(y&&y.N>=1);for(const k of ['N','F','Q','B','f','q','K','K0']) historical=Math.max(historical,err(y[k],x[k]));}
for(const k of ['K','K0']) historical=Math.max(historical,err(b[k],archived.result[k]));
assert.equal(b.active,archived.result.active);assert.equal(b.foodImporters,archived.result.foodImporters);
assert(neutral<1e-10&&historical<1e-8&&Math.abs(b.Fres)<1e-7&&Math.abs(b.Qres)<1e-7&&b.minGain>=-1e-10);
const {output,...stat}=b;console.log(JSON.stringify({tiles:old.length,...stat,neutral,historical,elapsedMs:performance.now()-start,pass:true}));

// Executed locally (Node): {"tiles":457,"p":0.45779958272826327,"active":363,"K0":12055.978979607358,"K":12130.789032231098,"Fres":1.1546319456101628e-13,"Qres":-1.8207657603852567e-13,"minGain":4.2325112303842616e-9,"foodImporters":225,"neutral":0,"historical":3.130154335848663e-16,"elapsedMs":37.303566000000004,"pass":true}
// TECH-02b existing push CI 52188322152/52188322131/52188322080/52188322072 all passed.
// Historical reference: TRADE-03d archived static market, not TRADE-04e-3 one-year dynamics.
// Original dynamic executable not archived; migration/investment-integrated regression remains open.
// TECH-02c static gate passed; dynamic gate deferred pending source recovery, not claimed passed.
// TECH-03 may proceed independently on fixed terrain; technology initial/growth parameters provisional.
// No core, formal roadmap, frozen controls or Pages changes. 
