// SM09 84–86,98–104: sacred sites and historical continuity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {pilgrimageDemand,feasiblePilgrimage,religionSurvival,religiousRevivalCapacity} from '../../engine/src/models/sm09.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateSacredSiteAccess(x){
 const r=refs(x,['siteId','religionId','ownershipRef','controlRef','managementRef','accessPolicyRef','coefficientRef']);
 const demand=pilgrimageDemand(x.population,x.participation,x.cost,x.beta,x.attraction,x.access);
 const feasible=feasiblePilgrimage(demand,x.transport,x.lodging,x.funding,x.entry);
 return propose('WL-SM09-SACRED-SITE-ACCESS',x,{...r,demand,feasible,automaticOwnershipChange:false,automaticReligiousConflict:false},'propose-sacred-site-access-review');
}
export function evaluateSacredSiteManagement(x){
 const r=refs(x,['siteId','managementAgreementRef','ownershipRef','controlRef','accessRightsRef']);
 if(!['joint-management','neutralization','international-protection'].includes(x.mode))throw new TypeError('mode');
 return propose('WL-SM09-SACRED-SITE-MANAGEMENT',x,{...r,mode:x.mode,automaticSovereigntyTransfer:false},'propose-sacred-site-management',[{id:'management-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateReligionContinuity(x){
 const r=refs(x,['religionId','scriptureRef','memoryRef','traditionRef','coefficientRef']);
 const survival=religionSurvival(x.survivalAxes,x.weights);
 for(const k of ['followers','activeOrganizations'])if(!Number.isSafeInteger(x[k])||x[k]<0)throw new RangeError(k);
 const before=x.before,after=x.after;
 for(const v of [before,after])if(!Array.isArray(v)||v.length!==4||v.some(n=>!Number.isFinite(n)||n<0||n>1))throw new RangeError('four normalized dimensions');
 const decliningAxes=after.flatMap((v,i)=>v<before[i]?[i]:[]);
 const status=x.followers===0?'community-absent':x.activeOrganizations===0?'dormant-organization':'active';
 return propose('WL-SM09-RELIGION-CONTINUITY',x,{...r,survival,status,decliningAxes,preserveReligionId:true,preserveRecords:true,automaticExtinction:false},'propose-religion-continuity-review');
}
export function evaluateReligionRevival(x){
 const r=refs(x,['historicalReligionId','candidateReligionId','scriptureRef','diasporaRef','socialDemandRef','coefficientRef']);
 if(!['revival','new-formation'].includes(x.mode))throw new TypeError('mode');
 if((x.mode==='revival')!==(r.historicalReligionId===r.candidateReligionId))throw new RangeError('identity mode');
 const capacity=religiousRevivalCapacity(x.values,x.weights);
 return propose('WL-SM-09-REVIVAL',x,{...r,mode:x.mode,capacity,preserveHistoricalId:true,automaticConversion:false},'propose-religion-revival',[{id:'revival-approved',met:flag(x.approved,'approved')}]);
}

// SM09 86,103–104: referrals retain the owning model's responsibility.
import {evaluateIdeologicalCooperation,evaluateLegitimacyCompetition} from './diplomacy-evolution-laws.mjs';
import {exileRetainedResources} from '../../engine/src/models/sm10.mjs';
export function evaluateReligiousDiplomacy(x){
 const r=refs(x,['religiousAffinityRef','religiousAuthorityRef','historicalMemoryRef']);
 if(!['cooperation','competition'].includes(x.mode))throw new TypeError('mode');
 const result=x.mode==='cooperation'?evaluateIdeologicalCooperation(x):evaluateLegitimacyCompetition(x);
 return {...result,...r,mode:x.mode,automaticReligiousConflict:false,sourceOrdinals:[86]};
}
export function evaluateReligiousExile(x){
 const r=refs(x,['organizationId','religionId','originId','destinationId','ledgerRef','decisionRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct locations');
 if(!Array.isArray(x.resources))throw new TypeError('resources');
 const seen=new Set();
 const records=x.resources.map(a=>{
 const resourceId=id(a.resourceId,'resource');if(seen.has(resourceId))throw new RangeError('duplicate resource');seen.add(resourceId);
 if(['land','building','holy-site'].includes(a.kind)&&a.movable!==false)throw new RangeError('immovable resource');
 return {...a,resourceId};
 });
 const retained=exileRetainedResources(records.map(a=>a.stock),records.map(a=>a.retention),records.map(a=>a.movable));
 return propose('WL-SM09-RELIGIOUS-EXILE',x,{...r,resources:records.map((a,i)=>({resourceId:a.resourceId,retained:retained[i]})),preserveReligionId:true,automaticStateRecognition:false},'propose-religious-exile',[{id:'exile-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateReligiousCivilizationRevival(x){
 const r=refs(x,['civilizationId','organizationRef','sacredSiteRef','knowledgeRef','lineageRef']);
 const capacity=religiousRevivalCapacity(x.values,x.weights);
 return propose('WL-SM09-CIVILIZATION-REVIVAL',x,{...r,capacity,preserveLineage:true,automaticStateFormation:false},'propose-civilization-revival-review',[{id:'revival-conditions',met:flag(x.revivalConditionsMet,'revivalConditionsMet')}]);
}
