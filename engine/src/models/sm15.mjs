// SM-15 §13. Research, learning, application and loss share a rate unit.
import { finite, nonnegative } from './numeric.mjs'

export function knowledgeChange({ research, transfer, spillover, loss }) {
  return finite(nonnegative(research, 'research') + nonnegative(transfer, 'transfer') +
    nonnegative(spillover, 'spillover') - nonnegative(loss, 'loss'), 'knowledge change')
}

export function knowledgeTransfer(sourceKnowledge, recipientKnowledge, contact, absorption, rate) {
  const gap = Math.max(0, nonnegative(sourceKnowledge, 'source knowledge') -
    nonnegative(recipientKnowledge, 'recipient knowledge'))
  const factors = [rate, contact, absorption].map(x => nonnegative(x, 'transfer factor'))
  if (gap === 0 || factors.includes(0)) return 0
  return finite(factors.reduce((product, factor) => product * factor, gap), 'knowledge transfer')
}

import {fraction} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
// §5 independent layers; knowledge stock is not capped.
export function technologyLayers(knowledge,application,production,adoption){return {knowledge:nonnegative(knowledge,'knowledge'),application:fraction(application,'application'),production:fraction(production,'production'),adoption:fraction(adoption,'adoption')}}
// §10 normalized research inputs, external exponents.
export function researchCapacity(inputs,exponents,environment){if(inputs.length!==3||exponents.length!==3)throw new RangeError('three inputs');return finite(inputs.reduce((s,v,i)=>s*nonnegative(v,'input')**nonnegative(exponents[i],'exponent'),fraction(environment,'environment')),'capacity')}
// §14 diminishing research returns.
export function researchOutput(input,complexity,a,b,eta){return finite(nonnegative(a,'scale')*nonnegative(input,'input')**fraction(eta,'exponent')/(1+nonnegative(b,'complexity coefficient')*nonnegative(complexity,'complexity')),'output')}
// §15 discovery probability, not an event decision.
export function discoveryProbability(rate,years){return hazardProbability(rate,years)}
// §31 exact knowledge retention with constant preservation.
export function retainedKnowledge(stock,decay,preservation,years){return nonnegative(stock,'stock')*Math.exp(-nonnegative(decay,'decay')*(1-fraction(preservation,'preservation'))*nonnegative(years,'years'))}
// §30–32 independent preservation media; accessible knowledge is a subset.
export function knowledgePreservationProfile(media,saved,accessible){if(media.length!==4)throw new RangeError('four media');nonnegative(saved,'saved');nonnegative(accessible,'accessible');if(accessible>saved)throw new RangeError('accessible exceeds saved');return {media:media.map(v=>fraction(v,'preservation')),saved,accessible,dormant:saved-accessible}}

// §20 normalized essential inputs.
export function technologyOutput(maximum,inputs){if(inputs.length!==5)throw new RangeError('five inputs');return nonnegative(maximum,'maximum')*Math.min(...inputs.map(v=>fraction(v,'input')))}
// §21 bounded substep integration, constant coefficients and capacity.
export function adoptionAfter(current,p,q,C,loss,years,capacity){fraction(current,'adoption');fraction(C,'conditions');fraction(capacity,'capacity');[p,q,loss,years].forEach(v=>nonnegative(v,'rate or time'));const rate=finite(p+q+loss,'rate');const steps=Math.max(1,Math.ceil(years*Math.max(1,rate*20)));if(steps>1000000)throw new RangeError('step limit');let a=Math.min(current,capacity);for(let i=0;i<steps;i++)a=Math.max(0,Math.min(capacity,a+years/steps*((p+q*a)*(1-a)*C-loss*a)));return a}
// §35 independent medical dimensions.
export function medicalProfile(values){if(values.length!==8)throw new RangeError('eight axes');return values.map(v=>fraction(v,'medical capacity'))}
// §36 effective healthcare bottleneck.
export function effectiveHealthcare(technology,inputs){if(inputs.length!==4)throw new RangeError('four inputs');return fraction(technology,'technology')*Math.min(...inputs.map(v=>fraction(v,'input')))}
// §37 no demand means no unmet demand.
export function healthcareCoverage(supply,demand){nonnegative(supply,'supply');nonnegative(demand,'demand');return demand===0?1:Math.min(1,supply/demand)}
// §38 candidate proportional allocation, not clinical triage.
export function sharedHealthcare(supply,demands){const total=finite(demands.reduce((s,v)=>s+nonnegative(v,'demand'),0),'total');const c=healthcareCoverage(supply,total);return demands.map(v=>v*c)}
// §40 independent public health axes.
export function sanitationProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'public health'))}

