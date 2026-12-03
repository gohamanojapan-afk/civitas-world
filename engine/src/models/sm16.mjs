// SM-16 §4. Time is expressed in years, phase in radians.
import { finite, nonnegative } from './numeric.mjs'

export function seasonalTemperatureOffset(amplitude, time, phase) {
  nonnegative(amplitude, 'amplitude')
  return amplitude * Math.cos(2 * Math.PI * (finite(time, 'time') % 1) - finite(phase, 'phase'))
}

// SM-16 §20. Extraction and quantity in situ use the same physical unit.
export function reserveAfterExtraction(actualReserve, extraction) {
  nonnegative(actualReserve, 'actual reserve')
  nonnegative(extraction, 'extraction')
  if (extraction > actualReserve) throw new RangeError('extraction exceeds actual reserve')
  return actualReserve - extraction
}

export function watershedWaterChange({ precipitation, inflow, outflow, evaporation, consumption }) {
  return finite(nonnegative(precipitation, 'precipitation') + nonnegative(inflow, 'inflow') -
    nonnegative(outflow, 'outflow') - nonnegative(evaporation, 'evaporation') -
    nonnegative(consumption, 'consumption'), 'water change')
}

import {fraction} from './numeric.mjs'
// §3 all temperature offsets in degrees Celsius.
export function regionalTemperature(base,season,global,regional,urban){return finite([base,season,global,regional,urban].reduce((s,v)=>s+finite(v,'temperature'),0),'temperature')}
// §6 integrated physical quantities, not rates.
export function atmosphericStockAfter(stock,human,natural,absorption){[stock,human,natural,absorption].forEach(v=>nonnegative(v,'quantity'));const v=finite(stock+human+natural-absorption,'stock');if(v<0)throw new RangeError('absorption exceeds stock');return v}
// §6 exact constant forcing energy balance.
export function climateTemperatureAfter(current,forcing,natural,capacity,feedback,years){finite(current,'temperature');const f=finite(finite(forcing,'forcing')+finite(natural,'natural forcing'),'total forcing');nonnegative(capacity,'capacity');if(capacity===0)throw new RangeError('zero capacity');nonnegative(feedback,'feedback');nonnegative(years,'years');if(feedback===0)return finite(current+f/capacity*years,'temperature');const z=feedback/capacity*years;return finite(current*Math.exp(-z)+f/feedback*(-Math.expm1(-z)),'temperature')}
// §8 bounded constant-rate soil recovery.
export function soilFertilityAfter(current,recovery,investment,degradation,years){fraction(current,'fertility');[recovery,investment,degradation,years].forEach(v=>nonnegative(v,'rate or time'));const net=investment-degradation;const v=recovery===0?current+net*years:current*Math.exp(-recovery*years)+(1+net/recovery)*(-Math.expm1(-recovery*years));return Math.max(0,Math.min(1,finite(v,'fertility')))}
// §9 normalized suitability factors, maximum in output units.
export function climateCropOutput(maximum,temperature,water,soil,technology){return nonnegative(maximum,'maximum')*[temperature,water,soil,technology].reduce((s,v)=>s*fraction(v,'factor'),1)}
// §14 stock and integrated flows in identical volume units.
export function watershedStockAfter(stock,flows){const v=finite(nonnegative(stock,'stock')+watershedWaterChange(flows),'water stock');if(v<0)throw new RangeError('water outflows exceed supply');return v}
// §16 zero demand convention: fully satisfied.
export function waterSatisfaction(available,demand){nonnegative(available,'available');nonnegative(demand,'demand');return demand===0?1:Math.min(1,available/demand)}

