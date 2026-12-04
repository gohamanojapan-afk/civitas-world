import {populationAfterFlows} from './sm03.mjs'
import {foodAfterFlows} from './sm04.mjs'
import {count} from './numeric.mjs'
import {exactStockResidual} from './quantity.mjs'
// Explicit realized flows only; controller owns committing both results.
export function foodPopulationBalance(snapshot,flows){
 const population=populationAfterFlows({population:snapshot.population,births:flows.births,deaths:flows.deaths,arrivals:flows.arrivals,departures:flows.departures})
 const food=foodAfterFlows({stock:snapshot.food,produced:flows.produced,imported:flows.imported,exported:flows.exported,consumed:flows.consumed,discarded:flows.discarded})
 const residual=(before,after,ins,outs)=>exactStockResidual(BigInt(before),BigInt(after),ins.map(BigInt),outs.map(BigInt))
 if(residual(snapshot.population,population,[flows.births,flows.arrivals],[flows.deaths,flows.departures])!==0n||residual(snapshot.food,food,[flows.produced,flows.imported],[flows.exported,flows.consumed,flows.discarded])!==0n)throw new RangeError('unbalanced proposal')
 return {population,food}
}
// Demand and actual consumption use the same integer food unit.
export function feasibleFoodConsumption(stock,produced,imported,exported,discarded,demand){
 const available=foodAfterFlows({stock,produced,imported,exported,discarded,consumed:0})
 const consumed=Math.min(available,count(demand,'demand'))
 return {consumed,unmet:demand-consumed,remaining:available-consumed}
}
