const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const flag=x=>{if(typeof x!=='boolean')throw new TypeError('flag');return x};
const result=(name,data,effects=[])=>({lawId:'WL-SM18-'+name,hazard:null,...data,effects});
export function proposeEraReview(x){
 if(!['world','civilization','state','region'].includes(x.scope))throw new TypeError('scope');
 return result('ERA-REVIEW',{scope:x.scope,scopeId:id(x.scopeId),evidenceId:id(x.evidenceId),candidateName:id(x.candidateName),fixedSequence:false},flag(x.structuralChangeMet)&&flag(x.durationMet)?['propose-era-review']:[]);
}
export function describeEraInterpretation(x){return result('ERA-INTERPRETATION',{eraId:id(x.eraId),contemporaryName:id(x.contemporaryName),retrospectiveName:id(x.retrospectiveName),evidenceId:id(x.evidenceId)})}
export function describeCollectiveMemory(x){
 if(!['state','ethnicity','dynasty','religion','ideology','party','region','class'].includes(x.groupKind))throw new TypeError('groupKind');
 if(!Number.isFinite(x.strength)||x.strength<0)throw new RangeError('strength');
 return result('COLLECTIVE-MEMORY',{groupId:id(x.groupId),groupKind:x.groupKind,eventId:id(x.eventId),strength:x.strength,coefficientSource:'shared-SM12-SM17-unwired'});
}
export function proposeMemoryDiplomacy(x){
 if(!['gratitude','grievance','reconciliation'].includes(x.kind))throw new TypeError('kind');
 return result('MEMORY-DIPLOMACY',{from:id(x.from),to:id(x.to),eventId:id(x.eventId),kind:x.kind,eraseHistoricalFact:false},flag(x.assessmentMet)?['refer-to-SM12']:[]);
}
export function describeHistoricalClaim(x){
 if(!['fact','document','tradition','interpretation','claim','deliberate-falsehood'].includes(x.kind))throw new TypeError('kind');
 return result('HISTORICAL-CLAIM',{sourceId:id(x.sourceId),subjectId:id(x.subjectId),kind:x.kind,automaticValidation:false,automaticRightsChange:false,automaticTerritoryChange:false});
}