// §43 generic compartment bookkeeping: externally supplied transition quantities.
// Expected continuous counts; controller owns integer population changes.
export function diseaseCompartmentBalance(state,flows){
 const {S,E,I,R}=state;
 const {exposed,progressed,recovered,waned,deaths}=flows;
 [S,E,I,R,exposed,progressed,recovered,waned,deaths].forEach(v=>nonnegative(v,'population or flow'));
 if(exposed>S||progressed>E||recovered+deaths>I||waned>R)throw new RangeError('flow exceeds source compartment');
 return {S:S-exposed+waned,E:E-progressed+exposed,I:I-recovered-deaths+progressed,R:R-waned+recovered,deaths};
}
// §43 reconcile one disease's living population with its reported deaths.
export function diseasePopulationResidual(before,after,deaths){
 if(before.length!==4||after.length!==4)throw new RangeError('four living compartments');
 const sum=a=>finite(a.reduce((s,v)=>s+nonnegative(v,'population'),0),'population');
 return finite(sum(before)-sum(after)-nonnegative(deaths,'deaths'),'residual');
}
// §33 rediscovery changes accessibility, not total saved knowledge.
export function rediscoveredKnowledge(saved,accessible,recovered){
 [saved,accessible,recovered].forEach(v=>nonnegative(v,'knowledge'));
 if(accessible>saved||recovered>saved-accessible)throw new RangeError('knowledge exceeds saved stock');
 return {saved,accessible:accessible+recovered,dormant:saved-accessible-recovered};
}

// §§1–4 independent, uncapped disciplinary knowledge stocks.
export const SCIENCE_FIELDS=Object.freeze(['mathematics','physics','chemistry','biology','medicine','agriculture','earthScience','astronomy','mechanicalEngineering','materialsEngineering','civilEngineeringArchitecture','transportNavigation','informationScience','economicsManagement','lawPolitics','humanitiesSocialScience'])
export function disciplinaryKnowledge(values){if(values.length!==16)throw new RangeError('sixteen fields');return Object.fromEntries(SCIENCE_FIELDS.map((k,i)=>[k,nonnegative(values[i],k)]))}
// §7 expected researcher emergence rate, not a sampled event.
export function researcherEmergenceRate(base,population,education,environment,attraction){return finite(nonnegative(base,'base')*nonnegative(population,'population')*fraction(education,'education')*fraction(environment,'environment')*fraction(attraction,'attraction'),'rate')}
// §8 independent normalized ability axes.
export function researcherAbilities(values){if(values.length!==6)throw new RangeError('six abilities');return values.map(v=>fraction(v,'ability'))}
// §11 independent academic environment dimensions.
export function academicEnvironment(values){if(values.length!==8)throw new RangeError('eight dimensions');return values.map(v=>fraction(v,'environment'))}
// §19 candidate bottleneck assessment; no invention decision.
export function applicationReadiness(values){if(values.length!==6)throw new RangeError('six prerequisites');return Math.min(...values.map(v=>fraction(v,'readiness')))}
// §§27–28 researcher migration conserves persons, unlike knowledge transfer.
export function researcherMigration(origin,destination,moved){for(const v of [origin,destination,moved])if(!Number.isSafeInteger(v)||v<0)throw new RangeError('integer population');if(moved>origin||!Number.isSafeInteger(origin+destination))throw new RangeError('population bounds');return {origin:origin-moved,destination:destination+moved}}
