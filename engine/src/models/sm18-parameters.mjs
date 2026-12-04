import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM18_PARAMETERS=[
  {
    "id": "SM18.contemporaryWeight",
    "meaning": "contemporaryWeight",
    "unit": "1",
    "scope": "SM18",
    "value": 0.2,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.2,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.causalWeight",
    "meaning": "causalWeight",
    "unit": "1",
    "scope": "SM18",
    "value": 0.3,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.3,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.durationWeight",
    "meaning": "durationWeight",
    "unit": "1",
    "scope": "SM18",
    "value": 0.2,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.2,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.memoryWeight",
    "meaning": "memoryWeight",
    "unit": "1",
    "scope": "SM18",
    "value": 0.15,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.uniquenessWeight",
    "meaning": "uniquenessWeight",
    "unit": "1",
    "scope": "SM18",
    "value": 0.15,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.goldenAgeDuration",
    "meaning": "goldenAgeDuration",
    "unit": "year",
    "scope": "SM18",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.darkAgeDuration",
    "meaning": "darkAgeDuration",
    "unit": "year",
    "scope": "SM18",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.eraWindow",
    "meaning": "eraWindow",
    "unit": "year",
    "scope": "SM18",
    "value": 25,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 25,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.peaceDuration",
    "meaning": "peaceDuration",
    "unit": "year",
    "scope": "SM18",
    "value": 100,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 100,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.evaluationInterval",
    "meaning": "evaluationInterval",
    "unit": "year",
    "scope": "SM18",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0590 §35"
      }
    ]
  },
  {
    "id": "SM18.legacyReleaseRatio",
    "meaning": "legacyReleaseRatio",
    "unit": "1",
    "scope": "SM18",
    "value": 0.8,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.8,
        "reason": "Approved source 0590 §35"
      }
    ]
  }
]
export function sm18ParameterValues(overrides={}){validateParameterRegistry(SM18_PARAMETERS);const out=Object.fromEntries(SM18_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM18_PARAMETERS.find(p=>p.id==='SM18.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||((k.endsWith('HalfLife')||k==='evaluationInterval'||k==='eraWindow')&&v===0))throw new RangeError('invalid override');out[k]=v}if(Math.abs(Object.entries(out).filter(([k])=>k.endsWith('Weight')).reduce((s,[k,v])=>s+v,0)-1)>1e-12)throw new RangeError('weights must sum to one');return out}
