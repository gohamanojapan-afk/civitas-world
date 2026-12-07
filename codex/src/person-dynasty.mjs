import {describeStochasticLaw} from './contract.mjs';
function id(v){if(typeof v!=='string'||!v)throw new TypeError('id');return v}
function flag(v){if(typeof v!=='boolean')throw new TypeError('boolean');return v}
function num(v){if(!Number.isFinite(v)||v<0)throw new RangeError('nonnegative finite value');return v}
export function proposePersonEmergence(x){const population=num(x.population);const hazard=num(x.hazardPerYear);if(!population&&hazard)throw new RangeError('empty population hazard');return {lawId:'WL-SM10-PERSON-EMERGENCE',groupId:id(x.groupId),personType:id(x.personType),populationDelta:0,...describeStochasticLaw({conditions:[{id:'population-exists',met:population>0}],hazardPerYear:hazard,effects:['propose-person-individualization']})}}
export function proposeDynastyBranch(x){const parent=id(x.parentDynastyId),child=id(x.childDynastyId);if(parent===child)throw new RangeError('distinct dynasty ids');return {lawId:'WL-SM10-DYNASTY-BRANCH',hazard:null,parentDynastyId:parent,childDynastyId:child,preserveParentHistory:true,effects:flag(x.accepted)?['propose-dynasty-branch']:[]}}
export function assessDynastyExtinction(x){return {lawId:'WL-SM10-DYNASTY-EXTINCTION',hazard:null,dynastyId:id(x.dynastyId),politicallyExtinct:flag(x.politicallyExtinct),bloodlineExtinct:flag(x.bloodlineExtinct),preserveHistory:true,effects:[]}}
export function proposeRegency(x){const ruler=id(x.rulerId),regent=id(x.regentId);if(ruler===regent)throw new RangeError('distinct persons');const reasons=['minority','illness','absence'];if(!reasons.includes(x.reason))throw new TypeError('reason');return {lawId:'WL-SM10-REGENCY',hazard:null,rulerId:ruler,regentId:regent,reason:x.reason,effects:flag(x.accepted)?['propose-regency']:[]}}
export function proposeRegencyOutcome(x){if(!['return-power','retain-effective-power'].includes(x.outcome))throw new TypeError('outcome');return {lawId:'WL-SM10-REGENCY-OUTCOME',hazard:null,regencyId:id(x.regencyId),outcome:x.outcome,effects:flag(x.accepted)?['propose-regency-outcome']:[]}}

// SM10 2–3: ME computes emergence rate; individualization is not population creation.
import {notablePersonRate} from '../../engine/src/models/sm10.mjs';
import {evaluateConditions} from './contract.mjs';
export function evaluatePersonEmergence(x){
 const groupId=id(x.groupId),personType=id(x.personType),coefficientRef=id(x.coefficientRef),populationRef=id(x.populationRef);
 if(!Number.isSafeInteger(x.population)||x.population<0||!Number.isSafeInteger(x.individualized)||x.individualized<0||x.individualized>x.population)throw new RangeError('population partition');
 const available=x.population-x.individualized;
 const hazardPerYear=notablePersonRate(available,x.baseRate,x.environment);
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'population-exists',met:available>0}];
 return {lawId:'WL-SM10-PERSON-EMERGENCE',...describeStochasticLaw({conditions,hazardPerYear,effects:['propose-person-individualization']}),groupId,personType,coefficientRef,populationRef,available,populationDelta:0,committed:false};
}
