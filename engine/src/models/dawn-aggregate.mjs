// DC009h-7b: isolated aggregate primitives; legacy kernels untouched.
export function quantity(x,name='quantity'){
 if(typeof x!=='number'||!Number.isFinite(x)||x<0)throw RangeError(name);
 return x;
}
function positive(x,name){quantity(x,name);if(x===0)throw RangeError(name);return x}
export function intervalLoss(p,dt,reference=1){
 quantity(p);quantity(dt);positive(reference,'reference interval');
 if(p>1)throw RangeError('probability');
 return dt===0?0:p===1?1:-Math.expm1(Math.log1p(-p)*dt/reference);
}
export function transfer(stock,requested,lossFraction=0){
 quantity(stock);quantity(requested);quantity(lossFraction);
 if(lossFraction>1)throw RangeError('loss fraction');
 const debit=Math.min(stock,requested),loss=debit*lossFraction;
 return {remaining:stock-debit,received:debit-loss,loss,debit};
}
export function populationFlow(opening,births,deaths){
 quantity(opening);quantity(births);quantity(deaths);
 if(deaths>opening)throw RangeError('deaths exceed opening');
 return quantity(opening-deaths+births,'closing');
}
export function unitContract({peoplePerPU,kcalPerPersonYear,workHoursPerPersonYear}){
 const people=positive(peoplePerPU,'people per PU');
 const food=positive(people*positive(kcalPerPersonYear,'annual food'),'food scale');
 const labor=positive(people*positive(workHoursPerPersonYear,'annual labor'),'labor scale');
 return Object.freeze({schema:'dawn-aggregate-v1',peoplePerPU:people,kcalPerFU:food,hoursPerLU:labor});
}
export function convertQuantity(value,fromScale,toScale){
 quantity(value);positive(fromScale,'from scale');positive(toScale,'to scale');
 return quantity(value*(fromScale/toScale),'converted quantity');
}
export function balanced(opening,inputs,outputs,closing,tolerance=1e-12){
 [opening,inputs,outputs,closing,tolerance].forEach(x=>quantity(x));
 const left=quantity(opening+inputs),right=quantity(outputs+closing);
 return Math.abs(left-right)<=tolerance*Math.max(left,right);
}
export function checkpoint(state,units,quarter){
 if(!Number.isSafeInteger(quarter)||quarter<0)throw RangeError('quarter');
 if(units.schema!=='dawn-aggregate-v1')throw RangeError('schema');
 [units.peoplePerPU,units.kcalPerFU,units.hoursPerLU].forEach(x=>positive(x,'scale'));
 const stocks=Object.fromEntries(Object.entries(state).map(([k,v])=>[k,quantity(v,k)]));
 return {schema:units.schema,quarter,units:{...units},stocks};
}
