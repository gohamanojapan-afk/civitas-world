// SM05 §67: original provisional values; bounds are provisional engineering constraints.
import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM05_PARAMETERS = [
  {
    "id": "SM05.agglomeration",
    "meaning": "agglomeration",
    "unit": "1",
    "scope": "SM05",
    "value": 0.15,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.congestion",
    "meaning": "congestion",
    "unit": "1",
    "scope": "SM05",
    "value": 0.25,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.25,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.capitalExponent",
    "meaning": "capitalExponent",
    "unit": "1",
    "scope": "SM05",
    "value": 0.35,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.35,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.laborExponent",
    "meaning": "laborExponent",
    "unit": "1",
    "scope": "SM05",
    "value": 0.65,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.65,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.annualDepreciation",
    "meaning": "annualDepreciation",
    "unit": "1/year",
    "scope": "SM05",
    "value": 0.04,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.investmentHorizon",
    "meaning": "investmentHorizon",
    "unit": "year",
    "scope": "SM05",
    "value": 5,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.urbanTierPersistence",
    "meaning": "urbanTierPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 5,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.metropolitanPersistence",
    "meaning": "metropolitanPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 10,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.industrialChangeWindow",
    "meaning": "industrialChangeWindow",
    "unit": "year",
    "scope": "SM05",
    "value": 30,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.productivityPersistence",
    "meaning": "productivityPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 10,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  }
]
export function sm05ParameterValues(overrides={}){validateParameterRegistry(SM05_PARAMETERS);const out=Object.fromEntries(SM05_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM05_PARAMETERS.find(p=>p.id==='SM05.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}return out}
