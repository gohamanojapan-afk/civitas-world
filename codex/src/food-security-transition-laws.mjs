// SM04 9,30,38–42,45–49: food security and recovery; no stock mutation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {cropSwitchUtility,reserveDepletionTime,famineSeverity,effectiveFoodAid,farmRecoveryCapacity,foodSurplus} from '../../engine/src/models/sm04.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCropSwitch(x){
 const r=refs(x,['farmId','currentCropId','candidateCropId','decisionRef','landRef']);
 if(r.currentCropId===r.candidateCropId)throw new RangeError('distinct crops');
 const utility=cropSwitchUtility(x.expectedProfit,x.cost,x.risk);
 return propose('WL-SM04-CROP-SWITCH',x,{...r,utility,automaticLandConversion:false},'propose-crop-switch',[{id:'switch-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateFoodDisruption(x){
 const r=refs(x,['regionId','commodityId','supplyRef','reserveRef']);
 const depletionTime=reserveDepletionTime(x.stock,x.supply,x.demand);
 return propose('WL-SM04-FOOD-DISRUPTION',x,{...r,depletionTime,automaticFamine:false},'propose-food-disruption-review');
}
export function evaluateFamineAssessment(x){
 const r=refs(x,['regionId','populationRef','nutritionRef','durationRef','coefficientRef']);
 if(!Number.isSafeInteger(x.affectedPopulation)||x.affectedPopulation<0||!Number.isFinite(x.durationYears)||x.durationYears<0)throw new RangeError('population or duration');
 const severity=famineSeverity(x.values,x.weights);
 return propose('WL-FAMINE',x,{...r,severity,affectedPopulation:x.affectedPopulation,durationYears:x.durationYears,automaticMortality:false},'propose-famine-review',[{id:'famine-conditions',met:flag(x.conditionsMet,'conditionsMet')},{id:'affected-population',met:x.affectedPopulation>0}]);
}
export function evaluateFoodRelief(x){
 const r=refs(x,['recipientRegionId','commodityId','shipmentRef','distributionRef','decisionRef']);
 const effective=effectiveFoodAid(x.offered,x.transport,x.distribution,x.reach);
 return propose('WL-SM04-FOOD-RELIEF',x,{...r,effective,automaticStockTransfer:false},'propose-food-relief',[{id:'relief-approved',met:flag(x.approved,'approved')},{id:'delivery-feasible',met:effective>0}]);
}
export function evaluateAgriculturalRecovery(x){
 const r=refs(x,['regionId','landRef','equipmentRef','skillRef','fundingRef']);
 const capacity=farmRecoveryCapacity(x.values);
 const surplus=foodSurplus(x.net,x.local,x.seed,x.reserve);
 return propose('WL-SM04-AGRICULTURAL-RECOVERY',x,{...r,capacity,surplus,automaticUrbanization:false},'propose-agricultural-recovery-review');
}

// SM04 11,38,45,47,49: independent food policy and structural transitions.
import {agriculturalInputFactor,cropOutput,foodAfterFlows,requiredFarmLabor} from '../../engine/src/models/sm04.mjs';
export function evaluateFoodPolicy(x){
 const r=refs(x,['stateId','commodityId','decisionRef','reserveLedgerRef']);
 if(!['subsidy','reserve-release','rationing','tariff','export-restriction'].includes(x.mode))throw new TypeError('mode');
 const next=x.mode==='reserve-release'?foodAfterFlows(x.flows):null;
 const base=propose('WL-SM04-FOOD-POLICY',x,{...r,mode:x.mode,automaticStockPosting:false},'propose-food-policy',[{id:'policy-approved',met:flag(x.approved,'approved')}]);
 return {...base,proposedStock:base.eligible?next:null};
}
export function evaluateAgriculturalTransition(x){
 const r=refs(x,['regionId','technologyRef','landRef','assessmentRef']);
 if(!['revolution','collapse'].includes(x.mode))throw new TypeError('mode');
 const before=cropOutput({...x.before,inputFactor:agriculturalInputFactor(x.before.inputs)});
 const after=cropOutput({...x.after,inputFactor:agriculturalInputFactor(x.after.inputs)});
 return propose('WL-SM04-AGRICULTURAL-TRANSITION',x,{...r,mode:x.mode,before,after,automaticCivilizationCollapse:false},'propose-agricultural-transition',[{id:'transition-assessed',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateFoodUrbanization(x){
 const r=refs(x,['regionId','populationRef','foodAssessmentRef','laborAssessmentRef']);
 const surplus=foodSurplus(x.net,x.local,x.seed,x.reserve);
 const requiredLabor=requiredFarmLabor(x.productionTarget,x.productivity);
 if(!Number.isSafeInteger(x.farmLabor)||x.farmLabor<0)throw new RangeError('farm labor');
 const availableLabor=requiredLabor===null?0:Math.max(0,x.farmLabor-Math.ceil(requiredLabor));
 return propose('WL-SM04-FOOD-URBANIZATION',x,{...r,surplus,requiredLabor,availableLabor,automaticMigration:false,automaticCityFormation:false},'propose-food-urbanization-review');
}
