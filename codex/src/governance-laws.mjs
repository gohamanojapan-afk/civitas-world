function bool(x,keys){for(const k of keys)if(typeof x[k]!=='boolean')throw new TypeError(k)}
function finite(x,keys){for(const k of keys)if(!Number.isFinite(x[k]))throw new TypeError(k)}
export function assessTerritorialControl(x){bool(x,['legalTitle','militaryControl','administrativeControl','residentSupport']);return {lawId:'WL-SM07-TERRITORIAL-CONTROL',hazard:null,mode:'assessment-only',dimensions:{legalTitle:x.legalTitle,militaryControl:x.militaryControl,administrativeControl:x.administrativeControl,residentSupport:x.residentSupport},effects:[]}}
export const legitimacyAxes=Object.freeze(['historical','dynastic','religious','popular','legal','performance','international','authority']);
export function assessLegitimacy(x){finite(x,legitimacyAxes);return {lawId:'WL-SM07-LEGITIMACY',hazard:null,mode:'assessment-only',axes:Object.fromEntries(legitimacyAxes.map(k=>[k,x[k]])),effects:[]}}
export function assessPoliticalSupport(x){finite(x,['stateSupport','governmentSupport']);return {lawId:'WL-SM07-POLITICAL-SUPPORT',hazard:null,mode:'assessment-only',stateSupport:x.stateSupport,governmentSupport:x.governmentSupport,effects:[]}}
export function proposeGovernanceBalance(x){finite(x,['centralUtility','localUtility']);bool(x,['accepted']);if(!['centralize','decentralize','retain'].includes(x.kind))throw new TypeError('kind');return {lawId:'WL-SM07-GOVERNANCE-BALANCE',hazard:null,mode:'decision-contract',kind:x.kind,automaticCollapse:false,effects:x.accepted&&x.kind!=='retain'?['propose-governance-adjustment']:[]}}
export function assessStateCollapse(x){bool(x,['centralAuthorityLost','collapseAssessmentMet']);const keys=['administration','finance','security','judiciary'];bool(x.functions,keys);const lost=keys.filter(k=>!x.functions[k]);const eligible=x.centralAuthorityLost&&x.collapseAssessmentMet;return {lawId:'WL-SM07-STATE-COLLAPSE',hazard:null,mode:'assessment-only',lost,eligible,automaticCivilizationCollapse:false,preserveHistoricalIdentity:true,effects:[...(lost.length?['evaluate-function-loss']:[]),...(eligible?['propose-state-collapse-review']:[])]}}

// SM07 38,56,61–65,79–82: numerical governance assessment and conditional proposals.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {legitimacyAfter,legitimacyEvaluation,autonomyProfile,centralizationUtility,decentralizationUtility,separationHazard,stateFunctionTrajectory} from '../../engine/src/models/sm07.mjs';
const requiredId=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const requiredFlag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const evidence=(x,keys)=>Object.fromEntries(keys.map(k=>[k,requiredId(x[k],k)]));
function governanceProposal(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateLegitimacyRecovery(x){
 const r=evidence(x,['stateId','observerId','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.axes)||x.axes.length!==8)throw new RangeError('eight legitimacy axes');
 const before=x.axes.map(a=>a.current);
 const after=x.axes.map(a=>legitimacyAfter(a.current,a.achievement,a.failure,a.gain,a.loss,x.years));
 const priorScore=legitimacyEvaluation(before,x.weights),nextScore=legitimacyEvaluation(after,x.weights);
 const base=governanceProposal('WL-SM07-LEGITIMACY-RECOVERY',x,{...r,before,priorScore},'propose-legitimacy-recovery');
 return {...base,proposedAxes:base.eligible?after:null,proposedScore:base.eligible?nextScore:null,automaticGovernmentSupport:false};
}
export function evaluateGovernanceAdjustment(x){
 const r=evidence(x,['stateId','regionId','institutionRef','decisionRef','coefficientRef']);
 const centralUtility=centralizationUtility(...x.centralDrivers),localUtility=decentralizationUtility(...x.localDrivers);
 const decision=proposeGovernanceBalance({...x,centralUtility,localUtility});
 return governanceProposal(decision.lawId,x,{...r,centralUtility,localUtility,kind:decision.kind,automaticCollapse:false},'propose-governance-adjustment',[{id:'adjustment-approved',met:decision.effects.length>0}]);
}
export function evaluateLocalSeparation(x){
 const r=evidence(x,['stateId','regionId','assessmentRef','coefficientRef']);
 const profile=autonomyProfile(x.legal,x.effective);
 const hazardPerYear=separationHazard(x.base,x.sensitivity,x.separateUtility,x.stayUtility);
 return governanceProposal('WL-SM-07-LOCAL-SEPARATION',{...x,hazardPerYear},{...r,profile,automaticIndependence:false},'propose-local-separation',[{id:'separation-conditions',met:requiredFlag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateStateFunctionChange(x){
 const r=evidence(x,['stateId','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.functions)||!x.functions.length)throw new RangeError('functions');
 const functionIds=x.functions.map(a=>requiredId(a.functionId,'functionId'));
 if(new Set(functionIds).size!==functionIds.length)throw new RangeError('duplicate function');
 const values=stateFunctionTrajectory(x.functions,x.years);
 const base=governanceProposal('WL-SM07-STATE-FUNCTION-CHANGE',x,{...r,functionIds},'propose-state-function-change');
 return {...base,proposedFunctions:base.eligible?functionIds.map((functionId,i)=>({functionId,value:values[i]})):null,automaticStateCollapse:false,preserveHistoricalIdentity:true};
}
