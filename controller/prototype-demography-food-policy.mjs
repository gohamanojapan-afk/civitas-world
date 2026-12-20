// Provisional scenario policy. These are synthetic founding ages, not a
// reconstructed historical population; preserve the old fixture for comparison.
// Reuse SM03's existing integer allocator, with a stable per-tile/sex draw.
import {allocatePopulation} from '../engine/src/models/sm03.mjs'
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
const fiveYearShares=[14,12,10,9,9,8,7,6,5,4,4,3,3,2,2]
const shares=Object.freeze([...fiveYearShares.flatMap(n=>Array(5).fill(n/500)),.02])
export function initialScenarioCohorts(population,profile,uniform){
 count(population,'initial group population')
 if(profile==='founders20'){const ages=Array(76).fill(0);ages[20]=population;return ages}
 if(profile!=='distributed')throw new RangeError('initial age profile')
 return allocatePopulation(population,shares,uniform)
}
// Effective annual cultivated surface, not a new property/right or a persistent
// farm-construction model. The original land fraction remains a hard ceiling.
// The per-working-age-resident allowance includes a provisional labor share.
export function effectiveFarmArea(land,farmFraction,groups,policy,areaPerWorkingAge){
 const ceiling=nonnegative(land,'historical land')*fraction(farmFraction,'farm fraction')
 if(policy==='fixed')return ceiling
 if(policy!=='labor-limited')throw new RangeError('farm area policy')
 let workers=0
 for(const g of groups){if(!Array.isArray(g.cohorts)||g.cohorts.length<76)throw new RangeError('farm labor cohorts');for(let a=15;a<65;a++)workers+=count(g.cohorts[a],'working-age population')}
 return Math.min(ceiling,count(workers,'working-age total')*nonnegative(areaPerWorkingAge,'area per working-age resident'))
}
// Annual storage loss is applied to the post-transfer opening inventory,
// before consumption. Newly harvested food does not spoil until a later year.
export function openingStorageLoss(openingStock,rate){
 return count(Math.floor(count(openingStock,'opening food stock')*fraction(rate,'spoilage rate')),'spoilage')
}
// Reserve limit uses the closing population. Discard excess ONLY after
// protecting this year's feasible consumption, including when food is scarce.
// Both losses use the existing discardFood conservation ledger operation.
export function annualFoodDiscard({openingStock,harvest,demand,spoilage,closingPopulation,dailyEnergy,storageYears}){
 count(openingStock,'opening food stock');count(harvest,'harvest');count(demand,'demand');count(spoilage,'spoilage');count(closingPopulation,'closing population')
 if(spoilage>openingStock)throw new RangeError('spoilage exceeds opening stock')
 const capacity=count(Math.floor(closingPopulation*nonnegative(dailyEnergy,'daily energy')*360*nonnegative(storageYears,'storage years')),'storage capacity')
 const available=count(openingStock-spoilage+harvest,'food available')
 const excess=Math.max(0,available-demand-capacity)
 return count(spoilage+excess,'annual discarded food')
}

// Provisional, synthetic age schedules for the premodern prototype.
// The old per-woman annual birthRate and person-year baseMortality are
// reference scales: 0.04 and 0.006 give the schedules below. Zero overrides
// still mean zero births / natural deaths. No population target is imposed.
// Compare crude rates against approved SM03 §49 candidate ranges, not limits.
const ageFertilityFactors=Object.freeze([2.5,5.5,6,5.2,3.5,1.3])
export function scenarioFertilityRates(length,policy,birthRate){
 count(length,'age bins');if(length<76)throw new RangeError('age bins');nonnegative(birthRate,'birth rate')
 if(!['legacy','age-specific'].includes(policy))throw new RangeError('vital rates policy')
 return Array.from({length},(_,age)=>age<15||age>=45?0:birthRate*(policy==='legacy'?1:ageFertilityFactors[Math.floor((age-15)/5)]))
}
// Annual hazard, not a percentage probability. 75+ remains open-ended.
const mortalityFactors=Object.freeze([30,10,1.5,4/3,2.5,5,9,16,30])
export function scenarioMortalityBand(age,policy){
 count(age,'age')
 if(policy==='legacy')return age>=75?1:0
 if(policy!=='age-specific')throw new RangeError('vital rates policy')
 return age===0?0:age<5?1:age<15?2:age<40?3:age<50?4:age<60?5:age<70?6:age<75?7:8
}
export function scenarioNaturalHazard(band,policy,baseMortality){
 count(band,'mortality band');nonnegative(baseMortality,'base mortality')
 const factors=policy==='legacy'?[1,5]:policy==='age-specific'?mortalityFactors:[]
 if(band>=factors.length)throw new RangeError('mortality band')
 return baseMortality*factors[band]
}
