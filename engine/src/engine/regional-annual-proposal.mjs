import {ConservationLedger} from './conservation.mjs'
import {localAnnualProposal} from './local-annual-proposal.mjs'
// Preview authorized transfers on a detached ledger, then calculate local annual flows.
// Caller supplies transfer ordering and commits returned operations atomically.
export function regionalAnnualProposal(snapshot,regions,transfers,{allowBarter=false}={}){
 if(!Array.isArray(regions)||!regions.length||!Array.isArray(transfers))throw new RangeError('invalid regions or transfers')
 const ids=new Set()
 for(const region of regions){if(ids.has(region.id))throw new RangeError('duplicate region');ids.add(region.id)}
 for(const op of transfers)if(!['movePopulation','dispatchFood','deliverFood','loseFoodInTransit',...(allowBarter?['moveIndustrialStock']:[])].includes(op.kind))throw new RangeError('invalid transfer operation')
 const preview=new ConservationLedger(snapshot)
 if(transfers.length)preview.commit('transfer-preview',transfers)
 const transferred=preview.snapshot()
 const proposals=regions.map(region=>localAnnualProposal(transferred,region.id,region.input,region.realized,region.overrides))
 const local=proposals.flatMap(p=>p.operations)
 preview.commit('local-preview',local)
 return {operations:[...structuredClone(transfers),...local],proposals,next:preview.snapshot()}
}
