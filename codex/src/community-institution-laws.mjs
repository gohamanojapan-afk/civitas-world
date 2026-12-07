// SM11 14–15,21–25,28,30,38. Approval inventory summaries.
// Voting weights and effective influence are computed by the existing ME layer.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {votingShares,effectiveInfluenceShares} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const unique=v=>{if(!Array.isArray(v)||!v.length)throw new TypeError('members');const a=v.map(x=>id(x,'member'));if(new Set(a).size!==a.length)throw new RangeError('duplicate members');return a};
function propose(name,x,evidence,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,committed:false};
}
export function evaluateJointInstitution(x){
 const r=refs(x,['communityId','institutionId','institutionTypeRef','legalAuthorityRef','financeRef','personnelRef','capacityRef']);
 return propose('JOINT-INSTITUTION',x,{...r,automaticAuthorityTransfer:false},'propose-joint-institution');
}
export function evaluateInstitutionDecision(x){
 const r=refs(x,['institutionId','motionId','procedureRef','coefficientRef']);
 if(!['majority','unanimity','veto','bicameral'].includes(x.procedure))throw new TypeError('procedure');
 const members=unique(x.members);
 for(const k of ['population','economy','privilege','influenceProfiles'])if(!Array.isArray(x[k])||x[k].length!==members.length)throw new RangeError('aligned '+k);
 const votes=votingShares(x.population,x.economy,x.privilege,x.voteWeights);
 const influence=effectiveInfluenceShares(x.influenceProfiles,x.influenceWeights);
 // Passage is assessed under the approved institution-specific procedure; no invented thresholds.
 const passed=flag(x.procedurePassed,'procedurePassed');
 return propose('INSTITUTION-DECISION',x,{...r,procedure:x.procedure,members,votes,influence,automaticImplementation:false},'propose-institution-decision',[{id:'procedure-passed',met:passed}]);
}
export function evaluateHegemonyChange(x){
 const r=refs(x,['communityId','priorCenterRef','influenceAssessmentRef','decisionRef','dependencyAssessmentRef']);
 const members=unique(x.members);
 if(!Array.isArray(x.influenceProfiles)||x.influenceProfiles.length!==members.length)throw new RangeError('aligned influence profiles');
 const influence=effectiveInfluenceShares(x.influenceProfiles,x.influenceWeights);
 const leadingIds=influence===null?[]:members.filter((_,i)=>influence[i]===Math.max(...influence));
 return propose('HEGEMONY-CHANGE',x,{...r,members,influence,leadingIds,automaticHegemony:false,automaticPoliticalCompliance:false},'propose-hegemony-review',[{id:'defined-influence',met:influence!==null}]);
}
export function evaluateHegemonyWithdrawal(x){
 return propose('HEGEMONY-WITHDRAWAL',x,{...refs(x,['communityId','memberId','burdenAssessmentRef','withdrawalDecisionRef','obligationsRef']),automaticExit:false,automaticDebtCancellation:false},'propose-hegemony-withdrawal');
}
export function evaluateCurrencyIntegration(x){
 const r=refs(x,['communityId','currencyProposalRef','centralBankRef','fiscalIntegrationRef','costAssessmentRef']);
 const dimensions={commonCurrency:flag(x.commonCurrency,'commonCurrency'),centralBank:flag(x.centralBank,'centralBank'),fiscalIntegration:flag(x.fiscalIntegration,'fiscalIntegration')};
 return propose('CURRENCY-INTEGRATION',x,{...r,dimensions,automaticPoliticalIntegration:false},'propose-currency-integration');
}
