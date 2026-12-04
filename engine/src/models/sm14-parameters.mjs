import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM14_PARAMETERS=[
  {
    "id": "SM14.frontierRate",
    "meaning": "frontierRate",
    "unit": "1/year",
    "scope": "SM14",
    "value": 0.12,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.12,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.governanceRecoveryRate",
    "meaning": "governanceRecoveryRate",
    "unit": "1/year",
    "scope": "SM14",
    "value": 0.08,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.08,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.organizationMultiplier",
    "meaning": "organizationMultiplier",
    "unit": "1",
    "scope": "SM14",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.economicRecoveryMultiplier",
    "meaning": "economicRecoveryMultiplier",
    "unit": "1",
    "scope": "SM14",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.autonomyMultiplier",
    "meaning": "autonomyMultiplier",
    "unit": "1",
    "scope": "SM14",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.domesticBurdenMultiplier",
    "meaning": "domesticBurdenMultiplier",
    "unit": "1",
    "scope": "SM14",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.originalLineages",
    "meaning": "originalLineages",
    "unit": "count",
    "scope": "SM14",
    "value": 6,
    "min": 6,
    "max": 6,
    "status": "FIXED",
    "history": [
      {
        "value": 6,
        "reason": "Approved source 0582 §57"
      }
    ]
  },
  {
    "id": "SM14.legacyFrontierMultiplier",
    "meaning": "legacyFrontierMultiplier",
    "unit": "1",
    "scope": "SM14",
    "value": 1.3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "EXPERIMENTAL",
    "history": [
      {
        "value": 1.3,
        "reason": "Approved source 0582 §57; historical alternative, never applied cumulatively"
      }
    ]
  }
]
export function sm14ParameterValues(overrides={}){validateParameterRegistry(SM14_PARAMETERS);const out=Object.fromEntries(SM14_PARAMETERS.filter(p=>p.status!=='EXPERIMENTAL').map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM14_PARAMETERS.find(p=>p.id==='SM14.'+k);if(!p||p.status==='EXPERIMENTAL'||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}if(out.earlyResearchLow>out.earlyResearchHigh)throw new RangeError('reversed range');return out}
