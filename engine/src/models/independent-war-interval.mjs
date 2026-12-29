// Independent Civitas experiment; no calls from the world engine.
// Fixed-quality two-population interval only; caller must split at events.
import {nonnegative, fraction} from './numeric.mjs'

export function warInterval({a, d, qa, qd, k, days, maxStepDays}) {
  for (const [key,value] of Object.entries({a,d,k,days,maxStepDays})) nonnegative(value,key)
  fraction(qa,'qa'); fraction(qd,'qd')
  if (maxStepDays===0) throw new RangeError('positive step required')
  const initialA=a, initialD=d
  const steps=(a===0||d===0||k===0||days===0||(qa===0&&qd===0))?0:Math.ceil(days/maxStepDays)
  if (!Number.isSafeInteger(steps)||steps>100000) throw new RangeError('interval exceeds step budget')
  const dt=steps?days/steps:0
  const alpha=k*qa, beta=k*qd
  const valid=(x,y)=>{
    nonnegative(x,'remaining A'); nonnegative(y,'remaining D')
    if(x>initialA||y>initialD) throw new RangeError('population increased')
  }
  for(let i=0;i<steps;i++){
    // RK4; reject an interval crossing the nonnegative domain instead of clipping losses.
    const a1=-beta*d, d1=-alpha*a
    const a2=a+dt*a1/2, d2=d+dt*d1/2
    valid(a2,d2)
    const a3=a-dt*beta*d2/2, d3=d-dt*alpha*a2/2
    valid(a3,d3)
    const a4=a-dt*beta*d3, d4=d-dt*alpha*a3
    valid(a4,d4)
    const nextA=a+dt*(a1-2*beta*d2-2*beta*d3-beta*d4)/6
    const nextD=d+dt*(d1-2*alpha*a2-2*alpha*a3-alpha*a4)/6
    valid(nextA,nextD)
    if(nextA>a||nextD>d) throw new RangeError('nonmonotone step')
    if((nextA===0||nextD===0)&&i+1<steps) throw new RangeError('split interval at empty-population boundary')
    a=nextA; d=nextD
  }
  return {a,d,lossA:initialA-a,lossD:initialD-d,steps}
}
