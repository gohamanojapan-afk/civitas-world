import assert from 'node:assert/strict';
import {carbonSkeletonSynthesisStep as synth} from '../../engine/src/models/dawn-lab-carbon-skeleton-synthesis.mjs';
import {organicNitrogenAssimilationStep as assimilate} from '../../engine/src/models/dawn-lab-organic-nitrogen-assimilation.mjs';
// Deterministic single compartment, one reaction stage per call; no external material flux.
// Independent molecular coefficients (mol / kg conversion), no kinetic calibration.
// Null = demand zero, analytical extent = min of independently derived limits.
const C=.012011,N=.014007,W=.0180154,TOL=1e-10,start=performance.now();
let cases=0,maxResidualMol=0,maxWorkResidualKJ=0;
function near(a,b,kind='mol'){
 const d=Math.abs(a-b);
 if(kind==='kJ')maxWorkResidualKJ=Math.max(maxWorkResidualKJ,d);else maxResidualMol=Math.max(maxResidualMol,d);
 assert.ok(Number.isFinite(d)&&d<=TOL,kind+' residual '+d+' ('+a+' vs '+b+')');
}
function budget(){const ms=performance.now()-start;if(ms>=4500)throw Error('budget diagnostic: '+JSON.stringify({cases,maxResidualMol,maxWorkResidualKJ,ms,heapBytes:process.memoryUsage().heapUsed}));}
function nonnegative(s){for(const [k,v] of Object.entries(s))assert.ok(Number.isFinite(v)&&(k==='acidEqMol'||v>=0),k);}
function atoms(s){
 const f=s.fuelC/C,k=s.skeletonC/(5*C),d=s.co2C/C,w=s.water/W;
 const n4=(s.nh4N??0)/N,n3=(s.nh3N??0)/N,g=(s.organicN??0)/N;
 // Each neutral glutamic acid molecule is represented by its N stock; no duplicate organic C.
 return [f+5*k+d+5*g,2*f+6*k+2*w+s.protonSupplyMol+4*n4+3*n3+9*g,f+5*k+2*d+w+4*g,n4+n3+g,n4+s.protonSupplyMol-s.electronSupplyMol];
}
function closure(s,t){atoms(s).forEach((v,i)=>near(v,atoms(t)[i]));}
function check(s,o){
 const before={...s},opts={...o};Object.freeze(s);Object.freeze(o);
 const expected=Math.min(o.demand,s.fuelC/(6*C),s.water/W,s.workKJ/o.costKJPerMolSkeleton,(o.electronCapacityMol-s.electronSupplyMol)/8,(o.protonCapacityMol-s.protonSupplyMol)/8);
 const r=synth(s,o),t=r.state,q=r.extentMol;
 near(q,expected);nonnegative(t);closure(s,t);
 near((s.fuelC-t.fuelC)/C,6*q);near((t.skeletonC-s.skeletonC)/C,5*q);near((t.co2C-s.co2C)/C,q);
 near((s.water-t.water)/W,q);near((t.electronSupplyMol-s.electronSupplyMol),8*q);near(t.protonSupplyMol-s.protonSupplyMol,8*q);near(t.acidEqMol-s.acidEqMol,8*q);
 near(s.workKJ-t.workKJ,q*o.costKJPerMolSkeleton,'kJ');near(r.workUsedKJ,q*o.costKJPerMolSkeleton,'kJ');
 near(r.waterConsumed/W,q);near(r.skeletonCarbonProduced/C,5*q);near(r.co2CarbonProduced/C,q);near(r.electronProducedMol,8*q);near(r.protonProducedMol,8*q);
 assert.ok(t.electronSupplyMol<=o.electronCapacityMol&&t.protonSupplyMol<=o.protonCapacityMol);
 assert.deepEqual(s,before);assert.deepEqual(o,opts);if(expected===0)assert.deepEqual(t,s);
 cases++;budget();return r;
}
for(const fuelMol of [0,1,24])for(const waterMol of [0,.25,4])for(const workKJ of [0,.5,20])for(const eRoom of [0,2,32])for(const hRoom of [0,4,32])for(const demand of [0,.3,5])for(const acidEqMol of [-3,2]){
 const s={fuelC:fuelMol*C,skeletonC:2*5*C,co2C:C,water:waterMol*W,electronSupplyMol:1,protonSupplyMol:3,workKJ,acidEqMol};
 check(s,{demand,costKJPerMolSkeleton:2,electronCapacityMol:1+eRoom,protonCapacityMol:3+hRoom});
}
// Staged synthesis -> assimilation, each nitrogen source alone or competing.
// Independent combined atom/charge totals plus exact single debit of work, C and equivalents.
for(const n4 of [0,1,3])for(const n3 of [0,1,3])for(const work of [0,2,8])for(const demand of [0,1,3]){
 const s={fuelC:18*C,skeletonC:0,co2C:0,water:3*W,electronSupplyMol:0,protonSupplyMol:0,workKJ:work,acidEqMol:-1,nh4N:n4*N,nh3N:n3*N,organicN:N};
 const r=check(s,{demand,costKJPerMolSkeleton:2,electronCapacityMol:24,protonCapacityMol:24}),mid=r.state;
 const a=assimilate(Object.freeze(mid),{demandNH4:2,demandNH3:2,costKJPerMolN:1}),t=a.state,x=a.extentMolNH4,y=a.extentMolNH3,q=x+y;
 const expected=Math.min(mid.skeletonC/(5*C),mid.workKJ,mid.electronSupplyMol/2,Math.min(n4,2)+Math.min(n3,2));
 near(q,expected);closure(s,t);nonnegative(t);
 near((s.fuelC-t.fuelC)/C,6*r.extentMol);near(t.co2C/C,r.extentMol);near(t.skeletonC/(5*C)+q,r.extentMol);
 near((t.organicN-s.organicN)/N,q);near((s.nh4N-t.nh4N)/N,x);near((s.nh3N-t.nh3N)/N,y);
 near(t.electronSupplyMol,8*r.extentMol-2*q);near(t.protonSupplyMol,8*r.extentMol-x-2*y);
 near((t.water-s.water)/W,q-r.extentMol);near(t.acidEqMol-s.acidEqMol,8*r.extentMol-x-2*y);
 near(s.workKJ-t.workKJ,2*r.extentMol+q,'kJ');cases++;budget();
}
const s={fuelC:6*C,skeletonC:0,co2C:0,water:W,electronSupplyMol:1,protonSupplyMol:2,workKJ:2,acidEqMol:-2};
const o={demand:1,costKJPerMolSkeleton:2,electronCapacityMol:9,protonCapacityMol:10};
const saturated=check(s,o).state;assert.deepEqual(check(saturated,o).state,saturated);
for(const k of Object.keys(s))for(const v of k==='acidEqMol'?[NaN,Infinity,undefined]:[-1,NaN,Infinity,undefined]){
 assert.throws(()=>synth({...s,[k]:v},o),RangeError);cases++;
}
for(const k of Object.keys(o))for(const v of [-1,NaN,Infinity]){
 assert.throws(()=>synth(s,{...o,[k]:v}),RangeError);cases++;
}
for(const patch of [{costKJPerMolSkeleton:0},{costKJPerMolSkeleton:undefined},{electronCapacityMol:0},{protonCapacityMol:1},{electronCapacityMol:undefined},{protonCapacityMol:undefined}]){
 assert.throws(()=>synth(s,{...o,...patch}),RangeError);cases++;
}
const elapsedMs=performance.now()-start;
console.log(JSON.stringify({cases,maxResidualMol,maxWorkResidualKJ,elapsedMs,heapBytes:process.memoryUsage().heapUsed}));
assert.ok(elapsedMs<3000,'target 3s exceeded');
