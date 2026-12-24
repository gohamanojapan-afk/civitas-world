// Formal neutral species: H2, O2, H2SO4, H2S, Fe(OH)3, Fe(OH)2, H2O, CO2, CH2O.
// mol/m2; N and P tracked as elemental pools. Reference chemical energy kJ/m2.
export const energy={h2:237,o2:0,sulfate:0,sulfide:700,ferric:0,ferrous:80,water:0,co2:0,active:480,dormant:480,dead:480,heat:1};
export function totals(s){
 const b=s.active+s.dormant+s.dead;
 return [s.co2+b,2*s.h2+2*s.sulfate+2*s.sulfide+3*s.ferric+2*s.ferrous+2*s.water+2*b,2*s.o2+4*s.sulfate+3*s.ferric+2*s.ferrous+s.water+2*s.co2+b,s.sulfate+s.sulfide,s.ferric+s.ferrous,s.n+.1*b,s.p+.01*b,Object.entries(energy).reduce((a,[k,v])=>a+s[k]*v,0)];
}
export function anaerobicStep(s,{dt,rate=2,maintenance=10,enter=4,wake=2,dormantActivity=0}){
 const x={...s};let available=0;
 const potential=(x.active+x.dormant*dormantActivity)*rate*dt;
 // H2 + 2 Fe(OH)3 -> 2 Fe(OH)2 + 2 H2O
 // 4 H2 + H2SO4 -> H2S + 4 H2O
 const reactions={};
 let remaining=potential;
 for(const [key,product,per,water,gain] of [['o2',null,.5,1,237],['ferric','ferrous',2,2,77],['sulfate','sulfide',.25,1,62]]){
  const q=Math.min(remaining,x.h2,x[key]/per);x.h2-=q;x[key]-=q*per;if(product)x[product]+=q*per;x.water+=q*water;remaining-=q;available+=q*gain;reactions[key]=q;
 }
 const demand=(x.active*maintenance+x.dormant*maintenance*.02)*dt;
 const used=Math.min(available,demand),stress=demand?1-used/demand:0;
 const fixed=Math.min(x.co2,x.h2/2,x.n/.1,x.p/.01,(available-used)/500);
 x.h2-=2*fixed;x.co2-=fixed;x.water+=fixed;x.active+=fixed;x.n-=.1*fixed;x.p-=.01*fixed;
 x.heat+=available-6*fixed;
 const sleep=x.active*(-Math.expm1(-enter*stress*dt)),awake=x.dormant*(-Math.expm1(-wake*(1-stress)*dt));
 x.active+=awake-sleep;x.dormant+=sleep-awake;
 const da=x.active*(-Math.expm1(-(.05+stress)*dt)),dd=x.dormant*(-Math.expm1(-(.005+.05*stress)*dt));
 x.active-=da;x.dormant-=dd;x.dead+=da+dd;
 return {state:x,reactions,fixed,used,unmet:demand-used,death:da+dd};
}
