// Two finite reservoirs in kg O2, first-order exchange and consumption per year.
// dA/dt=-a*A+b*W; dW/dt=a*A-(b+c)*W.
// Consumed oxygen is a separate ledger, not elemental oxygen closure.
export function coupledOxygenStep({air,water},{dt,a,b,c}){
 if(![air,water,dt,a,b,c].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('oxygen inputs');
 // Exact disconnected empty-water boundary: no oxygen can reach the sink.
 if(water===0&&(a===0||air===0))return {air,water:0,consumed:0};
 const total=air+water;
 const h=(a+b+c)/2, d=Math.hypot((b+c-a)/2,Math.sqrt(a)*Math.sqrt(b));
 if(h===0||dt===0)return {air,water,consumed:0};
 const slow=h+d? a*c/(h+d):0;
 const e=Math.exp(-slow*dt),fast=Math.exp(-(h+d)*dt);
 const q=d?e*(-Math.expm1(-2*d*dt))/(2*d):dt*e;
 const u=(b+c-a)/2;
 const mid=(e+fast)/2;
 const A=Math.max(0,(mid+u*q)*air+b*q*water);
 const W=Math.max(0,a*q*air+(mid-u*q)*water);
 const scale=A+W>total?total/(A+W):1;
 return {air:A*scale,water:W*scale,consumed:Math.max(0,total-(A+W)*scale)};
}
