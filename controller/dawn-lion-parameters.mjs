// DC008c: experimental overrides only. Default remains the DC006 guild.
import {guilds} from './dawn-ecology.mjs'
const lion=guilds.find(g=>g.id==='lion-type')
export const defaultLionParameters=Object.freeze({territoryKm2:lion.territoryKm2,birth:lion.birth,death:lion.death,foodKg:lion.foodKg,minBreeders:2})
export function resolveLionParameters(overrides={}){
 if(!overrides||typeof overrides!=='object'||Array.isArray(overrides))throw Error('invalid lion parameters')
 for(const k of Object.keys(overrides))if(!Object.hasOwn(defaultLionParameters,k))throw Error('unknown lion parameter '+k)
 const p={...defaultLionParameters,...overrides}
 for(const k of Object.keys(p))if(!Number.isFinite(p[k]))throw Error('invalid lion parameter '+k)
 for(const k of ['birth','death'])if(p[k]<0||p[k]>1)throw Error('invalid lion rate '+k)
 if(p.territoryKm2<=0||p.foodKg<=0||!Number.isSafeInteger(p.minBreeders)||p.minBreeders<1)throw Error('invalid lion territory, food or breeders')
 return p
}
// Matched one-factor-at-a-time contrasts, not empirical confidence bounds.
// minBreeders=1 is a deliberately nonbiological model-structure diagnostic.
export const lionSensitivityCases=Object.freeze([
 {id:'baseline',overrides:{}},
 ...Object.entries({territoryKm2:[15,60],birth:[.0325,.0975],death:[.015,.045],foodKg:[90,270],minBreeders:[1,3]}).flatMap(([key,values])=>values.map(value=>({id:key+'-'+value,overrides:{[key]:value}})))
].map(c=>Object.freeze({...c,overrides:Object.freeze(c.overrides)})))
