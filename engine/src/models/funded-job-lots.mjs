// Pure integer feasibility calculation. No economic or sector-specific rules.
import {count} from './numeric.mjs'
export function fundedJobLotLimit({requestedLots,employerBudget,buyerBudget,employerCostPerLot,buyerCostPerLot,resourceLimits=[]}){
 for(const [k,v] of Object.entries({requestedLots,employerBudget,buyerBudget,employerCostPerLot,buyerCostPerLot}))count(v,k)
 if(!employerCostPerLot||!buyerCostPerLot)throw RangeError('positive lot funding required')
 for(const x of resourceLimits)count(x,'resource lot limit')
 return Math.min(requestedLots,Math.floor(employerBudget/employerCostPerLot),Math.floor(buyerBudget/buyerCostPerLot),...resourceLimits)
}
