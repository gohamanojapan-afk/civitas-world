import assert from 'node:assert/strict';
import {returnEC} from '../../engine/src/models/dawn-lab-ec-return.mjs';
import {growthBudgetStep} from '../../engine/src/models/dawn-lab-microbial-growth-budget.mjs';
// Local EC-06c1, kg elemental C/N/P and kg O2 per m². Synthetic product pulse only.
// No new chemical conversion: shared post-maintenance resource budget, no transport.
const start=performance.now(),n=192,dt=1/n,rows=[];
const keys=['ammonium','nitrate','phosphate'];
const rules=Object.fromEntries(keys.map(k=>[k,{threshold:k==='phosphate'?.002:.02,width:.002,rate:4,ceiling:k==='phosphate'?.004:.04}]));
const total=(s,ec)=>{
  const r=s.resources,p=s.plant,b=s.guilds.decomposer.active+s.guilds.decomposer.dormant;
  const q=ec.product;
  return [r.co2+r.labileC+p.reserveC+b,r.ammonium+r.nitrate+p.nitrogen+.1*b+(q.ammonium??0)+(q.nitrate??0),r.phosphate+p.phosphorus+.01*b+(q.phosphate??0)];
};
let warned=false;
for(const enabled of [false,true])for(const arm of ['none','ammonium','nitrate','both','noP','noN','noO2']){
  let s={resources:{co2:0,labileC:.1,oxygen:arm==='noO2'?0:1,ammonium:0,nitrate:0,phosphate:0},plant:{reserveC:.05,nitrogen:0,phosphorus:0},guilds:{decomposer:{active:.001,dormant:0}}};
  let ec={capacity:1,waste:{},product:{ammonium:['ammonium','both','noP','noO2'].includes(arm)?.01:0,nitrate:['nitrate','both','noP','noO2'].includes(arm)?.01:0,phosphate:['ammonium','nitrate','both','noN','noO2'].includes(arm)?.002:0}};
  const initial=total(s,ec),oxygen0=s.resources.oxygen,returned=Object.fromEntries(keys.map(k=>[k,0])),uptake={...returned};
  let maxErr=0,maxO2=0,growth=0,uptakeCost=0;
  for(let i=0;i<n;i++){
    const r=returnEC(s.resources,ec,{dt,strength:enabled?1:0,rules});
    ec=r.ec;s={...s,resources:r.resources};
    for(const k of keys)returned[k]+=r.returned[k];
    const z=growthBudgetStep(s,{dt,maintenance:[{id:'decomposer:active',unmet:0}],maxGrowthRate:1,plantUptake:{ammonium:.02*dt,nitrate:.02*dt,phosphate:.004*dt},uptakeCosts:{ammonium:1,nitrate:1,phosphate:1},plantOxygenCoupling:true});
    s=z.state;growth+=z.growth.decomposer;uptakeCost+=z.uptakeCost;
    for(const k of keys)uptake[k]+=z.uptake[k];
    maxErr=Math.max(maxErr,...total(s,ec).map((v,j)=>Math.abs(v-initial[j])));
    maxO2=Math.max(maxO2,Math.abs(oxygen0-s.resources.oxygen-growth*2*32/12-uptakeCost*31.9988/12.011));
    assert.ok(maxErr<1e-10&&maxO2<1e-10);
    assert.ok([...Object.values(s.resources),...Object.values(s.plant),...Object.values(s.guilds.decomposer),...Object.values(ec.product)].every(v=>Number.isFinite(v)&&v>=0));
    const elapsed=performance.now()-start;
    if(elapsed>4500&&!warned){console.log(JSON.stringify({warning:'budget',arm,i,elapsed,maxErr,maxO2,memory:process.memoryUsage()}));warned=true;}
    if(elapsed>6000){console.log(JSON.stringify({stopped:true,arm,i,elapsed,s,ec,maxErr,maxO2,memory:process.memoryUsage()}));throw Error('budget');}
  }
  for(const k of keys)assert.ok(uptake[k]<=returned[k]+1e-12);
  if(!enabled||arm==='none'||arm==='noO2')assert.ok(Object.values(uptake).every(v=>v===0)&&growth===0);
  if(enabled&&['ammonium','both'].includes(arm))assert.ok(uptake.ammonium>0&&uptake.phosphate>0&&growth>0);
  if(enabled&&arm==='nitrate')assert.ok(uptake.nitrate>0&&uptake.phosphate>0&&growth===0);
  if(enabled&&arm==='noP')assert.ok(uptake.phosphate===0&&growth===0);
  if(enabled&&arm==='noN')assert.ok(uptake.ammonium===0&&uptake.nitrate===0&&growth===0);
  rows.push({enabled,arm,returned,uptake,growth,maxErr,maxO2});
}
console.log(JSON.stringify({ecBioUptake:rows,elapsed:performance.now()-start}));
