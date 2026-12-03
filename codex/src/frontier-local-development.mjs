const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const result=(name,data)=>({lawId:'WL-SM14-'+name,hazard:null,...data,effects:[]});
export function describeLocalEnterprise(x){if(!['enterprise','cooperative','commercial-community'].includes(x.kind))throw new TypeError('kind');return result('LOCAL-ENTERPRISE',{regionId:id(x.regionId),organizationId:id(x.organizationId),kind:x.kind,formationRef:id(x.formationRef),owner:'SM-05',committed:false})}
export function describeLocalLabor(x){return result('LOCAL-LABOR',{regionId:id(x.regionId),personId:id(x.personId),occupationRef:id(x.occupationRef),employmentRef:id(x.employmentRef),skillRef:id(x.skillRef),populationCreated:0,committed:false})}
export function describeLocalCulture(x){if(!['culture','ideology','religion'].includes(x.kind))throw new TypeError('kind');return result('LOCAL-CULTURE',{regionId:id(x.regionId),kind:x.kind,formationRef:id(x.formationRef),automaticFormation:false,committed:false})}
