// SM10 13,18–23: personal and family transitions independent of state identity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {proposeDynastyBranch} from './person-dynasty.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluatePersonMigration(x){
 const r=refs(x,['personId','originId','destinationId','populationLedgerRef','decisionRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct locations');
 if(!['employment','marriage','exile','education'].includes(x.reason))throw new TypeError('reason');
 return propose('PERSON-MIGRATION',x,{...r,reason:x.reason,globalPopulationDelta:0,preservePersonId:true},'propose-person-migration');
}
export function evaluateFamilyFormation(x){
 const r=refs(x,['founderId','familyId','socialStatusRef','privateAssetRef','organizationRef','achievementRef']);
 return propose('FAMILY-FORMATION',x,{...r,automaticStateFormation:false,automaticPublicAssetTransfer:false},'propose-family-formation');
}
export function evaluateAdoptiveSuccession(x){
 const r=refs(x,['personId','familyId','legalRecognitionRef','biologicalLineageRef','nameSuccessionRef']);
 return propose('ADOPTIVE-SUCCESSION',x,{...r,preserveBiologicalLineage:true,automaticOfficeSuccession:false},'propose-adoptive-succession',[{id:'legal-recognition',met:flag(x.legallyRecognized,'legallyRecognized')}]);
}
export function evaluateDynastyBranch(x){
 const r=refs(x,['lineageRef','familyDecisionRef']);
 const accepted=flag(x.accepted,'accepted');
 const eligible=evaluateConditions(x.conditions).eligible&&accepted;
 const branch=proposeDynastyBranch({...x,accepted:eligible});
 return propose('DYNASTY-BRANCH',x,{...r,branch,preserveParentHistory:true},'propose-dynasty-branch',[{id:'branch-accepted',met:accepted}]);
}
export function evaluateDynasticMarriage(x){
 const r=refs(x,['firstPersonId','secondPersonId','firstDynastyId','secondDynastyId','marriageDecisionRef','diplomaticAssessmentRef','successionAssessmentRef']);
 if(r.firstPersonId===r.secondPersonId||r.firstDynastyId===r.secondDynastyId)throw new RangeError('distinct parties');
 return propose('DYNASTIC-MARRIAGE',x,{...r,automaticStateMerger:false,automaticSuccession:false},'propose-dynastic-marriage-review',[{id:'marriage-accepted',met:flag(x.accepted,'accepted')}]);
}
