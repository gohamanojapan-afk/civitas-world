import assert from 'node:assert/strict';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
import {carbohydrateOxidationStep as burn,carbohydrate as c} from '../../engine/src/models/dawn-lab-carbon-oxidation.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const source of [0,.05,1])for(const body of [0,.05,.2])for(const fuelC of [0,.1])for(const oxygen of [0,1]){
 const target=.2,request=Math.max(0,target-body);
 const rate=source>0?Math.min(1,request/source):0;
 const d=waterTransferStep({source,body,air:0},[{from:'source',to:'body',rate}],1);
 const a=burn({fuelC,oxygen,co2C:0,water:d.state.body},{demand:.05,workDemand:0});
 const b=waterTransferStep({...d.state,body:a.state.water},[{from:'body',to:'air',rate:.2}],1);
 // Provisional activity capacity only; basal respiration is not switched off by dehydration.
 const hydration=Math.min(1,b.state.body/target);
 const activity=hydration;
 const err=Object.values(b.state).reduce((x,y)=>x+y,0)+a.state.fuelC*c.waterPerC-source-body-fuelC*c.waterPerC;
 maxResidual=Math.max(maxResidual,Math.abs(err));assert.ok(Math.abs(err)<1e-9);
 assert.ok(activity>=0&&activity<=1);assert.ok(d.state.body<=Math.max(target,body)+1e-12);
 assert.ok(Object.values(b.state).every(x=>x>=-1e-12));
 if(source===0&&body===0&&(fuelC===0||oxygen===0))assert.equal(activity,0);
 if(source===0&&body===0&&fuelC>0&&oxygen>0)assert.ok(activity>0);
 cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
