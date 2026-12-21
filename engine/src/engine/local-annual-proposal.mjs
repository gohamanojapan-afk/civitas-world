import {annualFoodPopulationProjection} from '../models/food-population-connection.mjs'
import {feasibleFoodConsumption,foodPopulationBalance} from '../models/food-population-balance.mjs'
import {count} from '../models/numeric.mjs'
// Local annual proposal only. Transfers must be handled by the separate ledger transfer path.
export function localAnnualProposal(snapshot,id,input,realized,overrides={},harvestRecorded=false){
 if(typeof id!=='string'||!id||!snapshot.population.has(id)||!snapshot.food.has(id))throw new RangeError('unknown local ledger ID')
 for(const k of ['imports','exports','reserveRelease','loss'])if(input[k]!==0)throw new RangeError('external flows require separate transfer path')
 const population=snapshot.population.get(id),food=snapshot.food.get(id)
 const projection=annualFoodPopulationProjection({...input,population},overrides)
 const produced=count(Math.floor(projection.produced),'harvest'),demand=count(Math.ceil(projection.demand),'demand')
 const births=count(realized.births,'births'),deaths=count(realized.deaths,'deaths'),discarded=count(realized.discarded,'discarded')
 const credited=harvestRecorded?0:produced
 const consumption=feasibleFoodConsumption(food,credited,0,0,discarded,demand)
 const next=foodPopulationBalance({population,food},{births,deaths,arrivals:0,departures:0,produced:credited,imported:0,exported:0,consumed:consumption.consumed,discarded})
 const operations=[['recordBirths',births],['recordDeaths',deaths],...(harvestRecorded?[]:[['recordHarvest',produced]]),['discardFood',discarded],['consumeFood',consumption.consumed]].map(([kind,amount])=>({kind,source:id,amount}))
 return {projection,consumption,next,operations,uncreditedProduction:projection.produced-produced}
}
