// EPS and labile carbon in kg C/m2; rates per year.
// EPS does not create water: it modifies evaporation demand only.
export function epsStep({eps,labile,active},{dt,investment=.2,productionRate=1,decayRate=.5,moisture=1,half=.002}){
 if(![eps,labile,active,dt,investment,productionRate,decayRate,moisture,half].every(x=>Number.isFinite(x)&&x>=0)||investment>1||moisture>1||half<=0)throw RangeError('EPS inputs');
 const decay=eps*(-Math.expm1(-decayRate*dt));
 const production=Math.min(labile,active*productionRate*investment*moisture*dt);
 const stock=eps-decay+production;
 return {eps:stock,labile:labile-production+decay,production,decay,evaporationFactor:1-.7*stock/(stock+half)};
}
