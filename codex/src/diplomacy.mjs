import {describeStochasticLaw} from './contract.mjs';
const sources={'SM-10':['0574','7fdd8f766f63f60e740ac7983439c27ac7d650c9'],'SM-12':['0578','9e2bf840bf2851b9f7473f1f7a784ae6f3e6f9ca'],'SM-13':['0580','d93faf1693cce3c53dce1f05fa56f63c1263aa52']};
const rows=[["SM-12","RECONCILIATION",10,[15],["apology","compensation","historicalResearch","exchange","generationalChange","commonInterest"],"propose-reconciliation"],["SM-12","TREATY",26,[39],["benefit","cost","risk"],"propose-treaty"],["SM-12","ARBITRATION",42,[63],["neutrality","authority","trust","capacity"],"propose-arbitration"],["SM-12","COLD-WAR",47,[72],["militaryConflict","directWarCost"],"propose-cold-war"],["SM-12","DEESCALATION",53,[82],[],"propose-deescalation"],["SM-13","WAR",4,[6],["diplomaticCrisis","politicalDemand","negotiationFailure","warCost","domesticSupport","leaderJudgment"],"propose-war"],["SM-10","AUTHORITY-SANCTION",48,[84,85,89],["authority","dependency","thirdPartySupport","justification"],"propose-authority-sanction"],["SM-10","AUTHORITY-GRANT",44,[78],[],"propose-authority-grant"]];
export const laws=Object.freeze(Object.fromEntries(rows.map(([model,id,section,ordinals,factors,effect])=>[id,Object.freeze({id:'WL-'+model+'-'+id,source:Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/'+sources[model][0]+'-assistant.txt',blob:sources[model][1],section}),ordinals:Object.freeze(ordinals),factors:Object.freeze(factors),effect})])));
export const grantTypes=Object.freeze(['royal-recognition','state-recognition','title','religious-appointment','academic-accreditation','ideological-recognition','governance-delegation','authority-succession']);
export function evaluateDiplomacy(id,input){
 const law=Object.hasOwn(laws,id)?laws[id]:null;
 if(!law||!input||!input.factors||!Array.isArray(input.conditions))throw new TypeError('invalid input');
 for(const k of law.factors)if(!Number.isFinite(input.factors[k]))throw new TypeError('invalid factor '+k);
 const extra={};
 if(id==='AUTHORITY-SANCTION'){if(!Number.isInteger(input.stage)||input.stage<1||input.stage>8||!['person','dynasty','state','organization'].includes(input.targetType)||typeof input.targetId!=='string'||!input.targetId)throw new TypeError('invalid sanction');Object.assign(extra,{stage:input.stage,targetType:input.targetType,targetId:input.targetId});}
 if(id==='AUTHORITY-GRANT'){if(!grantTypes.includes(input.grantType))throw new TypeError('invalid grant');extra.grantType=input.grantType;}
 return {lawId:law.id,...describeStochasticLaw({conditions:input.conditions,hazardPerYear:input.hazardPerYear,effects:[law.effect]}),...extra};
}
