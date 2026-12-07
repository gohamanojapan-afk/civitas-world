const id=v=>{if(typeof v!=='string'||!v.trim())throw new TypeError('id');return v};
const result=(name,data)=>({lawId:'WL-SM13-'+name,...data,effects:[],committed:false});
export function describeLossCategories(x){return result('LOSS-CATEGORIES',{warId:id(x.warId),militaryRef:id(x.militaryRef),civilianRef:id(x.civilianRef),diseaseRef:id(x.diseaseRef),famineRef:id(x.famineRef),owner:'SM-03'})}
export function describePoliticalConsequences(x){return result('POLITICAL-CONSEQUENCES',{fatigueRef:id(x.fatigueRef),trustRef:id(x.trustRef),movementRef:id(x.movementRef),governmentRef:id(x.governmentRef),automaticTransition:false})}
export function describeCivilAdministration(x){return result('CIVIL-ADMINISTRATION',{regionId:id(x.regionId),taxRef:id(x.taxRef),justiceRef:id(x.justiceRef),servicesRef:id(x.servicesRef),owner:'SM-07'})}
export function describeAutonomyMovements(x){return result('AUTONOMY-MOVEMENTS',{regionId:id(x.regionId),autonomyRef:id(x.autonomyRef),independenceRef:id(x.independenceRef),restorationRef:id(x.restorationRef),automaticTransition:false})}
export function describePostwarOrder(x){return result('POSTWAR-ORDER',{treatyRef:id(x.treatyRef),diplomacyRef:id(x.diplomacyRef),communityRef:id(x.communityRef),influenceRef:id(x.influenceRef),owner:'SM-12'})}
export function reviewHistoricalMovement(x){const movementId=id(x.movementId),civilizationId=id(x.civilizationId),seen=new Map();for(const e of x.records){if(e.movementId!==movementId)continue;if(id(e.civilizationId)!==civilizationId)continue;const key=id(e.warId);if(!['ongoing','ceasefire','ended'].includes(e.status)||!['failure','success','unresolved'].includes(e.outcome))throw new TypeError('status');const value=e.status+':'+e.outcome;if(seen.has(key)&&seen.get(key)!==value)throw new RangeError('conflicting records');seen.set(key,value)}const failures=[...seen].filter(([,v])=>v==='ended:failure').map(([k])=>k);return result('HISTORICAL-MOVEMENT',{movementId,civilizationId,failures,reviewRequired:failures.length>=3,automaticAuthorityTransfer:false})}
export function describeAuthorityReview(x){return result('AUTHORITY-REVIEW',{movementId:id(x.movementId),reviewRef:id(x.reviewRef),authorityRef:id(x.authorityRef),relocationRef:id(x.relocationRef),reconstructionRef:id(x.reconstructionRef),automaticTransfer:false})}

// SM-13 J105–107: derive eligibility from the distinct ended failures,
// not a caller-supplied count. Authority decisions remain external.
export function evaluateLiberationAuthorityReview(x){
 const history=reviewHistoricalMovement(x);
 if(!history.reviewRequired)return result('LIBERATION-AUTHORITY-ELIGIBILITY',{
  movementId:history.movementId,civilizationId:history.civilizationId,failures:history.failures,
  eligible:false,referral:null,automaticTransfer:false
 });
 const referral=describeAuthorityReview({...x,movementId:history.movementId});
 return result('LIBERATION-AUTHORITY-ELIGIBILITY',{
  movementId:history.movementId,civilizationId:history.civilizationId,failures:history.failures,
  eligible:true,referral,automaticTransfer:false
 });
}
