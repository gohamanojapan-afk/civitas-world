// SM08 4–11,15–16,27–29,31–32: ideology is independent of party and state identity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {ideologyBirthHazard,ideologyProfile,ideologySupportAfter,hiddenSupportTransfer} from '../../engine/src/models/sm08.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateIdeologyBirth(x){
 const r=refs(x,['candidateIdeologyId','thinkerRef','knowledgeRef','socialAssessmentRef','coefficientRef']);
 const hazardPerYear=ideologyBirthHazard(x.base,x.K,x.C,x.G,x.E,x.D,x.alpha,x.beta,x.a,x.b,x.c);
 return propose('WL-SM08-IDEA-BIRTH',{...x,hazardPerYear},{...r,automaticPartyFormation:false},'propose-ideology-birth');
}
export function evaluateIdeologyDerivation(x){
 const r=refs(x,['candidateIdeologyId','lineageRef','challengeRef','coefficientRef']);
 if(!['derivation','fusion'].includes(x.mode))throw new TypeError('mode');
 if(!Array.isArray(x.parentIds)||x.parentIds.length<(x.mode==='fusion'?2:1)||x.parentIds.length!==x.parents.length)throw new RangeError('aligned parents');
 const parentIds=x.parentIds.map(v=>id(v,'parent'));
 if(new Set(parentIds).size!==parentIds.length||parentIds.includes(r.candidateIdeologyId))throw new RangeError('distinct lineage IDs');
 const profile=ideologyProfile(x.parents,x.weights,x.challenge,x.eta,x.innovation);
 return propose(x.mode==='fusion'?'WL-SM08-IDEA-FUSION':'WL-SM08-IDEA-DERIVATION',x,{...r,parentIds,profile,preserveParentHistory:true,automaticSupportTransfer:false},'propose-ideology-'+x.mode);
}
export function evaluateIdeologySupport(x){
 const r=refs(x,['groupId','populationRef','coefficientRef']);
 if(!Array.isArray(x.ideologyIds)||!x.ideologyIds.length||x.ideologyIds.length!==x.current.length)throw new RangeError('aligned ideology states');
 const ideologyIds=x.ideologyIds.map(v=>id(v,'ideology'));
 if(new Set(ideologyIds).size!==ideologyIds.length)throw new RangeError('duplicate ideology');
 const next=ideologySupportAfter(x.current,x.utilities,x.temperature,x.rate,x.years);
 const base=propose('WL-SM08-IDEOLOGY-SUPPORT',x,{...r,ideologyIds},'propose-ideology-support-change');
 return {...base,proposedShares:base.eligible?next:null,automaticPoliticalCompliance:false};
}
export function evaluateHiddenIdeology(x){
 const r=refs(x,['groupId','ideologyId','assessmentRef']);
 const next=hiddenSupportTransfer(x.publicCount,x.hiddenCount,x.toHidden,x.toPublic);
 const base=propose('WL-SM08-HIDDEN-IDEOLOGY',x,r,'propose-ideology-expression-change');
 return {...base,proposedCounts:base.eligible?next:null,totalSupportDelta:0};
}
export function evaluateIdeologyContinuity(x){
 const r=refs(x,['ideologyId','organizationRef','archiveRef','assessmentRef']);
 for(const k of ['supporters','activeOrganizations'])if(!Number.isSafeInteger(x[k])||x[k]<0)throw new RangeError(k);
 if(!['dormancy','revival','decline','international-spread'].includes(x.mode))throw new TypeError('mode');
 return propose('WL-SM08-IDEOLOGY-CONTINUITY',x,{...r,mode:x.mode,preserveIdeologyId:true,preserveHistory:true,supporters:x.supporters,activeOrganizations:x.activeOrganizations,automaticExtinction:false},'propose-ideology-continuity-review');
}
