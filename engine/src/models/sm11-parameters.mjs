import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM11_PARAMETERS=[
  {
    "id": "SM11.integrationMultiplier",
    "meaning": "integrationMultiplier",
    "unit": "1",
    "scope": "SM11",
    "value": 1.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1.5,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.separationMultiplier",
    "meaning": "separationMultiplier",
    "unit": "1",
    "scope": "SM11",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.hegemonyMultiplier",
    "meaning": "hegemonyMultiplier",
    "unit": "1",
    "scope": "SM11",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.economicIdentityRate",
    "meaning": "economicIdentityRate",
    "unit": "1/year",
    "scope": "SM11",
    "value": 0.025,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.025,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.socialIdentityRate",
    "meaning": "socialIdentityRate",
    "unit": "1/year",
    "scope": "SM11",
    "value": 0.04,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.identityMemoryHalfLife",
    "meaning": "identityMemoryHalfLife",
    "unit": "year",
    "scope": "SM11",
    "value": 100,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 100,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.institutionYearsLow",
    "meaning": "institutionYearsLow",
    "unit": "year",
    "scope": "SM11",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.institutionYearsHigh",
    "meaning": "institutionYearsHigh",
    "unit": "year",
    "scope": "SM11",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.industryYearsLow",
    "meaning": "industryYearsLow",
    "unit": "year",
    "scope": "SM11",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0576 §74"
      }
    ]
  },
  {
    "id": "SM11.industryYearsHigh",
    "meaning": "industryYearsHigh",
    "unit": "year",
    "scope": "SM11",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0576 §74"
      }
    ]
  }
]
export function sm11ParameterValues(overrides={}){validateParameterRegistry(SM11_PARAMETERS);const out=Object.fromEntries(SM11_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM11_PARAMETERS.find(p=>p.id==='SM11.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}for(const k of Object.keys(out).filter(k=>k.endsWith('YearsLow')))if(out[k]>out[k.replace(/Low$/,'High')])throw new RangeError('reversed range');return out}
