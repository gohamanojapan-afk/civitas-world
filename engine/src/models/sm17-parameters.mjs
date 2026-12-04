import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM17_PARAMETERS=[
  {
    "id": "SM17.creationMultiplier",
    "meaning": "creationMultiplier",
    "unit": "1",
    "scope": "SM17",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.transmissionMultiplier",
    "meaning": "transmissionMultiplier",
    "unit": "1",
    "scope": "SM17",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.fusionMultiplier",
    "meaning": "fusionMultiplier",
    "unit": "1",
    "scope": "SM17",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.preferenceHalfLife",
    "meaning": "preferenceHalfLife",
    "unit": "year",
    "scope": "SM17",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.ethnicMemoryHalfLife",
    "meaning": "ethnicMemoryHalfLife",
    "unit": "year",
    "scope": "SM17",
    "value": 150,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 150,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.authorityHalfLife",
    "meaning": "authorityHalfLife",
    "unit": "year",
    "scope": "SM17",
    "value": 50,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 50,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.travelCostSensitivity",
    "meaning": "travelCostSensitivity",
    "unit": "1",
    "scope": "SM17",
    "value": 3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.tourismElasticity",
    "meaning": "tourismElasticity",
    "unit": "1",
    "scope": "SM17",
    "value": 1.3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1.3,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.goldenAgeDuration",
    "meaning": "goldenAgeDuration",
    "unit": "year",
    "scope": "SM17",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0588 §51"
      }
    ]
  },
  {
    "id": "SM17.initialCivilizationMultiplier",
    "meaning": "initialCivilizationMultiplier",
    "unit": "1",
    "scope": "SM17",
    "value": 2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2,
        "reason": "Approved source 0588 §51; initial environment only"
      }
    ]
  }
]
export function sm17ParameterValues(overrides={}){validateParameterRegistry(SM17_PARAMETERS);const out=Object.fromEntries(SM17_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM17_PARAMETERS.find(p=>p.id==='SM17.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||((k.endsWith('HalfLife')||k==='evaluationInterval'||k==='eraWindow')&&v===0))throw new RangeError('invalid override');out[k]=v}return out}
