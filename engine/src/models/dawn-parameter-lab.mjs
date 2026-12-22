// DC009h-7c: detached reproducible experiment harness.
export const registry=Object.freeze(Object.fromEntries([
 ['growth',.4,0,2,'year^-1','vegetation intrinsic growth'],
 ['seed',.02,0,1,'year^-1','external regeneration'],
 ['soilRecovery',.04,0,1,'year^-1','soil recovery'],
 ['soilDamage',.08,0,1,'year^-1','soil degradation'],
 ['naturalRecovery',.005,0,1,'year^-1','background soil recovery'],
 ['capacity',100,0,10000,'biomass unit','climate potential']
].map(([id,value,min,max,unit,meaning])=>[id,Object.freeze({value,min,max,unit,meaning,evidence:'illustrative assumption; not calibrated',dependencies:Object.freeze(id==='capacity'?['climate','area']:[]),revision:1})])));
export function parameters(overrides={}){
 for(const k of Object.keys(overrides))if(!Object.hasOwn(registry,k))throw RangeError('unknown parameter '+k);
 return Object.freeze(Object.fromEntries(Object.entries(registry).map(([k,r])=>{
 const v=Object.hasOwn(overrides,k)?overrides[k]:r.value;
 if(!Number.isFinite(v)||v<r.min||v>r.max)throw RangeError(k);
 return [k,v];
 })));
}
function validate(state){
 if(!state||typeof state!=='object'||Array.isArray(state))throw TypeError('state');
 for(const [k,v] of Object.entries(state))if(!Number.isFinite(v)||v<0)throw RangeError(k);
 return {...state};
}
export function runExperiment({id,initial,step,years,stepsPerYear=4,overrides={},forcing=()=>({})}){
 if(typeof id!=='string'||!id||typeof step!=='function'||!Number.isSafeInteger(years)||years<1||!Number.isSafeInteger(stepsPerYear)||stepsPerYear<1||years*stepsPerYear>1000000)throw RangeError('experiment configuration');
 const p=parameters(overrides),dt=1/stepsPerYear,history=[];
 let state=validate(initial);
 const keys=Object.keys(state).sort().join('|');
 history.push({year:0,state:{...state}});
 for(let i=0;i<years*stepsPerYear;i++){
  state=validate(step(Object.freeze({...state}),p,dt,forcing(i*dt),i*dt));
  if(Object.keys(state).sort().join('|')!==keys)throw Error('state schema changed');
  if((i+1)%stepsPerYear===0)history.push({year:(i+1)/stepsPerYear,state:{...state}});
 }
 return {schema:'dawn-lab-v1',id,parameters:p,years,stepsPerYear,history};
}
export function sweep(config,key,values){
 if(!Object.hasOwn(registry,key)||!Array.isArray(values)||!values.length)throw RangeError('sweep');
 return values.map(value=>runExperiment({...config,overrides:{...config.overrides,[key]:value}}));
}
export function tailRange(result,key,years=20){
 if(!Number.isSafeInteger(years)||years<1||years>result.history.length)throw RangeError('window');
 const xs=result.history.slice(-years).map(r=>r.state[key]);
 if(xs.some(x=>!Number.isFinite(x)))throw RangeError('state key');
 return {min:Math.min(...xs),max:Math.max(...xs),mean:xs.reduce((a,b)=>a+b,0)/xs.length};
}
