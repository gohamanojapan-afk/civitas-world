// Pure plan: labor is measured in integer units chosen by the caller.
// Expense recipients must be registered industrial inventory accounts.
// The caller must share the labor budget with other regional activities.
export function planMerchantExpenses({payer,capital,reserve=0,availableLabor,requiredLabor,expenses=[]}){
 for(const [k,v] of Object.entries({capital,reserve,availableLabor,requiredLabor}))if(!Number.isSafeInteger(v)||v<0)throw RangeError(k)
 if(typeof payer!=='string'||!payer||!Array.isArray(expenses))throw TypeError('expense accounts')
 let total=0
 const operations=[]
 for(const {recipient,amount} of expenses){
  if(typeof recipient!=='string'||!recipient||recipient===payer)throw RangeError('expense recipient')
  if(!Number.isSafeInteger(amount)||amount<0)throw RangeError('expense amount')
  total+=amount
  if(!Number.isSafeInteger(total))throw RangeError('expense overflow')
  if(amount)operations.push({kind:'moveIndustrialStock',from:payer,to:recipient,amount})
 }
 const accepted=requiredLabor<=availableLabor&&total<=capital-reserve
 return {accepted,total:accepted?total:0,capitalAfter:accepted?capital-total:capital,laborUsed:accepted?requiredLabor:0,laborRemaining:availableLabor-(accepted?requiredLabor:0),operations:accepted?operations:[]}
}
