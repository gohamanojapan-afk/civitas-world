import {configuredTechnologyAdoption,configuredIndustrialOutput,configuredRoadTime} from './configured-economy.mjs'
import {fraction,nonnegative,finite} from './numeric.mjs'
// Explicit productivity gain supplied by caller; no automatic technology discovery.
export function economicTechnologyProjection(input,overrides={}){
 const adoption=configuredTechnologyAdoption(input.technology,overrides.sm15)
 const gain=nonnegative(input.productivityGain,'productivity gain')
 const productivity=finite(nonnegative(input.industry.productivity,'productivity')*(1+gain*adoption),'effective productivity')
 const output=configuredIndustrialOutput({...input.industry,productivity},overrides.sm05)
 const travelTime=configuredRoadTime(input.transport.freeFlowTime,input.transport.volume,input.transport.capacity,overrides.sm02)
 return {adoption,productivity,output,travelTime}
}
