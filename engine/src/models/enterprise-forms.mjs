import {firmFormationHazard} from './firm-mobility.mjs'
export const ENTERPRISE_FORMS=Object.freeze(['merchant','family','community','religious','corporation','state'])
export function enterpriseFormHazards(candidates){
 const ids=new Set()
 return candidates.map(c=>{
 if(!ENTERPRISE_FORMS.includes(c.form)||ids.has(c.form))throw new RangeError('invalid or duplicate form')
 ids.add(c.form)
 return {form:c.form,hazard:firmFormationHazard(c.axes,c.weights,c.base,c.slope,c.eligible)}
 })
}
