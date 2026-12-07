// SM11 83–84: negotiated inheritance uses ME exact stock partition.
// Nonnegative integer units supplied by ledger owner; no posting.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {partitionInheritedStock} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
export function evaluateInheritanceAllocation(x){
 if(!['asset','debt'].includes(x.kind))throw new TypeError('inheritance kind');
 if(!Array.isArray(x.successors)||x.successors.length<2)throw new RangeError('successors');
 const successors=x.successors.map(v=>id(v,'successor'));
 if(new Set(successors).size!==successors.length)throw new RangeError('duplicate successors');
 if(!Array.isArray(x.weights)||x.weights.length!==successors.length)throw new RangeError('aligned shares');
 const ledgerRef=id(x.ledgerRef,'ledgerRef'),negotiationRef=id(x.negotiationRef,'negotiationRef'),stockId=id(x.stockId,'stockId');
 const allocation=partitionInheritedStock(x.total,x.weights);
 const allocations=successors.map((successorId,i)=>({successorId,amount:allocation.allocations[i]}));
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'fully-allocated-stock',met:allocation.unallocated===0n}];
 const base=describeStochasticLaw({conditions,hazardPerYear:x.hazardPerYear,effects:['propose-inheritance-allocation']});
 return {lawId:'WL-SM11-INHERITANCE-ALLOCATION',...base,kind:x.kind,ledgerRef,negotiationRef,stockId,allocations,unallocated:allocation.unallocated,committed:false};
}
