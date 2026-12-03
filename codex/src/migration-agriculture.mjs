import {describeStochasticLaw} from './contract.mjs';
function nonnegative(x,keys){for(const k of keys)if(!Number.isFinite(x[k])||x[k]<0)throw new RangeError(k)}
export function proposeRefugees(x){
 nonnegative(x,['severity','vulnerability','access','exposedPopulation','evacuationCapacity']);
 const result=describeStochasticLaw({conditions:[{id:'exposed',met:x.exposedPopulation>0},{id:'evacuation-access',met:x.access>0&&x.evacuationCapacity>0}],hazardPerYear:x.hazardPerYear,effects:['propose-refugee-movement']});
 return {lawId:'WL-SM03-REFUGEES',...result,maxMovable:Math.min(x.exposedPopulation,x.evacuationCapacity),preserveNonEvacuated:true};
}
export function assessRefugeeReception(x){
 for(const k of ['housingShortage','foodShortage','employmentShortage'])if(typeof x[k]!=='boolean')throw new TypeError(k);
 return {lawId:'WL-SM03-REFUGEE-RECEPTION',hazard:null,mode:'assessment-only',effects:Object.values([x.housingShortage,x.foodShortage,x.employmentShortage]).some(Boolean)?['evaluate-secondary-migration']:[],automaticConflict:false};
}
export function proposeCropSwitch(x){
 nonnegative(x,['availableArea','seedArea','equipmentArea','skillArea','contractArea','calendarArea','computedArea']);
 if(!Number.isFinite(x.utility)||typeof x.accepted!=='boolean'||typeof x.from!=='string'||!x.from||typeof x.to!=='string'||!x.to||x.from===x.to)throw new TypeError('crop decision');
 const cap=Math.min(x.availableArea,x.seedArea,x.equipmentArea,x.skillArea,x.contractArea,x.calendarArea);
 if(x.computedArea>cap)throw new RangeError('area exceeds capacity');
 return {lawId:'WL-SM04-CROP-SWITCH',hazard:null,mode:'decision-contract',from:x.from,to:x.to,proposedArea:x.accepted?x.computedArea:0,effects:x.accepted&&x.computedArea>0?['propose-crop-switch']:[]};
}
export function assessAgriculturalRevolution(x){
 for(const k of ['yieldPerArea','outputPerWorker','harvestStability','surplusRate','nonAgriculturalPopulation'])if(!Number.isFinite(x[k]))throw new TypeError(k);
 for(const k of ['sustainedChange','multipleTechnologies','assessmentMet','alreadyRecorded'])if(typeof x[k]!=='boolean')throw new TypeError(k);
 const eligible=x.sustainedChange&&x.multipleTechnologies&&x.assessmentMet&&!x.alreadyRecorded;
 return {lawId:'WL-SM04-AGRICULTURAL-REVOLUTION',hazard:null,mode:'historical-assessment',eligible,effects:eligible?['propose-legacy-record']:[]};
}
