// Existing resident grain classes are indices 2 and 3.
// Merchant stock is separate; leased resident grain remains resident-owned.
// Pure reconciliation, not a mutation of the annual classification.
export function reconcileMerchantGrain({residentLots,residentStock,merchantStock,leasedGrain,capacity}){
 if(!Array.isArray(residentLots)||residentLots.length!==6)throw RangeError('six resident food classes required')
 for(const v of [...residentLots,residentStock,merchantStock,leasedGrain,capacity])if(!Number.isSafeInteger(v)||v<0)throw RangeError('invalid food quantity')
 const total=residentLots.reduce((a,b)=>a+b,0),grain=residentLots[2]+residentLots[3]
 if(total!==residentStock||leasedGrain>grain||merchantStock+leasedGrain>capacity)throw RangeError('food ownership or capacity mismatch')
 const physicalFood=residentStock+merchantStock
 if(!Number.isSafeInteger(physicalFood))throw RangeError('food overflow')
 return {physicalFood,residentStock,merchantStock,residentGrain:grain,leasedGrain,unleasedResidentGrain:grain-leasedGrain,freeCapacity:capacity-merchantStock-leasedGrain}
}
// Explicit class-level transfers preserve the other resident food classes.
// Caller determines sale eligibility, reserve requirements and lease release.
export function transferMerchantGrain({residentLots,merchantStock,classIndex,quantity,direction}){
 if(!Array.isArray(residentLots)||residentLots.length!==6||![2,3].includes(classIndex)||!['purchase','sale'].includes(direction))throw RangeError('grain transfer')
 for(const v of [...residentLots,merchantStock,quantity])if(!Number.isSafeInteger(v)||v<0)throw RangeError('invalid grain quantity')
 const lots=[...residentLots],delta=direction==='purchase'?quantity:-quantity
 lots[classIndex]-=delta
 const stock=merchantStock+delta
 if(lots[classIndex]<0||stock<0||!Number.isSafeInteger(stock)||!Number.isSafeInteger(lots[classIndex]))throw RangeError('insufficient grain or overflow')
 return {residentLots:lots,merchantStock:stock}
}
