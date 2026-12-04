const id=v=>{if(typeof v!=='string'||!v.trim())throw new TypeError('id');return v};
const unique=v=>{const a=v.map(id);if(new Set(a).size!==a.length)throw new RangeError('duplicate identity');return a};
const result=(name,data)=>({lawId:'WL-SM13-'+name,...data,effects:[],committed:false});
export function describeInstitutionSplit(x){const parent=id(x.parent),children=unique(x.children);if(children.length<2||children.includes(parent))throw new RangeError('lineage');return result('INSTITUTION-SPLIT',{parent,children,historyRef:id(x.historyRef),retainParentHistory:true})}
export function describeDiplomaticChange(x){return result('DIPLOMATIC-CHANGE',{warId:id(x.warId),diplomacyRef:id(x.diplomacyRef),agreementRef:id(x.agreementRef),decisionRef:id(x.decisionRef),automaticExpansion:false})}
export function describeCoalitionRegistry(x){const coalitions=x.coalitions.map(c=>({id:id(c.id),members:unique(c.members)}));unique(coalitions.map(c=>c.id));const neutral=unique(x.neutral);unique([...coalitions.flatMap(c=>c.members),...neutral]);return result('COALITION-REGISTRY',{warId:id(x.warId),coalitions,neutral})}
export function describeContinuationDecision(x){return result('CONTINUATION-DECISION',{warId:id(x.warId),assessmentRef:id(x.assessmentRef),decisionRef:id(x.decisionRef),automaticContinuation:false})}
export function describeCeasefireReview(x){return result('CEASEFIRE-REVIEW',{warId:id(x.warId),ceasefireRef:id(x.ceasefireRef),decisionRef:id(x.decisionRef),automaticResumption:false})}
export function describeSharedResourceLedger(x){return result('SHARED-RESOURCE-LEDGER',{regionId:id(x.regionId),civilianRef:id(x.civilianRef),otherDemandRef:id(x.otherDemandRef),ledgerRef:id(x.ledgerRef),balanceVerified:false})}

export function validateResourceBalance(x){
 const {opening,received,used,lost,closing}=x;
 for(const v of [opening,received,used,lost,closing])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative integer units');
 if(opening+received!==used+lost+closing)throw new RangeError('resource conservation');
 return result('RESOURCE-BALANCE',{ledgerRef:id(x.ledgerRef),resourceId:id(x.resourceId),balanceVerified:true});
}
export function describeKnowledgeContinuity(x){return result('KNOWLEDGE-CONTINUITY',{knowledgeRef:id(x.knowledgeRef),applicationRef:id(x.applicationRef),productionRef:id(x.productionRef),diffusionRef:id(x.diffusionRef),owner:'SM-15'})}
