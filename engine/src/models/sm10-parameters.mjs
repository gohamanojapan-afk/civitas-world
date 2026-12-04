import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM10_PARAMETERS=[
  {
    "id": "SM10.educationGrowth",
    "meaning": "educationGrowth",
    "unit": "1/year",
    "scope": "SM10",
    "value": 0.04,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.experienceGrowth",
    "meaning": "experienceGrowth",
    "unit": "1/year",
    "scope": "SM10",
    "value": 0.025,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.025,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.dynastyMemoryHalfLife",
    "meaning": "dynastyMemoryHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 150,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 150,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.politicalAuthorityHalfLife",
    "meaning": "politicalAuthorityHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 15,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.religiousAuthorityHalfLife",
    "meaning": "religiousAuthorityHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.academicAuthorityHalfLife",
    "meaning": "academicAuthorityHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.economicAuthorityHalfLife",
    "meaning": "economicAuthorityHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.historicalAuthorityHalfLife",
    "meaning": "historicalAuthorityHalfLife",
    "unit": "year",
    "scope": "SM10",
    "value": 100,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 100,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.titleAbuseSensitivity",
    "meaning": "titleAbuseSensitivity",
    "unit": "1",
    "scope": "SM10",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.restorationMultiplier",
    "meaning": "restorationMultiplier",
    "unit": "1",
    "scope": "SM10",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.successionCrisisMultiplier",
    "meaning": "successionCrisisMultiplier",
    "unit": "1",
    "scope": "SM10",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.authorityRecoveryMultiplier",
    "meaning": "authorityRecoveryMultiplier",
    "unit": "1",
    "scope": "SM10",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.originalLineages",
    "meaning": "originalLineages",
    "unit": "count",
    "scope": "SM10",
    "value": 6,
    "min": 6,
    "max": 6,
    "status": "FIXED",
    "history": [
      {
        "value": 6,
        "reason": "Approved source 0574 §67"
      }
    ]
  },
  {
    "id": "SM10.failedLiberations",
    "meaning": "failedLiberations",
    "unit": "count",
    "scope": "SM10",
    "value": 3,
    "min": 3,
    "max": 3,
    "status": "FIXED",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0574 §67"
      }
    ]
  }
]
export function sm10ParameterValues(overrides={}){validateParameterRegistry(SM10_PARAMETERS);const out=Object.fromEntries(SM10_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM10_PARAMETERS.find(p=>p.id==='SM10.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}for(const k of Object.keys(out).filter(k=>k.endsWith('YearsLow')))if(out[k]>out[k.replace(/Low$/,'High')])throw new RangeError('reversed range');return out}
