// SM02 7,14,27,29,32: geography proposals preserve permanent tile identity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {landAreaResidual,landConversionProposal,resourceDiscoveryProbability,resourceReserveAfter,transportInvestmentNPV,transportCapacityBalance,generalizedTransportCost} from '../../engine/src/models/sm02.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateLandConversion(x){
 const r=refs(x,['tileId','landLedgerRef','decisionRef','assessmentRef']);
 if(!Array.isArray(x.areas)||x.areas.length!==8||!Number.isSafeInteger(x.from)||!Number.isSafeInteger(x.to)||x.from<0||x.from>=8||x.to<0||x.to>=8||x.from===x.to)throw new RangeError('land use indices');
 const residual=landAreaResidual(x.total,x.areas);
 if(Math.abs(residual)>1e-9*Math.max(1,x.total))throw new RangeError('area balance');
 const amount=landConversionProposal(x.areas[x.from],x.building,x.legal,x.funding,x.utility);
 const next=[...x.areas];next[x.from]-=amount;next[x.to]+=amount;
 const base=propose('WL-SM02-LAND-CONVERSION',x,{...r,amount,preserveTileId:true},'propose-land-conversion',[{id:'conversion-approved',met:flag(x.approved,'approved')}]);
 return {...base,proposedAreas:base.eligible?next:null};
}
export function evaluateResourceDiscovery(x){
 const r=refs(x,['tileId','resourceId','reserveLedgerRef','coefficientRef']);
 const gate=evaluateConditions(x.conditions);
 const potential=resourceDiscoveryProbability(x.base,x.factors,x.years);
 const reserves=resourceReserveAfter(x.actual,x.known,x.discovered,0);
 const eligible=gate.eligible&&x.discovered>0;
 return {lawId:'WL-RESOURCE-DISCOVERY',...r,eligible,unmet:[...gate.unmet,...(x.discovered>0?[]:['positive-discovery'])],probability:eligible?potential:0,years:x.years,proposedReserves:eligible?reserves:null,effects:eligible?['propose-resource-discovery']:[],committed:false};
}
export function evaluateTransportInvestment(x){
 const r=refs(x,['routeId','projectId','fundingRef','decisionRef']);
 const npv=transportInvestmentNPV(x.initial,x.benefits,x.costs,x.rate);
 return propose('WL-SM02-TRANSPORT-INVESTMENT',x,{...r,npv,automaticConstruction:false},'propose-transport-investment',[{id:'investment-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateRouteAlternatives(x){
 const r=refs(x,['originId','destinationId','networkRef','assessmentRef']);
 if(r.originId===r.destinationId||!Array.isArray(x.routes)||!x.routes.length)throw new RangeError('routes');
 const seen=new Set();
 const routes=x.routes.map(a=>{
 const routeId=id(a.routeId,'route');if(seen.has(routeId))throw new RangeError('duplicate route');seen.add(routeId);
 const cost=generalizedTransportCost(a.cost,a.time,a.risk,x.timeValue,x.riskValue,a.border,a.allowed);
 const capacity=transportCapacityBalance(a.capacity,a.quantities,a.conversion);
 return {routeId,cost,capacity,available:cost!==null&&capacity.remaining>0};
 });
 return propose('WL-SM02-ROUTE-ALTERNATIVES',x,{...r,routes,selectedRouteId:null,automaticShipment:false},'propose-route-review');
}
export function evaluateGeographicalChange(x){
 const r=refs(x,['tileId','assessmentRef','geographyLedgerRef','decisionRef']);
 if(!['sea-level','river-change','desertification','forest-change','reclamation'].includes(x.mode))throw new TypeError('mode');
 return propose('WL-SM02-GEOGRAPHICAL-CHANGE',x,{...r,mode:x.mode,preserveTileId:true,automaticPopulationLoss:false},'propose-geographical-change',[{id:'change-confirmed',met:flag(x.confirmed,'confirmed')}]);
}
