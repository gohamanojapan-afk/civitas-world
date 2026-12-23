// Gas masses in kg, not elemental carbon mass. Dry atmosphere only.
export const gases=['N2','O2','CO2','Ar'];
const molar={N2:28.0134,O2:31.9988,CO2:44.0095,Ar:39.948};
const valid=x=>Number.isFinite(x)&&x>=0;
function check(s){if(!gases.every(k=>valid(s[k])))throw RangeError('gas stock');}
export function atmosphereComposition(s){
 check(s);const moles=gases.map(k=>s[k]/molar[k]),total=moles.reduce((a,b)=>a+b,0);
 return Object.fromEntries(gases.map((k,i)=>[k,total?moles[i]/total:0]));
}
export function initialAtmosphere(mass,fractions={N2:.7808,O2:.2095,CO2:.00042,Ar:.00928}){
 if(!valid(mass)||!gases.every(k=>valid(fractions[k]))||Math.abs(gases.reduce((a,k)=>a+fractions[k],0)-1)>1e-10)throw RangeError('initial atmosphere');
 const mean=gases.reduce((a,k)=>a+fractions[k]*molar[k],0);
 return Object.fromEntries(gases.map(k=>[k,mass*fractions[k]*molar[k]/mean]));
}
// Requests: positive atmosphere -> local; negative local -> atmosphere.
// All requests use beginning-of-step stocks. Incoming gas cannot be reused this step.
export function exchangeAtmosphere(atmosphere,locals,requests){
 check(atmosphere);locals.forEach(check);
 if(locals.length!==requests.length||requests.some(r=>!gases.every(k=>Number.isFinite(r[k]??0))))throw RangeError('exchange requests');
 const air={...atmosphere},next=locals.map(s=>({...s})),actual=locals.map(()=>({})),residual={};
 for(const k of gases){
  const demand=requests.reduce((a,r)=>a+Math.max(0,r[k]??0),0);
  if(!Number.isFinite(demand))throw RangeError('exchange overflow');
  const factor=demand?Math.min(1,atmosphere[k]/demand):1;
  let out=0,incoming=0;
  for(let i=0;i<locals.length;i++){
   const q=requests[i][k]??0,v=q>=0?q*factor:-Math.min(-q,locals[i][k]);
   actual[i][k]=v;next[i][k]=locals[i][k]+v;
   out+=Math.max(0,v);incoming+=Math.max(0,-v);
  }
  air[k]=Math.max(0,atmosphere[k]-out)+incoming;
  residual[k]=(atmosphere[k]-air[k])+locals.reduce((a,s,i)=>a+s[k]-next[i][k],0);
 }
 return {atmosphere:air,locals:next,actual,residual};
}
export function elementalGasStock(s){check(s);return {N:s.N2,C:s.CO2*12.011/molar.CO2,O:s.O2+s.CO2*31.9988/molar.CO2};}
