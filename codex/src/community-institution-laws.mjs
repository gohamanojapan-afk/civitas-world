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

// SM11 22: evaluate explicit ballots under supplied institution-specific rules.
// Thresholds are inputs, not newly introduced default model coefficients.
export function evaluateInstitutionBallots(x){
 const members=unique(x.members);
 const expected=x.procedure==='bicameral'?2:1;
 if(!Array.isArray(x.chambers)||x.chambers.length!==expected)throw new RangeError('chamber count');
 const chamberIds=unique(x.chambers.map(c=>c.chamberId));
 const chambers=x.chambers.map((c,i)=>{
  const electorate=unique(c.members);
  if(electorate.some(v=>!members.includes(v)))throw new RangeError('unknown electorate member');
  if(!Array.isArray(c.ballots)||c.ballots.length!==electorate.length)throw new RangeError('complete ballots required');
  const ballotIds=unique(c.ballots.map(b=>b.memberId));
  if(ballotIds.some(v=>!electorate.includes(v)))throw new RangeError('unknown ballot member');
  const ballots=new Map(c.ballots.map(b=>[b.memberId,flag(b.approve,'ballot')]));
  const weights=votingShares(c.population,c.economy,c.privilege,c.voteWeights);
  if(weights.length!==electorate.length)throw new RangeError('aligned electorate weights');
  const support=electorate.reduce((s,v,j)=>s+(ballots.get(v)?weights[j]:0),0);
  const rule=x.procedure==='bicameral'?c.rule:x.procedure;
  if(!['majority','unanimity','veto'].includes(rule))throw new TypeError('chamber rule');
  let passed;
  if(rule==='unanimity')passed=electorate.every(v=>ballots.get(v));
  else {
   if(!Number.isFinite(c.threshold)||c.threshold<0||c.threshold>1)throw new RangeError('explicit threshold');
   const inclusive=flag(c.inclusive,'threshold inclusion');
   passed=inclusive?support>=c.threshold:support>c.threshold;
   if(rule==='veto'){
    const vetoIds=unique(c.vetoIds);
    if(vetoIds.some(v=>!electorate.includes(v)))throw new RangeError('unknown veto holder');
    passed=passed&&vetoIds.every(v=>ballots.get(v));
   }
  }
  return {chamberId:chamberIds[i],rule,support,passed};
 });
 const procedurePassed=chambers.every(c=>c.passed);
 return {...evaluateInstitutionDecision({...x,procedurePassed}),procedurePassed,chambers};
}
