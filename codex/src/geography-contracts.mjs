// Source: SM02 sections 7 and 27. Calculations remain in ME.
export function proposeLandConversion(x){
 const keys=['availableArea','constructionArea','legalArea','fundedArea','computedFlow'];
 for(const k of keys)if(!Number.isFinite(x[k])||x[k]<0)throw new RangeError(k);
 if(typeof x.from!=='string'||!x.from||typeof x.to!=='string'||!x.to||x.from===x.to)throw new TypeError('land uses');
 const cap=Math.min(x.availableArea,x.constructionArea,x.legalArea,x.fundedArea);
 if(x.computedFlow>cap)throw new RangeError('flow exceeds constraints');
 return {lawId:'WL-SM02-LAND-CONVERSION',mode:'continuous-flow-contract',hazard:null,proposedArea:x.computedFlow,from:x.from,to:x.to,effects:x.computedFlow>0?['propose-land-transfer']:[]};
}
export function proposeTransportInvestment(x){
 for(const k of ['actualDemand','futureDemand','npv','policyValue'])if(!Number.isFinite(x[k]))throw new TypeError(k);
 if(x.actualDemand<0||x.futureDemand<0||typeof x.decisionAccepted!=='boolean'||typeof x.projectId!=='string'||!x.projectId)throw new TypeError('invalid project');
 return {lawId:'WL-SM02-TRANSPORT-INVESTMENT',mode:'decision-contract',hazard:null,projectId:x.projectId,effects:x.decisionAccepted?['propose-transport-investment']:[]};
}
