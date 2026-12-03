export const MODEL_SECTIONS=Object.freeze(['Purpose','State','Input','Equation','Parameters','Constraints','Transition','Stochastic','TimeStep','Dependencies','Events','Validation'])
export function validateModelDescription(description){
 if(!description||MODEL_SECTIONS.some(k=>!Object.hasOwn(description,k)||typeof description[k]!=='string'||!description[k].trim()))throw new TypeError('missing model section')
 return true
}
// Eligibility supplied by law layer; no event selection or state mutation.
export function eligibleHazard(rate,eligible){
 if(!Number.isFinite(rate)||rate<0||typeof eligible!=='boolean')throw new RangeError('invalid hazard or eligibility')
 return eligible?rate:0
}
// Dimensionless local gains supplied externally, not a dynamical stability proof.
export function feedbackLoopGain(gains){
 if(!Array.isArray(gains)||!gains.length||gains.some(x=>!Number.isFinite(x)))throw new RangeError('invalid gains')
 const gain=gains.reduce((a,b)=>a*b,1)
 if(!Number.isFinite(gain))throw new RangeError('gain overflow')
 return {gain,direction:gain>0?'reinforcing':gain<0?'balancing':'neutral'}
}
