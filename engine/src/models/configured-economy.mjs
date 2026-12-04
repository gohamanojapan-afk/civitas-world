import {sm02ParameterValues} from './sm02-parameters.mjs'
import {sm05ParameterValues} from './sm05-parameters.mjs'
import {sm06ParameterValues} from './sm06-parameters.mjs'
import {sm15ParameterValues} from './sm15-parameters.mjs'
import {roadTravelTime} from './sm02.mjs'
import {potentialIndustrialOutput,constrainedIndustrialOutput} from './sm05.mjs'
import {taylorRate,lendingHeadroom} from './sm06.mjs'
import {adoptionAfter} from './sm15.mjs'
export function configuredRoadTime(time,volume,capacity,overrides={}){const p=sm02ParameterValues(overrides);return roadTravelTime(time,volume,capacity,p.roadAlpha,p.roadBeta)}
export function configuredIndustrialOutput(input,overrides={}){const p=sm05ParameterValues(overrides);return constrainedIndustrialOutput(potentialIndustrialOutput(input.productivity,input.capital,input.labor,p.capitalExponent,p.laborExponent),input.facility,input.inputs)}
export function configuredMonetaryPolicy(input,overrides={}){if(input.eligible!==true)return null;const p=sm06ParameterValues(overrides);return taylorRate(input.neutral,input.inflation,p.inflationTarget,input.gap,p.inflationGapCoefficient,p.outputGapCoefficient)}
export function configuredLending(input,overrides={}){if(input.eligible!==true)return null;const p=sm06ParameterValues(overrides);return lendingHeadroom(input.equity,input.riskWeightedAssets,p.capitalRatio,input.newRiskWeight,input.liquidityLimit,input.borrowerLimit)}
export function configuredTechnologyAdoption(input,overrides={}){const p=sm15ParameterValues(overrides);return adoptionAfter(input.current,p.initialAdoptionRate,p.socialAdoptionRate,input.conditions,p.technologyLossRate,input.years,input.capacity)}
