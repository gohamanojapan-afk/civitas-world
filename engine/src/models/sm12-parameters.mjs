import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM12_PARAMETERS=[
  {
    "id": "SM12.relationRate",
    "meaning": "relationRate",
    "unit": "1/year",
    "scope": "SM12",
    "value": 0.15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.minorMemoryHalfLife",
    "meaning": "minorMemoryHalfLife",
    "unit": "year",
    "scope": "SM12",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.majorMemoryHalfLife",
    "meaning": "majorMemoryHalfLife",
    "unit": "year",
    "scope": "SM12",
    "value": 100,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 100,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.commonThreatMultiplier",
    "meaning": "commonThreatMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1.5,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.ideologyMultiplier",
    "meaning": "ideologyMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.religionMultiplier",
    "meaning": "religionMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.economicDependencyMultiplier",
    "meaning": "economicDependencyMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.grievanceMultiplier",
    "meaning": "grievanceMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0578 §66"
      }
    ]
  },
  {
    "id": "SM12.gratitudeMultiplier",
    "meaning": "gratitudeMultiplier",
    "unit": "1",
    "scope": "SM12",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0578 §66"
      }
    ]
  }
]
export function sm12ParameterValues(overrides={}){validateParameterRegistry(SM12_PARAMETERS);const out=Object.fromEntries(SM12_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM12_PARAMETERS.find(p=>p.id==='SM12.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}for(const k of Object.keys(out).filter(k=>k.endsWith('YearsLow')))if(out[k]>out[k.replace(/Low$/,'High')])throw new RangeError('reversed range');return out}
