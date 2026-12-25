import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {initialLocal,localTotals,prepareLocalStepper} from '../../engine/src/models/dawn-lab-local-food.mjs';
import {boundaryMove} from '../../engine/src/models/dawn-lab-boundary-movement.mjs';
const n=Number(process.env.RESOLUTION||384),dt=1/n,k=Number(process.env.GRID||4),mode=Number(process.env.MODE||0),start=performance.now(),width=69/k,D=Number(process.env.DIFFUSION||952.2),resourceBias=Number(process.env.BIAS||0),matchedBudget=process.env.MATCHED==='1',years=Number(process.env.YEARS||15),repeat=process.env.REPEAT==='1';
const base={escapeScale:.0003,refugeFraction:.5,switchScale:2,carrionHalfSaturation:.0001,scavengerHalfSaturation:1e-5,scavengerMaintenance:.3,mineralHalfSaturation:.001};
const warm=initialLocal(),step=prepareLocalStepper(dt,[.2,.6],base);
for(let i=0;i<100*n;i++){step(warm,Math.floor(i/n)%5===0&&i%n>=n/2?0:1);if(performance.now()-start>12000)throw Error('warm budget');}
const observationYears=Number(process.env.OBSERVATION_YEARS||0),resourceMemory={};
const asymmetric=process.env.ASYMMETRIC==='1',strip=process.env.STRIP==='1',rows=strip?1:k;
assert.ok(!asymmetric||!strip);
const fixedGeometry=process.env.FIXED_GEOMETRY==='1';
assert.ok(!fixedGeometry||(asymmetric&&!strip&&k%4===0));
const offset=fixedGeometry?k/4:1;
const dryFraction=j=>Math.max(0,Math.min(1,k/2-j%k+(asymmetric?(Math.floor(j/k)<k/2?offset:-offset):0)));
if(fixedGeometry){assert.equal(offset*width,17.25);assert.equal(Array.from({length:k*k},(_,j)=>dryFraction(j)).reduce((a,b)=>a+b,0)*width*width,69*69/2);}
const reactionDiagnostic=process.env.REACTION_DIAGNOSTIC==='1', reactionTotals={}, regional=process.env.REGIONAL_DIAGNOSTIC==='1', regionalTotals=[{},{}], boundaryDiagnostic=process.env.BOUNDARY_DIAGNOSTIC==='1';
if(boundaryDiagnostic)assert.ok(regional&&fixedGeometry);
if(regional)assert.ok(reactionDiagnostic&&fixedGeometry);
const ts=Array.from({length:k*rows},()=>structuredClone(warm)),edges=[],offers={offer:0},react=prepareLocalStepper(dt,[.2,.6],{...base,boundaryHunt:offers,diagnostic:reactionDiagnostic?reactionTotals:null});
const bandTotals=Array.from({length:4},()=>({}));const bandReact=boundaryDiagnostic?bandTotals.map(diagnostic=>prepareLocalStepper(dt,[.2,.6],{...base,boundaryHunt:offers,diagnostic})):null;
const regionalReact=regional?regionalTotals.map(diagnostic=>prepareLocalStepper(dt,[.2,.6],{...base,boundaryHunt:offers,diagnostic})):null;
for(let i=0;i<ts.length;i++){if(i%k<k-1)edges.push([i,i+1]);if(i+k<ts.length)edges.push([i,i+k]);}
const exactBand=process.env.EXACT_BAND==='1';if(exactBand)assert.ok(boundaryDiagnostic&&k%4===0);
const band=boundaryDiagnostic?ts.map((_,j)=>{const f=dryFraction(j),x=j%k,y=Math.floor(j/k);if(exactBand){const coarseX=Math.floor(x/(k/4)),coarseY=Math.floor(y/(k/4));let near=false;for(let v=0;v<4;v++)for(let u=0;u<4;u++){const opposite=(u<(v<2?3:1))!==(f===1);if(opposite&&Math.hypot(Math.max(0,Math.abs(u-coarseX)-.5),Math.max(0,Math.abs(v-coarseY)-.5))<=1)near=true;}return (f===1?0:2)+(near?0:1);}let near=false;for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++){const u=x+dx,v=y+dy;if(u>=0&&u<k&&v>=0&&v<rows&&dryFraction(v*k+u)!==f){const distance=Math.hypot(Math.max(0,Math.abs(dx)-.5),Math.max(0,Math.abs(dy)-.5))*width;if(distance<=17.25)near=true;}}return (f===1?0:2)+(near?0:1);}):null;
if(exactBand)for(let i=0;i<4;i++)assert.equal(band.filter(v=>v===i).length,(i%2?2:6)*(k/4)**2);
const covarianceDiagnostic=process.env.COVARIANCE_DIAGNOSTIC==='1';if(covarianceDiagnostic)assert.ok(exactBand);
const moments=()=>Array.from({length:4},(_,i)=>{let n=0,p=0,g=0,pg=0,p2=0,g2=0;for(let j=0;j<ts.length;j++)if(band[j]===i){const x=ts[j].predator.body,y=ts[j].grazer.body;n++;p+=x;g+=y;pg+=x*y;p2+=x*x;g2+=y*y;}return {cells:n,p:p/n,g:g/n,pg:pg/n,covariance:pg/n-p*g/n**2,pVariance:p2/n-(p/n)**2,gVariance:g2/n-(g/n)**2};});
const covarianceSamples=covarianceDiagnostic?[{year:0,bands:moments()}]:null;
const avg=()=>ts.reduce((a,s)=>localTotals(s).map((x,j)=>a[j]+x/ts.length),[0,0,0]),before=avg(),series=[],log={cost:0,depart:0,predatorDepart:0,encounter:0};let max=0,warn=false;
const diagnostic=process.env.DIAGNOSTIC==='1', annualDiagnostics=[];let yearly={transport:0,predatorTransport:0,cost:0,localBodyChange:[0,0,0]};
const region=regional?ts.map((_,j)=>dryFraction(j)===1?0:1):null,makeFlux=()=>({depart:[0,0],arrive:[0,0],loss:[0,0],crossLoss:[0,0]});let regionalFlux=makeFlux();
const control=process.env.ISOLATION_CONTROL||'none';assert.ok(['none','transport','reaction'].includes(control));if(control!=='none')assert.ok(fixedGeometry&&!regional&&!reactionDiagnostic);const commonInitial=process.env.COMMON_INITIAL==='1';if(commonInitial)assert.ok(fixedGeometry&&!regional&&!reactionDiagnostic);if(control==='transport'||commonInitial)for(let j=0;j<ts.length;j++){const a=ts[j].predator;if(dryFraction(j)===1){const q=a.body*.75,e=a.reserve*.75;a.body-=q;a.reserve-=e;ts[j].mineral[0]+=q+e;ts[j].mineral[1]+=.1*q;ts[j].mineral[2]+=.01*q;}}const controlBefore=avg(),initialHalves=commonInitial?[0,1].map(h=>['grazer','predator','scavenger'].map(g=>ts.reduce((a,s,j)=>a+s[g].body*(h?1-dryFraction(j):dryFraction(j))*2/ts.length,0))):null;
const forecast=500+ts.length*n*years*.008,t=performance.now();
for(let i=0;i<years*n;i++){
 const y=i/n,dry=repeat?y%25<5:y<5,w=Math.floor(y)%5===0&&i%n>=n/2?0:1,wetField=ts.map((_,j)=>dry?w*(1-dryFraction(j)):w),z=boundaryMove(ts,edges,dt,{width,D:control==='reaction'?0:D,mode,integrated:true,physicalCost:true,resourceBias,matchedBudget,resourceMemory,observationYears,wet:wetField,region,regionalFlux:regional?regionalFlux:null});
 for(const key of ['cost','depart','predatorDepart'])log[key]+=z[key]/ts.length;
 if(diagnostic){yearly.transport+=z.depart*width/ts.length;yearly.predatorTransport+=z.predatorDepart*width/ts.length;yearly.cost+=z.cost/ts.length;}
 for(let j=0;j<ts.length;j++){const x=j%k,frac=dryFraction(j),wet=dry?w*(1-frac):w;offers.offer=z.offers[j];log.encounter+=offers.offer/ts.length;const prior=diagnostic?['grazer','predator','scavenger'].map(g=>ts[j][g].body):null;if(boundaryDiagnostic)bandReact[band[j]](ts[j],wet);else if(regional)regionalReact[frac===1?0:1](ts[j],wet);else if(control!=='transport')react(ts[j],wet);if(diagnostic)['grazer','predator','scavenger'].forEach((g,i)=>yearly.localBodyChange[i]+=(ts[j][g].body-prior[i])/ts.length);}
 max=Math.max(max,...avg().map((x,j)=>Math.abs(x-controlBefore[j])));assert.ok(max<1e-11&&ts.every(s=>['grazer','predator','scavenger'].every(g=>s[g].body>=0&&s[g].reserve>=0)));
 if((i+1)%n===0){const halves=[0,1].map(h=>['grazer','predator','scavenger'].map(g=>ts.reduce((a,s,j)=>{const f=dryFraction(j);return a+s[g].body*(h?1-f:f)*2/ts.length;},0)));series.push({year:(i+1)/n,halves});if(covarianceDiagnostic)covarianceSamples.push({year:(i+1)/n,bands:moments()});if(boundaryDiagnostic){for(let i=0;i<4;i++)for(const [key,value] of Object.entries(bandTotals[i]))regionalTotals[Math.floor(i/2)][key]=(regionalTotals[Math.floor(i/2)][key]??0)+value;}if(diagnostic){annualDiagnostics.push({year:(i+1)/n,...yearly,...(reactionDiagnostic?{reaction:Object.fromEntries(Object.entries(regional?regionalTotals[0]:reactionTotals).map(([key,value])=>[key,(value+(regional?(regionalTotals[1][key]??0):0))/ts.length])),...(regional?{...(boundaryDiagnostic?{boundaryBands:bandTotals.map((d,i)=>({cells:band.filter(v=>v===i).length,areaKm2:band.filter(v=>v===i).length*width*width,totals:{...d}}))}:{}),regionalFlux:Object.fromEntries(Object.entries(regionalFlux).map(([key,values])=>[key,values.map(value=>2*value/ts.length)])),regionalReaction:regionalTotals.map(d=>Object.fromEntries(Object.entries(d).map(([key,value])=>[key,2*value/ts.length])))}:{})}:{})});if(reactionDiagnostic)for(const key of Object.keys(reactionTotals))reactionTotals[key]=0;if(boundaryDiagnostic)for(let i=0;i<4;i++){for(const key of Object.keys(bandTotals[i]))bandTotals[i][key]=0;}if(regional)regionalFlux=makeFlux();if(regional)for(const d of regionalTotals)for(const key of Object.keys(d))d[key]=0;yearly={transport:0,predatorTransport:0,cost:0,localBodyChange:[0,0,0]};}}
 const elapsed=performance.now()-t;if(elapsed>forecast*1.5&&!warn){warn=true;console.log({warning:elapsed,forecast});}if(elapsed>forecast*2||performance.now()-start>12000){console.error({i,k,mode,max,series});throw Error('budget');}
}
console.log(JSON.stringify({n,k,mode,D,control,commonInitial,initialHalves,covarianceSamples,resourceBias,matchedBudget,years,repeat,strip,asymmetric,fixedGeometry,offsetKm:offset*width,observationYears,series,log,...(diagnostic?{annualDiagnostics}:{}),max,ms:performance.now()-start}));
