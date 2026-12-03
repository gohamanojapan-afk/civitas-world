import {fraction,finite,nonnegative} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
// Candidate weighted utility; all coefficients supplied externally.
export function returnMigrationUtility(factors,weights){
 if(factors.length!==7||weights.length!==7)throw new RangeError('seven axes required')
 return finite(factors.reduce((s,v,i)=>s+fraction(v,'factor')*nonnegative(weights[i],'weight')*(i===6?-1:1),0),'utility')
}
export function ethnicRelationProfile(trust,affinity,exclusion,resentment,cooperation){
 const values={trust,affinity,exclusion,resentment,cooperation}
 for(const v of Object.values(values)){finite(v,'relation');if(v<0||v>100)throw new RangeError('relation range')}
 return values
}
export function socialContactProfile(residence,education,work,commerce,marriage,culture){
 return Object.fromEntries(Object.entries({residence,education,work,commerce,marriage,culture}).map(([k,v])=>[k,fraction(v,k)]))
}
// Candidate independent positive and negative experience hazards; no automatic assimilation.
export function trustAfterContact(trust,contact,positiveRate,negativeRate,years){
 fraction(trust,'trust');fraction(contact,'contact');nonnegative(positiveRate,'positive rate');nonnegative(negativeRate,'negative rate');nonnegative(years,'years')
 const sum=finite(positiveRate+negativeRate,'total rate');if(sum===0)return trust
 const p=hazardProbability(finite(contact*sum,'contact rate'),years)
 return trust+(positiveRate/sum-trust)*p
}
