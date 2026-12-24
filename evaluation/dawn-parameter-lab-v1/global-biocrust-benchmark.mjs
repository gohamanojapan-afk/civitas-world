import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {biocrustStep,biocrustRefined,biocrustAdaptive} from '../../engine/src/models/dawn-lab-biocrust.mjs';
const {rows}=JSON.parse(await readFile('global-validation-sample.json','utf8'));
for(const r of rows)for(const n of [384])for(const method of ['3072','6144','12288','adaptive'])for(const investment of [0,.2,.5])for(const protection of [false,true]){
 const start=performance.now();let calls=0,limited=0;const dt=1/n;let s={water:.01,runoff:0,vapor:0,co2:.1,biomass:.002,eps:0,n:.01,p:.001,sediment:10,exported:0},rain=0,gross=0,cost=0,err=0;
 for(let i=0;i<3*n;i++){
  const m=Math.floor(i%n*12/n),temperature=r.climate.monthlyTemperatureC[m],input=r.climate.monthlyPrecipitationMm[m]*.012*dt;
  const phi=r.lat*Math.PI/180,d=.409*Math.sin(2*Math.PI*(m*30.4375+15-81)/365),w=Math.acos(Math.max(-1,Math.min(1,-Math.tan(phi)*Math.tan(d))));
  const light=Math.max(0,37.6*(w*Math.sin(phi)*Math.sin(d)+Math.cos(phi)*Math.cos(d)*Math.sin(w)))/40;
  rain+=input;const opts={dt,rain:input,light,temperature,investment,protection};const z=method==='adaptive'?biocrustAdaptive(s,opts,{tol:.02,maxDepth:7}):biocrustRefined(s,opts,{maxDt:1/Number(method)});calls+=z.calls??Math.ceil(dt*Number(method));limited+=z.limited??0;s=z.state;gross+=z.gross;cost+=z.cost;
  err=Math.max(err,Math.abs(s.co2+s.biomass+s.eps-.102),Math.abs(s.n+s.biomass*.1-.0102),Math.abs(s.p+s.biomass*.01-.00102),Math.abs(s.water+s.runoff+s.vapor-.01-rain),Math.abs(s.sediment+s.exported-10));
  assert.ok(Object.values(s).every(v=>Number.isFinite(v)&&v>=-1e-14));assert.ok(err<1e-10);
 }
 console.log(JSON.stringify({region:r.region,id:r.id,stepsPerYear:n,method,investment,protection,...s,rain,gross,cost,err,calls,limited,ms:performance.now()-start}));
}
