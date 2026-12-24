// mol atoms C,N,P; mol molecules H2,O2,H2O,CO2; energy kJ per m2.
// Idealized H2 + 0.5 O2 -> H2O; fixed carbon represented as CH2O.
// CO2 + 2 H2 -> CH2O + H2O. Energy cost is separately debited.
export function rockRedoxStep(s,{dt,rate=2,maintenance=10,fixCost=500,yieldEnergy=200,carbonEnergy=480}){
 const x={...s};
 if(!Object.values(x).every(v=>Number.isFinite(v)&&v>=0)||![dt,rate,maintenance,fixCost,yieldEnergy,carbonEnergy].every(v=>Number.isFinite(v)&&v>=0)||fixCost<carbonEnergy||yieldEnergy>237||fixCost===0)throw RangeError('redox inputs');
 const reaction=Math.min(x.h2,x.o2*2,x.biomass*rate*dt);
 x.h2-=reaction;x.o2-=reaction/2;x.water+=reaction;
 const energy=reaction*yieldEnergy, demand=x.biomass*maintenance*dt, maintained=Math.min(energy,demand);
 const fixed=Math.min(x.co2,x.h2/2,x.n/.1,x.p/.01,(energy-maintained)/fixCost);
 x.h2-=2*fixed;x.co2-=fixed;x.water+=fixed;x.biomass+=fixed;x.n-=fixed*.1;x.p-=fixed*.01;
 // Chemical energy bookkeeping uses a reference of 237 kJ/mol H2.
 // Fixed CH2O stores carbonEnergy; fixation also consumes two H2.
 x.heat+=reaction*237+2*fixed*237-fixed*carbonEnergy;
 return {state:x,reaction,fixed,energy,maintained,unmet:demand-maintained};
}
