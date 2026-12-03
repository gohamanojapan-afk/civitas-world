// Caller supplies canonical unit metadata; no implicit currency or calendar conversion.
export function convertQuantity(value,from,to){
 if(!Number.isFinite(value)||!from||!to||typeof from.dimension!=='string'||!from.dimension||from.dimension!==to.dimension)throw new RangeError('incompatible quantity');
 for(const u of [from,to])if(!Number.isFinite(u.scale)||u.scale<=0)throw new RangeError('invalid scale');
 const result=value*(from.scale/to.scale);if(!Number.isFinite(result))throw new RangeError('conversion overflow');return result
}
export function exactStockResidual(before,after,inflows,outflows){
 const values=[before,after,...inflows,...outflows];
 if(values.some(v=>typeof v!=='bigint'||v<0n))throw new RangeError('nonnegative bigint quantities required');
 return before+inflows.reduce((a,b)=>a+b,0n)-outflows.reduce((a,b)=>a+b,0n)-after
}
export function floatingStockResidual(before,after,inflows,outflows,absoluteTolerance,relativeTolerance){
 const values=[before,after,...inflows,...outflows,absoluteTolerance,relativeTolerance];
 if(values.some(v=>!Number.isFinite(v)||v<0))throw new RangeError('invalid stock or tolerance');
 const available=before+inflows.reduce((a,b)=>a+b,0),used=after+outflows.reduce((a,b)=>a+b,0);
 const residual=available-used,tolerance=absoluteTolerance+relativeTolerance*Math.max(available,used);
 if(![available,used,residual,tolerance].every(Number.isFinite))throw new RangeError('overflow');
 return {residual,tolerance,balanced:Math.abs(residual)<=tolerance}
}
