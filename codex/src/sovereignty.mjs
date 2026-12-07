const id=x=>{if(typeof x!=='string'||!x)throw new TypeError('id');return x};
const flag=x=>{if(typeof x!=='boolean')throw new TypeError('boolean');return x};
const share=x=>{if(!Number.isFinite(x)||x<0||x>1)throw new RangeError('share');return x};
export const sovereigntyAxes=Object.freeze(['diplomacy','military','finance','currency','trade','legislation','judiciary','appointments']);
export function assessSovereignty(x){return {lawId:'WL-SM11-SOVEREIGNTY',hazard:null,legal:Object.fromEntries(sovereigntyAxes.map(k=>[k,share(x.legal[k])])),effective:Object.fromEntries(sovereigntyAxes.map(k=>[k,share(x.effective[k])])),effects:[]}}
export function assessMembershipConflicts(memberships){if(!Array.isArray(memberships))throw new TypeError('memberships');const claims=new Map();for(const m of memberships){id(m.communityId);if(!sovereigntyAxes.includes(m.axis))throw new TypeError('axis');if(!claims.has(m.axis))claims.set(m.axis,{ids:new Set(),exclusive:false});const c=claims.get(m.axis);c.ids.add(m.communityId);c.exclusive=flag(m.exclusive)||c.exclusive;}return {lawId:'WL-SM11-MEMBERSHIP-CONFLICT',hazard:null,conflicts:[...claims].filter(([,v])=>v.exclusive&&v.ids.size>1).map(([axis,v])=>({axis,communityIds:[...v.ids]})),effects:[]}}
export function validateNestedMembership(edges){if(!Array.isArray(edges))throw new TypeError('edges');const graph=new Map();for(const e of edges){const a=id(e.memberId),b=id(e.communityId);if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b)}const visiting=new Set(),done=new Set();function visit(a){if(visiting.has(a))throw new RangeError('membership cycle');if(done.has(a))return;visiting.add(a);for(const b of graph.get(a)||[])visit(b);visiting.delete(a);done.add(a)}for(const a of graph.keys())visit(a);return {lawId:'WL-SM11-NESTED-MEMBERSHIP',hazard:null,acyclic:true,effects:[]}}
export function assessHegemony(x){if(!Array.isArray(x.members)||!x.members.length)throw new TypeError('members');const seen=new Set();for(const m of x.members){id(m.stateId);if(seen.has(m.stateId))throw new RangeError('duplicate member');seen.add(m.stateId);share(m.influence)}const max=Math.max(...x.members.map(m=>m.influence));return {lawId:'WL-SM11-HEGEMONY',hazard:null,leadingIds:x.members.filter(m=>m.influence===max).map(m=>m.stateId),automaticHegemony:false,effects:[]}}
export function proposeProvince(x){const stateId=id(x.stateId),empireId=id(x.empireId);if(stateId===empireId)throw new RangeError('distinct states');return {lawId:'WL-SM11-PROVINCE',hazard:null,stateId,empireId,preserveStateId:true,preserveHistory:true,effects:flag(x.accepted)?['propose-province-status']:[]}}
export function proposeReunificationIdentity(x){if(!['restore','absorb','new'].includes(x.mode))throw new TypeError('mode');const resultId=id(x.resultId);if(!Array.isArray(x.predecessorIds)||x.predecessorIds.length<2||new Set(x.predecessorIds).size!==x.predecessorIds.length)throw new TypeError('predecessors');x.predecessorIds.forEach(id);if(x.mode==='restore'&&resultId!==id(x.historicalStateId))throw new RangeError('restore identity');if(x.mode==='absorb'&&!x.predecessorIds.includes(resultId))throw new RangeError('absorbing identity');if(x.mode==='new'&&(x.predecessorIds.includes(resultId)||resultId===x.historicalStateId))throw new RangeError('new identity');return {lawId:'WL-SM11-REUNIFICATION-IDENTITY',hazard:null,mode:x.mode,resultId,predecessorIds:[...x.predecessorIds],preserveLineage:true,restoreOldRegimeRequired:false,effects:flag(x.accepted)?['propose-reunification-identity']:[]}}

export function aggregateUniqueMembershipRecords(edges,root,records){validateNestedMembership(edges);id(root);if(!Array.isArray(records))throw new TypeError('records');const reachable=new Set([root]);let changed=true;while(changed){changed=false;for(const e of edges)if(reachable.has(e.communityId)&&!reachable.has(e.memberId)){reachable.add(e.memberId);changed=true}}const unique=new Map();for(const r of records){id(r.memberId);id(r.recordId);if(!['population','asset','authority'].includes(r.kind)||!Number.isFinite(r.amount)||r.amount<0)throw new TypeError('record');if(!reachable.has(r.memberId))continue;const key=JSON.stringify([r.kind,r.recordId]);if(unique.has(key)&&unique.get(key).amount!==r.amount)throw new RangeError('inconsistent duplicate record');unique.set(key,r)}const totals={population:0,asset:0,authority:0};for(const r of unique.values()){totals[r.kind]+=r.amount;if(!Number.isFinite(totals[r.kind]))throw new RangeError('overflow')}return {lawId:'WL-SM11-NESTED-MEMBERSHIP',hazard:null,totals,uniqueCount:unique.size,effects:[]}}

// SM11 6,11,16–19: gate a proposed delegation on the full candidate graph and claims.
// Only proposals are evaluated here; the controller owns state changes.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {exclusiveClaimConflicts} from '../../engine/src/models/sm11.mjs';
export function evaluateSovereigntyDelegation(x){
 const owner=id(x.ownerId),recipient=id(x.recipientId);
 if(owner===recipient||!sovereigntyAxes.includes(x.axis))throw new RangeError('delegation identity or axis');
 const proposed={owner,right:x.axis,recipient,exclusive:flag(x.exclusive)};
 if(!Array.isArray(x.existingClaims)||!Array.isArray(x.membershipEdges))throw new TypeError('candidate records');
 for(const claim of x.existingClaims)if(!sovereigntyAxes.includes(claim.right))throw new RangeError('unknown sovereignty axis');
 const conflicts=exclusiveClaimConflicts([...x.existingClaims,proposed]);
 validateNestedMembership(x.membershipEdges);
 const profile=assessSovereignty(x.profile);
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'no-exclusive-delegation-conflict',met:conflicts.length===0}];
 return {lawId:'WL-SM11-DELEGATION-REVIEW',...describeStochasticLaw({conditions,hazardPerYear:x.hazardPerYear,effects:['propose-sovereignty-delegation']}),proposed,conflicts,profile,committed:false};
}
