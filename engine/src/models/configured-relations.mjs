import {sm18ParameterValues} from './sm18-parameters.mjs'
import {sm17ParameterValues} from './sm17-parameters.mjs'
import {sm12ParameterValues} from './sm12-parameters.mjs'
import {historicalSignificance,historicalMemoryAfter} from './sm18.mjs'
import {travelDemand} from './sm17.mjs'
import {diplomaticRelationAfter} from './sm12.mjs'
export function configuredHistoricalSignificance(values,overrides={}){const p=sm18ParameterValues(overrides);return historicalSignificance(values,[p.contemporaryWeight,p.causalWeight,p.durationWeight,p.memoryWeight,p.uniquenessWeight])}
export function configuredHistoricalMemory(memory,reactivation,years,kind,overrides={}){let halfLife;if(kind==='minorDiplomatic'||kind==='majorDiplomatic'){const p=sm12ParameterValues(overrides);halfLife=kind==='minorDiplomatic'?p.minorMemoryHalfLife:p.majorMemoryHalfLife}else if(kind==='ethnicCulture'){halfLife=sm17ParameterValues(overrides).ethnicMemoryHalfLife}else throw new RangeError('unknown memory kind');return historicalMemoryAfter(memory,Math.LN2/halfLife,reactivation,years)}
export function configuredTravelDemand(input,overrides={}){const p=sm17ParameterValues(overrides);return travelDemand(input.population,input.eligibility,input.attraction,input.cost,input.safety,input.access,p.tourismElasticity,p.travelCostSensitivity)}
export function configuredDiplomaticRelation(input,overrides={}){const p=sm12ParameterValues(overrides);return diplomaticRelationAfter(input.current,input.target,p.relationRate,input.eventRate,input.years,input.min,input.max)}
