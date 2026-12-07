import {sm03ParameterValues} from './sm03-parameters.mjs'
import {inheritedIdentity,ethnicFormationScore,socialIntegration} from './sm03.mjs'
import {nonnegative} from './numeric.mjs'
function weights(values){if(Math.abs(values.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one');return values}
// SM03 §29: family, education, community, experience in that order.
export function configuredInheritedIdentity(values,overrides={}){
 const p=sm03ParameterValues(overrides)
 return inheritedIdentity(values,weights([p.familyInheritance,p.educationInheritance,p.communityInheritance,p.experienceInheritance]))
}
// SM03 §§33,49: score and externally verified uninterrupted duration only.
// This is eligibility, not an ethnic identity mutation or a triggered world event.
export function configuredEthnicFormation(values,continuousYears,overrides={}){
 const p=sm03ParameterValues(overrides)
 nonnegative(continuousYears,'continuous years')
 const score=ethnicFormationScore(values,weights([p.formationCommunity,p.formationHistory,p.formationCulture,p.formationInheritance,p.formationRecognition]))
 return {score,eligible:score+1e-12>=p.ethnicFormationScore&&continuousYears>=p.ethnicPersistence}
}
// SM03 §§37,42,49: six independent dimensions; exclusion rates are explicit.
export function configuredSocialIntegration(axes,years,overrides={}){
 const p=sm03ParameterValues(overrides)
 if(axes.some(a=>Object.hasOwn(a,'alpha')))throw new RangeError('use configured socialIntegration override')
 return socialIntegration(axes.map(a=>({...a,alpha:p.socialIntegration})),years)
}
