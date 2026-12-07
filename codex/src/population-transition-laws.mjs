// SM03: movement and cultural continuity; proposals preserve existing identities.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {refugeeHazard,evacuationBalance,constrainedMigration,migrationTransitBalance,culturalDistance,socialIntegration,ethnicFormationScore,politicalMovementUtility,splitAdditiveStocks,mergeAdditiveStocks} from '../../engine/src/models/sm03.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateRefugeeMovement(x){
 const r=refs(x,['groupId','originId','destinationId','populationLedgerRef','assessmentRef','coefficientRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct regions');
 const hazardPerYear=refugeeHazard(x.base,x.severityResponse,x.vulnerabilityResponse,x.accessResponse);
 const capacity=constrainedMigration(x.desired,x.transport,x.finance,x.admission);
 const movement=evacuationBalance(x.population,x.desired,capacity);
 return propose('WL-SM03-REFUGEE-MOVEMENT',{...x,hazardPerYear},{...r,movement,automaticConflict:false,globalPopulationDelta:0},'propose-refugee-movement',[{id:'movement-feasible',met:movement.evacuated>0}]);
}
export function evaluateReturnMigration(x){
 const r=refs(x,['groupId','originId','destinationId','populationLedgerRef','safetyAssessmentRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct regions');
 const capacity=constrainedMigration(x.desired,x.transport,x.finance,x.admission);
 const next=migrationTransitBalance(x.origin,x.transit,x.destination,capacity,x.arrivals);
 const base=propose('WL-SM-03-RETURN-MIGRATION',x,{...r,capacity,globalPopulationDelta:0},'propose-return-migration',[{id:'return-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
 return {...base,proposedPopulation:base.eligible?next:null};
}
export function evaluateCulturalIntegration(x){
 const r=refs(x,['firstGroupId','secondGroupId','assessmentRef','coefficientRef']);
 if(r.firstGroupId===r.secondGroupId)throw new RangeError('distinct groups');
 const distance=culturalDistance(x.current,x.alpha,x.contact,x.trust,x.beta,x.separation,x.years);
 const axes=socialIntegration(x.axes,x.years);
 const base=propose('WL-SM03-CULTURAL-INTEGRATION',x,r,'propose-cultural-integration-review');
 return {...base,proposedDistance:base.eligible?distance:null,proposedIntegration:base.eligible?axes:null,automaticEthnicFusion:false};
}
export function evaluateEthnicIdentity(x){
 const r=refs(x,['candidateEthnicId','lineageRef','identityAssessmentRef','coefficientRef']);
 if(!['formation','branch','revival'].includes(x.mode))throw new TypeError('mode');
 if(!Array.isArray(x.parentIds)||!x.parentIds.length)throw new RangeError('lineage');
 const parentIds=x.parentIds.map(v=>id(v,'parent'));
 if(new Set(parentIds).size!==parentIds.length||(x.mode==='revival'?!parentIds.includes(r.candidateEthnicId):parentIds.includes(r.candidateEthnicId)))throw new RangeError('identity continuity');
 const score=ethnicFormationScore(x.values,x.weights);
 const lawId='WL-SM-03-ETHNIC-'+x.mode.toUpperCase();
 return propose(lawId,x,{...r,mode:x.mode,parentIds,score,preserveParentIds:true,automaticPopulationTransfer:false},'propose-ethnic-'+x.mode,[{id:'identity-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateEthnicPoliticalMovement(x){
 const r=refs(x,['groupId','stateId','movementId','assessmentRef']);
 const utility=politicalMovementUtility(x.values,x.weights);
 return propose('WL-SM03-ETHNIC-MOVEMENT',x,{...r,utility,automaticIndependence:false},'propose-ethnic-movement-review');
}
export function evaluateGroupStockChange(x){
 const r=refs(x,['firstGroupId','secondGroupId','ledgerRef','lineageRef','attributeAssessmentRef']);
 if(r.firstGroupId===r.secondGroupId)throw new RangeError('distinct groups');
 if(!Array.isArray(x.stockIds)||x.stockIds.length!==x.first.length||new Set(x.stockIds).size!==x.stockIds.length)throw new RangeError('aligned stocks');
 const stockIds=x.stockIds.map(v=>id(v,'stock'));
 let next;
 if(x.mode==='split')next=splitAdditiveStocks(x.first,x.transfers);
 else if(x.mode==='merge')next={merged:mergeAdditiveStocks(x.first,x.second)};
 else throw new TypeError('mode');
 const base=propose('WL-SM03-GROUP-STOCK-CHANGE',x,{...r,stockIds,mode:x.mode,preserveLineage:true,automaticEthnicFusion:false},'propose-group-stock-change',[{id:'group-change-approved',met:flag(x.approved,'approved')}]);
 return {...base,proposedStocks:base.eligible?next:null};
}
