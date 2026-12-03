import {describeStochasticLaw} from './contract.mjs';
function numbers(x,keys){for(const k of keys)if(!Number.isFinite(x[k])||x[k]<0)throw new RangeError(k)}
function bools(x,keys){for(const k of keys)if(typeof x[k]!=='boolean')throw new TypeError(k)}
function proposal(id,eligible,effects,extra={}){return {lawId:id,eligible,hazard:null,effects:eligible?effects:[],...extra}}
export function evaluateFirmFormation(x){
 numbers(x,['demand','capital','skills']);if(!Number.isFinite(x.expectedProfit))throw new TypeError('expectedProfit');
 bools(x,['institutionPermits']);return {lawId:'WL-SM05-FIRM-FORMATION',...describeStochasticLaw({conditions:[{id:'institution',met:x.institutionPermits}],hazardPerYear:x.hazardPerYear,effects:['propose-firm-formation']}),fixedCountLimit:null};
}
export function assessFirmDistress(x){
 bools(x,['cashShortage','insolvent','productionStopped','liquidationApproved']);
 return {lawId:'WL-SM05-FIRM-DISTRESS',hazard:null,flags:{cashShortage:x.cashShortage,insolvent:x.insolvent,productionStopped:x.productionStopped,liquidationApproved:x.liquidationApproved},effects:x.liquidationApproved?['propose-liquidation-review']:[],automaticAssetDeletion:false};
}
export function proposeFirmReorganization(x){
 bools(x,['accepted']);if(!['merger','acquisition','split','nationalization','privatization'].includes(x.kind))throw new TypeError('kind');
 if(!Array.isArray(x.firmIds)||x.firmIds.length<(x.kind==='merger'||x.kind==='acquisition'?2:1)||x.firmIds.some(i=>typeof i!=='string'||!i)||new Set(x.firmIds).size!==x.firmIds.length)throw new TypeError('firmIds');
 return proposal('WL-SM05-FIRM-REORGANIZATION',x.accepted,['propose-firm-reorganization'],{kind:x.kind,firmIds:[...x.firmIds],preserveAssets:true});
}
export function proposeAssetSuccession(x){
 bools(x,['accepted']);if(!Array.isArray(x.assetIds)||!x.assetIds.length||x.assetIds.some(i=>typeof i!=='string'||!i)||new Set(x.assetIds).size!==x.assetIds.length)throw new TypeError('assetIds');
 return proposal('WL-SM05-ASSET-SUCCESSION',x.accepted,['propose-asset-succession'],{assetIds:[...x.assetIds],automaticAssetDeletion:false});
}
export function assessFoodDisruption(x){
 numbers(x,['demand','domesticSupply','remainingImports','aid','reserves']);const shortage=Math.max(0,x.demand-x.domesticSupply-x.remainingImports-x.aid);
 return proposal('WL-SM04-FOOD-DISRUPTION',shortage>0,['evaluate-reserve-release','evaluate-rationing','evaluate-substitution'],{shortage,automaticPopulationLoss:false});
}
export function proposeFoodRelief(x){
 numbers(x,['offered','transportCapacity','distributionCapacity','reachableNeed','computedDelivery']);bools(x,['securityPermits']);
 const cap=x.securityPermits?Math.min(x.offered,x.transportCapacity,x.distributionCapacity,x.reachableNeed):0;
 if(x.computedDelivery>cap)throw new RangeError('delivery exceeds capacity');
 return proposal('WL-SM04-FOOD-RELIEF',x.computedDelivery>0,['propose-relief-delivery'],{quantity:x.computedDelivery});
}
export function assessFarmCollapse(x){
 const keys=['seeds','tools','irrigation','livestock','skills','transport','credit','landAdministration'];bools(x,keys);
 const lost=keys.filter(k=>!x[k]);return proposal('WL-SM04-FARM-COLLAPSE',lost.length>0,['evaluate-farm-capacity-loss'],{lost});
}
export function assessFarmRecovery(x){
 for(const k of ['seeds','labor','equipment','waterLand','knowledge','support','computedIndex'])if(!Number.isFinite(x[k])||x[k]<0||x[k]>1)throw new RangeError(k);
 bools(x,['calendarPermits','resourcesVerified']);return proposal('WL-SM04-FARM-RECOVERY',x.calendarPermits&&x.resourcesVerified&&x.computedIndex>0,['evaluate-farm-recovery'],{index:x.computedIndex});
}
export function proposeSupplyResponse(x){
 bools(x,['disrupted','accepted']);if(!['inventory-release','alternative-sourcing','substitute-product','production-change','investment'].includes(x.kind))throw new TypeError('kind');
 numbers(x,['cost','leadTime']);return proposal('WL-SM05-SUPPLY-RESPONSE',x.disrupted&&x.accepted,['propose-supply-response'],{kind:x.kind,cost:x.cost,leadTime:x.leadTime});
}
