// Candidate diagnostics; callers supply model, parameter range and tolerances.
function finite(x){if(!Number.isFinite(x))throw new RangeError('nonfinite diagnostic value');return x}
export function parameterSensitivity(evaluate,baseline,low,high){
 for(const v of [baseline,low,high])finite(v);
 if(!(low<baseline&&baseline<high))throw new RangeError('invalid parameter interval');
 const center=finite(evaluate(baseline)),lower=finite(evaluate(low)),upper=finite(evaluate(high));
 return {center,lower,upper,slope:finite((upper-lower)/(high-low)),elasticity:center===0?null:finite(((upper-lower)/(high-low))*baseline/center)}
}
export function evaluateBoundaryCases(evaluate,cases){
 return cases.map(({id,input})=>{try{return {id,ok:true,value:finite(evaluate(input))}}catch(error){return {id,ok:false,error:String(error.message??error)}}})
}
export function outputRange(values){
 if(!values.length)throw new RangeError('empty output');
 let min=Infinity,max=-Infinity;for(const v of values){finite(v);min=Math.min(min,v);max=Math.max(max,v)}
 return {min,max,span:finite(max-min)}
}
