// Candidate numerical methods; no world state mutation or default timestep.
function finite(x){if(!Number.isFinite(x))throw new RangeError('nonfinite numerical value');return x}
export function rk4Step(rate,t,x,h){
 for(const v of [t,x,h])finite(v);if(h<0)throw new RangeError('negative timestep');if(h===0)return x;
 const k1=finite(rate(t,x)),k2=finite(rate(finite(t+h/2),finite(x+h*k1/2))),k3=finite(rate(finite(t+h/2),finite(x+h*k2/2))),k4=finite(rate(finite(t+h),finite(x+h*k3)));
 return finite(x+h*(k1/6+k2/3+k3/3+k4/6))
}
export function integrateFixed(rate,t,x,duration,steps){
 for(const v of [t,x,duration])finite(v);
 if(duration<0||!Number.isSafeInteger(steps)||steps<1)throw new RangeError('invalid integration interval');
 const h=duration/steps;if(duration>0&&h===0)throw new RangeError('timestep underflow');
 for(let i=0;i<steps;i++)x=rk4Step(rate,finite(t+i*h),x,h);
 return x
}
export function stepConvergence(rate,t,x,duration,steps,absoluteTolerance,relativeTolerance){
 for(const v of [absoluteTolerance,relativeTolerance]){finite(v);if(v<0)throw new RangeError('negative tolerance')}
 const coarse=integrateFixed(rate,t,x,duration,steps),fine=integrateFixed(rate,t,x,duration,steps*2);
 const difference=finite(Math.abs(fine-coarse)),tolerance=finite(absoluteTolerance+relativeTolerance*Math.max(Math.abs(coarse),Math.abs(fine)));
 return {coarse,fine,difference,tolerance,converged:difference<=tolerance}
}
