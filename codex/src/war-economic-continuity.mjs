const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const amount=x=>{if(!Number.isFinite(x)||x<0)throw new RangeError('amount');return x};
const count=x=>{if(!Number.isSafeInteger(x)||x<0)throw new RangeError('population');return x};
const result=(name,data)=>({lawId:'WL-SM13-'+name,hazard:null,...data,effects:[]});
export function validatePopulationPartition(x){const total=count(x.total),civilian=count(x.civilian),military=count(x.military);if(civilian+military!==total)throw new RangeError('population conservation');return result('POPULATION-PARTITION',{total,civilian,military,owner:'SM-03',committed:false})}
export function describeCivilianEmploymentChange(x){return result('EMPLOYMENT-CHANGE',{regionId:id(x.regionId),before:count(x.before),after:count(x.after),employmentRef:id(x.employmentRef),populationCreated:0})}
export function describePublicBudgetCompetition(x){return result('BUDGET-COMPETITION',{regionId:id(x.regionId),publicServices:amount(x.publicServices),otherExpenditure:amount(x.otherExpenditure),ledgerRef:id(x.ledgerRef),owner:'SM-06',committed:false})}
export function describeWarDebtContinuity(x){return result('DEBT-CONTINUITY',{warId:id(x.warId),debtId:id(x.debtId),outstanding:amount(x.outstanding),ledgerRef:id(x.ledgerRef),automaticCancellation:false})}
export function describePostwarWelfare(x){return result('POSTWAR-WELFARE',{regionId:id(x.regionId),beneficiaryRef:id(x.beneficiaryRef),employmentRef:id(x.employmentRef),expenditure:amount(x.expenditure),ledgerRef:id(x.ledgerRef),committed:false})}
export function describeRegionalConflictEvidence(x){return result('REGIONAL-CONFLICT-EVIDENCE',{warId:id(x.warId),regionId:id(x.regionId),assessmentRef:id(x.assessmentRef),administrationRef:id(x.administrationRef),residentSupportRef:id(x.residentSupportRef),automaticIntegration:false,computed:false})}
