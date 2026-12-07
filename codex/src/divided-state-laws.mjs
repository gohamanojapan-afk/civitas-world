// SM11 91–101,111,114–115: non-compulsory historical transitions.
// Approval summaries; numerical assessments remain with ME and state writes with controller.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {postSplitSupply,communityStability} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function proposal(name,x,evidence,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,committed:false};
}
export function evaluateExternalDivision(x){
 const r=refs(x,['stateId','externalDecisionRef','historicalBoundaryRef','residentPreferenceRef','rightsAssessmentRef']);
 if(!['war','occupation','international-treaty'].includes(x.origin))throw new TypeError('origin');
 if(!Array.isArray(x.successorIds)||x.successorIds.length<2)throw new RangeError('successors');
 const successorIds=x.successorIds.map(v=>id(v,'successor'));
 if(new Set(successorIds).size!==successorIds.length)throw new RangeError('duplicate successor');
 return proposal('EXTERNAL-DIVISION',x,{...r,origin:x.origin,successorIds,residentConsent:flag(x.residentConsent,'residentConsent'),automaticRecognition:false,automaticPopulationTransfer:false},'propose-external-division-review');
}
export function evaluateDividedStateDiplomacy(x){
 const r=refs(x,['firstStateId','secondStateId','historicalStateRef','relationshipAssessmentRef','decisionRef']);
 if(r.firstStateId===r.secondStateId)throw new RangeError('distinct states');
 if(!['cold-war','exchange','mutual-recognition','community'].includes(x.relationship))throw new TypeError('relationship');
 return proposal('DIVIDED-STATE-DIPLOMACY',x,{...r,relationship:x.relationship,automaticReunification:false},'propose-divided-state-diplomacy');
}
export function evaluateSupportDiscontinuity(x){
 const r=refs(x,['supporterId','recipientId','supportHistoryRef','collapseAssessmentRef','economicAssessmentRef','politicalAssessmentRef']);
 if(r.supporterId===r.recipientId)throw new RangeError('distinct parties');
 const before=postSplitSupply(x.domestic,x.trade,x.aidBefore),after=postSplitSupply(x.domestic,x.trade,x.aidAfter);
 return proposal('SUPPORT-DISCONTINUITY',x,{...r,before,after,automaticRegimeChange:false,automaticEconomicCollapse:false},'propose-support-discontinuity-review',[{id:'supporter-collapse',met:flag(x.supporterCollapsed,'supporterCollapsed')}]);
}
export function evaluateReDivision(x){
 const r=refs(x,['stateId','reunificationHistoryRef','institutionalAssessmentRef','decisionRef']);
 const stability=communityStability(x.stabilityAxes,x.weights);
 return proposal('RE-DIVISION',x,{...r,stability,preserveHistoricalLineage:true,fixedHistoricalCycle:false,automaticDivision:false},'propose-redivision-review',[{id:'prior-reunification',met:flag(x.previouslyReunified,'previouslyReunified')}]);
}

// SM11 100: use the existing diplomatic support gate rather than create a second hazard.
import {evaluateForeignSupportReview} from './diplomacy-obligation-laws.mjs';
export function evaluateDividedStateSupport(x){
 const r=refs(x,['historicalStateRef','divisionHistoryRef']);
 if(!['fiscal','military','diplomatic'].includes(x.channel))throw new TypeError('support channel');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'division-history-confirmed',met:flag(x.divisionHistoryConfirmed,'divisionHistoryConfirmed')}];
 const support=evaluateForeignSupportReview({...x,conditions});
 return {...support,...r,channel:x.channel,sourceOrdinals:[100],automaticReunification:false};
}
