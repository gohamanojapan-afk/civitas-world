import {sm15ParameterValues} from './sm15-parameters.mjs'
import {sm09ParameterValues} from './sm09-parameters.mjs'
import {researchCapacity,researchOutput,adoptionAfter} from './sm15.mjs'
import {nonnegative,finite} from './numeric.mjs'
// SM15 §§10,12,14,59. Early efficiency requires explicit current eligibility
// and a selected multiplier in the reference range; no perpetual lineage bonus.
// Resources are authorized inputs from sector owners; no implicit generation.
export function configuredResearchProjection(input,overrides={}){
 const p=sm15ParameterValues(overrides)
 if(typeof input.earlyEligible!=='boolean')throw new RangeError('explicit early eligibility required')
 const multiplier=input.earlyEligible?nonnegative(input.earlyMultiplier,'early multiplier'):1
 if(input.earlyEligible&&(multiplier<p.earlyResearchLow||multiplier>p.earlyResearchHigh))throw new RangeError('outside early research candidate range')
 if(!input.earlyEligible&&Object.hasOwn(input,'earlyMultiplier')&&input.earlyMultiplier!==1)throw new RangeError('no permanent lineage bonus')
 const capacity=researchCapacity(input.inputs,[p.researchStaffExponent,p.researchFundingExponent,p.researchEquipmentExponent],input.environment)
 const output=finite(researchOutput(capacity,input.complexity,input.scale,input.complexityCoefficient,p.researchReturnsExponent)*multiplier,'research output')
 return {capacity,output,multiplier}
}
// §21: bounded adoption; knowledge and uptake are separate state quantities.
// The fixed zero secularization condition is inherited from SM09.
export function configuredScienceAdoption(input,overrides={}){
 const p=sm15ParameterValues(overrides)
 if(p.automaticSecularization!==sm09ParameterValues().automaticSecularization||p.automaticSecularization!==0)throw new RangeError('automatic secularization forbidden')
 return {adoption:adoptionAfter(input.current,p.initialAdoptionRate,p.socialAdoptionRate,input.conditions,p.technologyLossRate,input.years,input.capacity),automaticSecularization:0}
}
