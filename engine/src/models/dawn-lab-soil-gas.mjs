import {gases,atmosphereComposition,exchangeAtmosphere} from './dawn-lab-atmosphere.mjs';
// Gas mass kg, area m2, depth m, temperature K, pressure Pa, dt years.
// Fixed external pressure is a provisional boundary condition, not derived from inventory.
const molar={N2:.0280134,O2:.0319988,CO2:.0440095,Ar:.039948};
const diffusion={N2:1.9e-5,O2:2e-5,CO2:1.4e-5,Ar:1.9e-5};
export function soilGasStep(air,locals,geometry,{dt,pressure=101325}={}){
 if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(pressure)||pressure<0||locals.length!==geometry.length)throw RangeError('gas geometry');
 const composition=atmosphereComposition(air);
 const diagnostics=[];
 const requests=geometry.map((g,i)=>{
  const {area,depth,porosity,saturation,temperature=293.15}=g;
  if(![area,depth,porosity,saturation,temperature].every(Number.isFinite)||area<=0||depth<=0||porosity<=0||porosity>1||saturation<0||saturation>1||temperature<=0)throw RangeError('soil gas geometry');
  const airPorosity=porosity*(1-saturation),volume=area*depth*airPorosity;
  // Millington-Quirk effective gas diffusivity, no aqueous diffusion.
  const tortuosity=airPorosity**(10/3)/porosity**2;
  const target={},fraction={},request={};
  for(const k of gases){
   if(!Number.isFinite(locals[i][k])||locals[i][k]<0)throw RangeError('soil gas stock');
   target[k]=composition[k]*pressure/(8.314462618*temperature)*molar[k]*volume;
   const rate=volume?diffusion[k]*tortuosity*area/(depth*volume)*31557600:0;
   fraction[k]=-Math.expm1(-rate*dt);
   // At complete saturation gas-phase inventory is retained pending explicit displacement/dissolution.
   request[k]=(target[k]-locals[i][k])*fraction[k];
  }
  diagnostics.push({volume,airPorosity,tortuosity,target,fraction});
  return request;
 });
 return {...exchangeAtmosphere(air,locals,requests),diagnostics};
}

// Expel gas proportionally when gas-filled pore volume shrinks; expansion creates no gas.
export function displacePoreGas(air,local,previousVolume,volume){
 if(![previousVolume,volume,...gases.map(k=>air[k]),...gases.map(k=>local[k])].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('pore displacement');
 const fraction=volume===0?1:previousVolume>volume?1-volume/previousVolume:0;
 const atmosphere={...air},soil={...local},expelled={};
 for(const k of gases){expelled[k]=local[k]*fraction;soil[k]=local[k]-expelled[k];atmosphere[k]+=expelled[k];}
 return {atmosphere,soil,expelled};
}
