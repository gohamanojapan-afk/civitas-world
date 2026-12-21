import {ConservationLedger} from './conservation.mjs'
import {annualFoodPopulationProjection} from '../models/food-population-connection.mjs'
import {count} from '../models/numeric.mjs'
import {localAnnualProposal} from './local-annual-proposal.mjs'
// Preview authorized transfers on a detached ledger, then calculate local annual flows.
// Caller supplies transfer ordering and commits returned operations atomically.
export function regionalAnnualProposal(snapshot,regions,transfers,{allowBarter=false,allowOpeningProduction=false,afterHarvestTransfers=null}={}){
 if(!Array.isArray(regions)||!regions.length||!Array.isArray(transfers))throw new RangeError('invalid regions or transfers')
 const ids=new Set()
 for(const region of regions){if(ids.has(region.id))throw new RangeError('duplicate region');ids.add(region.id)}
 for(const op of transfers)if(!['movePopulation','dispatchFood','deliverFood','loseFoodInTransit',...(allowBarter?['moveIndustrialStock']:[]),...(allowOpeningProduction?['industrialStockFlow']:[])].includes(op.kind))throw new RangeError('invalid transfer operation')
 const preview=new ConservationLedger(snapshot)
 if(transfers.length)preview.commit('transfer-preview',transfers)
 const harvest=[]
 if(afterHarvestTransfers!==null){
  if(!Array.isArray(afterHarvestTransfers)||afterHarvestTransfers.some(op=>!['dispatchFood','deliverFood','moveIndustrialStock'].includes(op.kind)||op.kind==='moveIndustrialStock'&&!allowBarter))throw new RangeError('invalid harvest transfer')
  const opening=preview.snapshot()
  for(const r of regions){const p=annualFoodPopulationProjection({...r.input,population:opening.population.get(r.id)},r.overrides);harvest.push({kind:'recordHarvest',source:r.id,amount:count(Math.floor(p.produced),'harvest')})}
  preview.commit('harvest-preview',[...harvest,...afterHarvestTransfers])
 }
 const transferred=preview.snapshot()
 const proposals=regions.map(region=>localAnnualProposal(transferred,region.id,region.input,region.realized,region.overrides,afterHarvestTransfers!==null))
 const local=proposals.flatMap(p=>p.operations)
 preview.commit('local-preview',local)
 return {operations:[...structuredClone(transfers),...harvest,...structuredClone(afterHarvestTransfers??[]),...local],proposals,next:preview.snapshot()}
}
