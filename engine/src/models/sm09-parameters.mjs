import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM09_PARAMETERS=[
  {
    "id": "SM09.automaticSecularization",
    "meaning": "automaticSecularization",
    "unit": "1/year",
    "scope": "SM09",
    "value": 0,
    "min": 0,
    "max": 0,
    "status": "FIXED",
    "history": [
      {
        "value": 0,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.formationMultiplier",
    "meaning": "formationMultiplier",
    "unit": "1",
    "scope": "SM09",
    "value": 1.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1.5,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.earlyFormationMultiplier",
    "meaning": "earlyFormationMultiplier",
    "unit": "1",
    "scope": "SM09",
    "value": 3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.affiliationHalfLife",
    "meaning": "affiliationHalfLife",
    "unit": "year",
    "scope": "SM09",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.faithHalfLife",
    "meaning": "faithHalfLife",
    "unit": "year",
    "scope": "SM09",
    "value": 8,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 8,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.trustHalfLife",
    "meaning": "trustHalfLife",
    "unit": "year",
    "scope": "SM09",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.relationsHalfLife",
    "meaning": "relationsHalfLife",
    "unit": "year",
    "scope": "SM09",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.memoryHalfLife",
    "meaning": "memoryHalfLife",
    "unit": "year",
    "scope": "SM09",
    "value": 150,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 150,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.schismMultiplier",
    "meaning": "schismMultiplier",
    "unit": "1",
    "scope": "SM09",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.fusionMultiplier",
    "meaning": "fusionMultiplier",
    "unit": "1",
    "scope": "SM09",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM09.earlyDiversityPreference",
    "meaning": "earlyDiversityPreference",
    "unit": "1",
    "scope": "SM09",
    "value": 0.15,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0572 §44; reference candidate, not mandatory event threshold"
      }
    ]
  }
]
export function sm09ParameterValues(overrides={}){validateParameterRegistry(SM09_PARAMETERS);const out=Object.fromEntries(SM09_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM09_PARAMETERS.find(p=>p.id==='SM09.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}if(out.formationYearsLow>out.formationYearsHigh)throw new RangeError('reversed range');return out}
