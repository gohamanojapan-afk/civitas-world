// SM08 35,42–45,52,64–68: preserve population and faction identity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluatePartyFormation} from './political.mjs';
import {integerClassTransition,partyFormationCapacity,partyMergeUtility,partitionFactionMembership,coalitionMajority} from '../../engine/src/models/sm08.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateClassTransition(x){
 const r=refs(x,['groupId','populationLedgerRef','institutionRef']);
 if(!Array.isArray(x.classIds)||x.classIds.length!==11)throw new RangeError('eleven classes');
 const classIds=x.classIds.map(v=>id(v,'class'));
 if(new Set(classIds).size!==11)throw new RangeError('duplicate class');
 const next=integerClassTransition(x.population,x.matrix);
 const base=propose('WL-SM08-CLASS-TRANSITION',x,{...r,classIds},'propose-class-transition');
 return {...base,proposedPopulation:base.eligible?next:null,globalPopulationDelta:0};
}
export function assessPartyFormation(x){
 const r=refs(x,['candidatePartyId','organizationRef','coefficientRef']);
 const capacity=partyFormationCapacity(x.values,x.exponents);
 return {...evaluatePartyFormation(x),...r,capacity,committed:false};
}
export function evaluatePartyMerger(x){
 const r=refs(x,['firstPartyId','secondPartyId','mergedPartyId','lineageRef','agreementRef']);
 if(new Set([r.firstPartyId,r.secondPartyId,r.mergedPartyId]).size!==3)throw new RangeError('distinct parties');
 const utility=partyMergeUtility(x.scale,x.power,x.finance,x.conflict,x.identity);
 return propose('WL-SM08-PARTY-MERGER',x,{...r,utility,preserveParentFactions:true,automaticMerger:false},'propose-party-merger',[{id:'agreement-approved',met:flag(x.approved,'approved')}]);
}
export function evaluatePartySplit(x){
 const r=refs(x,['parentPartyId','lineageRef','decisionRef']);
 if(!Array.isArray(x.factions)||x.factions.length<2)throw new RangeError('factions');
 const ids=x.factions.map(f=>id(f.factionId,'faction'));
 if(new Set(ids).size!==ids.length)throw new RangeError('duplicate faction');
 const metric=x.metric??'members';if(!['members','supporters'].includes(metric))throw new RangeError('faction metric');
 const counts=partitionFactionMembership(x.total,x.factions.map(f=>f[metric]));
 return propose('WL-SM08-PARTY-SPLIT',x,{...r,metric,factions:ids.map((factionId,i)=>({factionId,[metric]:counts[i]})),preserveParentHistory:true},'propose-party-split',[{id:'split-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateCoalition(x){
 const r=refs(x,['legislatureId','agreementRef','decisionRef']);
 if(!Array.isArray(x.partyIds)||x.partyIds.length!==x.seats.length||new Set(x.partyIds).size!==x.partyIds.length)throw new RangeError('aligned parties');
 const partyIds=x.partyIds.map(v=>id(v,'party'));
 const seats=coalitionMajority(x.seats,x.members);
 return propose('WL-SM08-COALITION',x,{...r,memberIds:x.members.map(i=>partyIds[i]),...seats,minorityCoalitionAllowed:true,automaticGovernmentFormation:false},'propose-coalition',[{id:'agreement-approved',met:flag(x.approved,'approved')},{id:'members-present',met:x.members.length>0}]);
}
