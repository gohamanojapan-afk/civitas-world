import {ConservationLedger} from './conservation.mjs'
import {regionalAnnualProposal} from './regional-annual-proposal.mjs'
import {count} from '../models/numeric.mjs'
const total=m=>[...m.values()].reduce((s,v)=>s+BigInt(v),0n)
export function simulateRegionalYears(snapshot,years,scenario){
 count(years,'years');if(typeof scenario!=='function')throw new TypeError('scenario required')
 const ledger=new ConservationLedger(snapshot)
 let births=0n,deaths=0n,harvest=0n,consumed=0n,loss=0n
 const initialPopulation=total(snapshot.population),initialFood=total(snapshot.food)+total(snapshot.inTransit)
 for(let year=0;year<years;year++){
 const before=ledger.snapshot(),{regions,transfers}=scenario(year,before)
 const p=regionalAnnualProposal(ledger.snapshot(),regions,transfers)
 for(const op of p.operations){const n=BigInt(op.amount);switch(op.kind){case 'recordBirths':births+=n;break;case 'recordDeaths':deaths+=n;break;case 'recordHarvest':harvest+=n;break;case 'consumeFood':consumed+=n;break;case 'discardFood':case 'loseFoodInTransit':loss+=n;break}}
 ledger.commit('year:'+year,p.operations)
 const after=ledger.snapshot()
 if(total(after.population)!==initialPopulation+births-deaths||total(after.food)+total(after.inTransit)!==initialFood+harvest-consumed-loss)throw new RangeError('cumulative conservation failure')
 }
 return {state:ledger.snapshot(),births,deaths,harvest,consumed,loss}
}
