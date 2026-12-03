const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const flag=x=>{if(typeof x!=='boolean')throw new TypeError('flag');return x};
export const legacyGroups=Object.freeze(['state','empire','politics','integration','division','dynasty','diplomacy','peace','military','religion','ideology','economy','finance','industry','population','migration','science','medicine','environment','culture','rights','civilization','revival','person']);
export function proposeLegacyTransition(x){
 if(!legacyGroups.includes(x.group))throw new TypeError('group');
 const active=flag(x.active),entry=flag(x.entryMet),exit=flag(x.exitMet),duration=flag(x.durationMet);
 if(entry&&exit)throw new RangeError('conflicting assessments');
 const transition=active?(exit?'deactivate':'retain'):(entry&&duration?'establish':'retain');
 return {lawId:'WL-SM18-LEGACY-TRANSITION',hazard:null,subjectId:id(x.subjectId),kindId:id(x.kindId),group:x.group,evidenceId:id(x.evidenceId),transition,retainPriorRecords:true,effects:transition==='retain'?[]:[transition==='establish'?'propose-legacy-establishment':'propose-legacy-deactivation']};
}
export function describeMigrationEvidence(x){
 if(!Array.isArray(x.personIds))throw new TypeError('personIds');
 const unique=[...new Set(x.personIds.map(id))];
 return {lawId:'WL-SM18-MIGRATION-EVIDENCE',hazard:null,uniquePersonIds:unique,uniqueCount:unique.length,effects:[]};
}
export function describeHistoricalContinuity(x){return {lawId:'WL-SM18-CONTINUITY',hazard:null,worldUnified:flag(x.worldUnified),stateExtinct:flag(x.stateExtinct),civilizationCollapsed:flag(x.civilizationCollapsed),terminateHistory:false,effects:[]}}
export const civilizationAxes=Object.freeze(['agriculture','industry','transport','administration','education','health','knowledge','culture']);
export function describeCivilizationEra(x){
 if(!['golden','dark'].includes(x.kind))throw new TypeError('kind');
 const axes=Object.fromEntries(civilizationAxes.map(k=>{const v=x.axes[k];if(!Number.isFinite(v)||v<0)throw new RangeError('axis');return [k,v]}));
 return {lawId:'WL-SM18-CIVILIZATION-ERA',hazard:null,civilizationId:id(x.civilizationId),kind:x.kind,axes,stateExists:flag(x.stateExists),automaticCycle:false,effects:flag(x.assessmentMet)?['propose-civilization-era-review']:[]};
}
