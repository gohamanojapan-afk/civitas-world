// SM10 46,48–52. Proposal-only transitions, based on approval inventory summaries.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {proposeRegency} from './person-dynasty.mjs';
import {partitionInheritedStock} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const unique=(v,k)=>{if(!Array.isArray(v)||v.length<2)throw new RangeError(k);const a=v.map(i=>id(i,k));if(new Set(a).size!==a.length)throw new RangeError('duplicate '+k);return a};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateRegency(x){
 const r=refs(x,['officeId','institutionRef','incapacityAssessmentRef','authorityScopeRef']);
 const accepted=flag(x.accepted,'accepted'),reasonConfirmed=flag(x.reasonConfirmed,'reasonConfirmed');
 const eligible=evaluateConditions(x.conditions).eligible&&accepted&&reasonConfirmed;
 const regency=proposeRegency({...x,accepted:eligible});
 return propose('REGENCY',x,{...r,regency,automaticPermanentSuccession:false},'propose-regency',[{id:'regency-approved',met:accepted},{id:'reason-confirmed',met:reasonConfirmed}]);
}
export function evaluatePartitionInheritance(x){
 const heirs=unique(x.heirs,'heirs');
 const r=refs(x,['estateId','ledgerRef','inheritanceDecisionRef']);
 if(!Array.isArray(x.stocks)||!x.stocks.length)throw new TypeError('stocks');
 const seen=new Set();
 const allocations=x.stocks.map(s=>{
 const stockId=id(s.stockId,'stock');if(seen.has(stockId))throw new RangeError('duplicate stock');seen.add(stockId);
 if(!['asset','territorial-unit','exclusive-right'].includes(s.kind))throw new TypeError('kind');
 if(!Array.isArray(s.weights)||s.weights.length!==heirs.length)throw new RangeError('aligned heirs');
 const a=partitionInheritedStock(s.total,s.weights);
 return {stockId,kind:s.kind,total:s.total,allocations:heirs.map((heirId,i)=>({heirId,amount:a.allocations[i]})),unallocated:a.unallocated};
 });
 return propose('PARTITION-INHERITANCE',x,{...r,heirs,allocations,automaticStateMerger:false},'propose-partition-inheritance',[{id:'full-allocation',met:allocations.every(a=>a.unallocated===0n)},{id:'inheritance-approved',met:flag(x.approved,'approved')}]);
}
export function evaluatePersonalUnion(x){
 const r=refs(x,['rulerId','unionId','institutionalDecisionRef']);
 const stateIds=unique(x.stateIds,'state IDs');
 if(!Array.isArray(x.recognitions)||x.recognitions.length!==stateIds.length)throw new RangeError('aligned recognitions');
 const approved=x.recognitions.map((a,i)=>{if(a.stateId!==stateIds[i])throw new RangeError('recognition state mismatch');return flag(a.approved,'approval')});
 return propose('PERSONAL-UNION',x,{...r,stateIds,preserveStateIds:true,automaticFiscalMerger:false,automaticTerritorialMerger:false},'propose-personal-union',[{id:'all-institutions-recognize',met:approved.every(Boolean)}]);
}
export function evaluatePersonalUnionDissolution(x){
 const r=refs(x,['unionId','successionAssessmentRef','decisionRef']);
 const stateIds=unique(x.stateIds,'state IDs');
 const death=flag(x.rulerDeceased,'rulerDeceased'),divergence=flag(x.successionDiverges,'successionDiverges');
 return propose('PERSONAL-UNION-DISSOLUTION',x,{...r,stateIds,preserveStateIds:true,automaticDissolution:false},'propose-personal-union-review',[{id:'death-or-divergence',met:death||divergence}]);
}
export function evaluateDynastyReplacement(x){
 const r=refs(x,['stateId','priorDynastyId','nextDynastyId','administrationRef','debtLedgerRef','diplomaticHistoryRef','stateHistoryRef','decisionRef']);
 if(r.priorDynastyId===r.nextDynastyId)throw new RangeError('distinct dynasties');
 return propose('DYNASTY-REPLACEMENT',x,{...r,preserveStateId:true,automaticDebtCancellation:false,preserveHistoricalRecords:true},'propose-dynasty-replacement',[{id:'replacement-approved',met:flag(x.approved,'approved')}]);
}

// SM10 60–61: local reunification uses the existing SM11 law rather than a second hazard.
import {evaluateReunification} from './empire-transition-laws.mjs';
export function evaluateLocalReunification(x){
 const r=refs(x,['localCoalitionRef','centralInstitutionRef','formerDynastyRef','reorganizationRef']);
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'local-reunification-conditions',met:flag(x.localConditionsMet,'localConditionsMet')}];
 const result=evaluateReunification({...x,conditions});
 return {...result,...r,symbolicFormerDynastyPossible:true,automaticFormerDynastyRestoration:false,sourceModel:'SM-10',sourceOrdinals:[60,61]};
}