export function forestBiomassRate(stock,capacity,growth,harvest,damage,planting){[stock,capacity,growth,harvest,damage,planting].forEach(v=>nonnegative(v,'stock or rate'));if(capacity===0)throw new RangeError('zero capacity');return finite(growth*stock*(1-stock/capacity)-harvest-damage+planting,'rate')}
export function forestStockProfile(area,land,biomass){[area,land,biomass].forEach(v=>nonnegative(v,'quantity'));if(area>land)throw new RangeError('forest exceeds land');return {area,biomass,cover:land===0?null:area/land}}
export function mineralReserveAfter(actual,known,discovered,extracted){[actual,known,discovered,extracted].forEach(v=>nonnegative(v,'reserve'));if(known>actual||discovered>actual-known||extracted>known+discovered)throw new RangeError('reserve bounds');return {actual:reserveAfterExtraction(actual,extracted),known:known+discovered-extracted}}
export function environmentalLoads(values){if(values.length!==8)throw new RangeError('eight loads');return values.map(v=>nonnegative(v,'load'))}
export function pollutionAfter(stock,emission,decay,cleanup,years){[stock,emission,decay,cleanup,years].forEach(v=>nonnegative(v,'stock or rate'));const net=emission-cleanup;return Math.max(0,finite(decay===0?stock+net*years:stock*Math.exp(-decay*years)+net/decay*(-Math.expm1(-decay*years)),'pollution'))}
export function pollutionTransfer(origin,destination,amount){[origin,destination,amount].forEach(v=>nonnegative(v,'quantity'));if(amount>origin)throw new RangeError('transfer exceeds stock');return {origin:origin-amount,destination:finite(destination+amount,'destination')}}
export function ecosystemHealth(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'health')*weights[i],0)}

import {hazardProbability} from './sm01.mjs'
// §§29–30 eight independent marginal probabilities, not joint event draws.
export function disasterProbabilities(rates,years){if(rates.length!==8)throw new RangeError('eight hazards');return rates.map(v=>hazardProbability(v,years))}
// §31 externally evaluated vulnerability.
export function disasterLoss(exposure,vulnerability){return nonnegative(exposure,'exposure')*fraction(vulnerability,'vulnerability')}
// §32 sequential losses on the same remaining stock.
export function compoundDisasterLoss(stock,rates){nonnegative(stock,'stock');let remaining=stock;const losses=rates.map(v=>{const loss=disasterLoss(remaining,v);remaining-=loss;return loss});return {remaining,losses,total:stock-remaining}}
// §34 candidate bottleneck recovery capacity.
export function disasterRecoveryCapacity(values){if(values.length!==6)throw new RangeError('six inputs');return Math.min(...values.map(v=>fraction(v,'capacity')))}
// §35 same-unit resource budget, no allocation decision.
export function recoveryResourceBalance(available,allocations){nonnegative(available,'available');const used=finite(allocations.reduce((s,v)=>s+nonnegative(v,'allocation'),0),'used');if(used>available)throw new RangeError('resource overallocated');return available-used}
// §36 illustrative exponential recovery, not funded investment.
export function infrastructureRecovery(current,domestic,aid,years){fraction(current,'current');[domestic,aid,years].forEach(v=>nonnegative(v,'rate or time'));return 1-(1-current)*Math.exp(-finite(domestic+aid,'rate')*years)}
// §38 candidate effective adaptation: adoption and maintenance both necessary.
export function effectiveAdaptation(technology,adoption,maintenance){return fraction(technology,'technology')*fraction(adoption,'adoption')*fraction(maintenance,'maintenance')}

// §39 candidate sea-level component sum, metres.
export function seaLevelChange(thermal,ice,other){return finite(finite(thermal,'thermal')+finite(ice,'ice')+finite(other,'other'),'sea level')}
// §40 area-weighted elevation samples; no change to tile identity.
export function emergentLandFraction(elevations,areas,seaLevel){finite(seaLevel,'sea level');if(elevations.length!==areas.length||!areas.length)throw new RangeError('aligned samples');let total=0,land=0;for(let i=0;i<areas.length;i++){const a=nonnegative(areas[i],'area');total+=a;if(finite(elevations[i],'elevation')>seaLevel)land+=a}finite(total,'total area');return total===0?null:land/total}
// §40–42 land area accounting, independent of sovereignty.
export function landAreaTransition(area,before,after){nonnegative(area,'area');fraction(before,'before');fraction(after,'after');return {remaining:area*after,lost:area*Math.max(0,before-after),gained:area*Math.max(0,after-before)}}
// §43 independent environmental migration pressure candidate.
export function environmentalMigrationPressure(values,weights){if(values.length!==weights.length||!values.length)throw new RangeError('aligned drivers');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'pressure')*weights[i],0)}
// §46 policy existence and implementation capacity remain distinct.
export function environmentalPolicyProfile(legal,actual){if(legal.length!==7||actual.length!==7)throw new RangeError('seven policy axes');return {legal:legal.map(v=>fraction(v,'legal')),actual:actual.map(v=>fraction(v,'actual'))}}
