// SM05 1,2,8,11,12: urban development is reversible, not a fixed hierarchy.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {physicalUrbanCapacity,urbanAgglomeration,urbanCongestion,urbanLinkage,urbanAttractiveness} from '../../engine/src/models/sm05.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const levels=['settlement','village','town','small-town','small-city','medium-city','large-city','metropolitan'];
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCityFormation(x){
 const r=refs(x,['candidateCityId','locationId','populationRef','assessmentRef','coefficientRef']);
 if(!Number.isSafeInteger(x.population)||x.population<0)throw new RangeError('population');
 const capacity=physicalUrbanCapacity(x.capacity);
 const attraction=urbanAttractiveness(x.attraction,x.weights);
 return propose('WL-SM-05-CITY-FORMATION',x,{...r,capacity,attraction,population:x.population,automaticStateFormation:false},'propose-city-formation',[{id:'formation-conditions',met:flag(x.conditionsMet,'conditionsMet')},{id:'population-present',met:x.population>0}]);
}
export function evaluateUrbanHierarchy(x){
 const r=refs(x,['cityId','assessmentRef','coefficientRef']);
 if(!levels.includes(x.currentLevel)||!levels.includes(x.candidateLevel))throw new TypeError('urban level');
 const capacity=physicalUrbanCapacity(x.capacity);
 const agglomeration=urbanAgglomeration(x.population,x.referencePopulation,x.agglomerationCoefficient);
 const congestion=urbanCongestion(x.population,x.infrastructureCapacity,x.congestionCoefficient);
 return propose('WL-SM05-URBAN-HIERARCHY',x,{...r,currentLevel:x.currentLevel,candidateLevel:x.candidateLevel,capacity,agglomeration,congestion,preserveCityId:true,automaticPopulationChange:false},'propose-urban-hierarchy-change',[{id:'level-change',met:x.currentLevel!==x.candidateLevel},{id:'classification-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateMetropolitanFormation(x){
 const r=refs(x,['candidateMetroId','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.cityIds)||x.cityIds.length<2)throw new RangeError('multiple cities');
 const cityIds=x.cityIds.map(v=>id(v,'city'));
 if(new Set(cityIds).size!==cityIds.length)throw new RangeError('duplicate city');
 const linkage=urbanLinkage(x.values,x.weights);
 return propose('WL-SM-05-METROPOLITAN-FORMATION',x,{...r,cityIds,linkage,automaticAdministrativeMerger:false},'propose-metropolitan-formation',[{id:'linkage-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateUrbanRecovery(x){
 const r=refs(x,['cityId','infrastructureRef','heritageRef','industryRef','transportRef','assessmentRef']);
 if(!['decline','recovery'].includes(x.mode))throw new TypeError('mode');
 const before=physicalUrbanCapacity(x.before),after=physicalUrbanCapacity(x.after);
 return propose('WL-SM05-URBAN-RECOVERY',x,{...r,mode:x.mode,before,after,preserveCityId:true,automaticPopulationChange:false},'propose-urban-recovery-review');
}
