const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const f=x=>{if(!Number.isFinite(x))throw new RangeError('finite');return x};
const a=x=>{if(f(x)<0)throw new RangeError('amount');return x};
const share=x=>{if(a(x)>1)throw new RangeError('share');return x};
const result=(name,data)=>({lawId:'WL-SM16-'+name,hazard:null,...data,effects:[]});
export function describeRecoveryFinance(x){return result('RECOVERY-FINANCE',{regionId:id(x.regionId),expenditure:a(x.expenditure),taxRevenue:a(x.taxRevenue),debt:a(x.debt),ledgerRef:id(x.ledgerRef),committed:false})}
export function describeRecoveryConstraints(x){const deficits={};for(const k of ['finance','labor','materials'])deficits[k]=Math.max(0,a(x.required[k])-a(x.available[k]));return result('RECOVERY-CONSTRAINTS',{regionId:id(x.regionId),deficits,outmigration:a(x.outmigration),automaticRecovery:false})}
export function describeAdaptationGroup(x){return result('ADAPTATION-GROUP',{regionId:id(x.regionId),groupId:id(x.groupId),income:a(x.income),technologyRef:id(x.technologyRef),coverage:share(x.coverage),maintenance:share(x.maintenance)})}
export function describeSeaLevelEvidence(x){return result('SEA-LEVEL',{temperatureAnomaly:f(x.temperatureAnomaly),iceMass:a(x.iceMass),thermalExpansion:f(x.thermalExpansion),seaLevel:f(x.seaLevel),calculationRef:id(x.calculationRef),computed:false})}
export function validateLandFraction(x){const before=share(x.before),after=share(x.after);return result('LAND-FRACTION',{tileId:id(x.tileId),elevationDistributionRef:id(x.elevationDistributionRef),calculationRef:id(x.calculationRef),before,after,delta:after-before,baseGeographyWrite:false,automaticExtinction:false})}
export function describeCoastalExposure(x){const exposure={};for(const k of ['urban','farmland','industry','transport'])exposure[k]=share(x.exposure[k]);return result('COASTAL-EXPOSURE',{tileId:id(x.tileId),exposure,defenseRef:id(x.defenseRef),mapRevisionRef:id(x.mapRevisionRef),mapUpdated:false})}
