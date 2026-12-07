// SM09 59,62,64,68: abstract simulation of religious policy consequences.
// Preserve population; migration is separate from affiliation and legal status.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateReligiousPolicy} from './religious-affiliation-laws.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const count=v=>{if(!Number.isSafeInteger(v)||v<0)throw new RangeError('integer population');return v};
export function evaluateReligiousRefugeeTransfer(x){
 const r=refs(x,['groupId','religionId','originId','destinationId','populationLedgerRef','displacementAssessmentRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct regions');
 const origin=count(x.originPopulation),destination=count(x.destinationPopulation),moved=count(x.moved);
 if(moved>origin||!Number.isSafeInteger(origin+destination))throw new RangeError('population balance');
 evaluateConditions(x.conditions);
 const base=describeStochasticLaw({conditions:[...x.conditions,{id:'displacement-confirmed',met:flag(x.displacementConfirmed,'displacementConfirmed')},{id:'movement-nonzero',met:moved>0}],hazardPerYear:x.hazardPerYear,effects:['propose-religious-refugee-transfer']});
 return {lawId:'WL-SM09-REFUGEE-TRANSFER',...base,...r,proposedPopulation:base.eligible?{origin:origin-moved,destination:destination+moved}:null,globalPopulationDelta:0,automaticConversion:false,committed:false};
}
export function evaluateReligiousStatePolicy(x){
 const result=evaluateReligiousPolicy(x);
 const stateReligionId=x.stateReligionId===null?null:id(x.stateReligionId,'stateReligionId');
 return {...result,stateReligionId,individualFaithRef:id(x.individualFaithRef,'individual faith'),institutionalSeparation:flag(x.institutionalSeparation,'institutionalSeparation'),automaticPersonalFaithChange:false};
}
export function evaluatePersecutionConsequences(x){
 const r=refs(x,['groupId','religionId','historicalEventRef','rightsAssessmentRef']);
 const outcomes=['decline','concealment','displacement','backlash'];
 if(!Array.isArray(x.assessedOutcomes)||new Set(x.assessedOutcomes).size!==x.assessedOutcomes.length||x.assessedOutcomes.some(v=>!outcomes.includes(v)))throw new TypeError('outcomes');
 evaluateConditions(x.conditions);
 const base=describeStochasticLaw({conditions:[...x.conditions,{id:'persecution-confirmed',met:flag(x.confirmed,'confirmed')}],hazardPerYear:x.hazardPerYear,effects:['propose-persecution-consequence-review']});
 return {lawId:'WL-SM09-PERSECUTION-CONSEQUENCES',...base,...r,assessedOutcomes:[...x.assessedOutcomes],automaticConversion:false,automaticDisplacement:false,preserveHistoricalRecord:true,committed:false};
}
