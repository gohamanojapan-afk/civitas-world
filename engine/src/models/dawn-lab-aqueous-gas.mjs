import {gases,atmosphereComposition,exchangeAtmosphere} from './dawn-lab-atmosphere.mjs';
import {gasWaterRatio} from './dawn-lab-dissolved-gas.mjs';
const molar={N2:.0280134,O2:.0319988,CO2:.0440095,Ar:.039948};
const diffusion={N2:1.9e-9,O2:2e-9,CO2:1.9e-9,Ar:2e-9};
// Well-mixed water reservoir with effective diffusion path depth.
// Direct atmosphere-water boundary intended for exposed saturated soil.
export function aqueousGasStep(air,locals,geometry,{dt,pressure=101325}={}){
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(pressure)||pressure<0||locals.length!==geometry.length)throw RangeError('aqueous gas inputs');
 const composition=atmosphereComposition(air),diagnostics=[];
 const requests=geometry.map((g,i)=>{
  const {area,depth,porosity,saturation,exposed=true}=g;
  if(![area,depth,porosity,saturation].every(Number.isFinite)||area<=0||depth<=0||porosity<=0||porosity>1||saturation<0||saturation>1)throw RangeError('aqueous geometry');
  const waterPorosity=porosity*saturation,volume=area*depth*waterPorosity,tortuosity=waterPorosity**(10/3)/porosity**2;
  const target={},fraction={},request={};
  for(const k of gases){
   if(!Number.isFinite(locals[i][k])||locals[i][k]<0)throw RangeError('aqueous stock');
   target[k]=composition[k]*pressure/(8.314462618*293.15)*molar[k]*gasWaterRatio[k]*volume;
   const rate=volume&&exposed?diffusion[k]*tortuosity*area/(depth*volume)*31557600:0;
   fraction[k]=-Math.expm1(-rate*dt);request[k]=(target[k]-locals[i][k])*fraction[k];
  }
  diagnostics.push({volume,target,fraction});return request;
 });
 return {...exchangeAtmosphere(air,locals,requests),diagnostics};
}
