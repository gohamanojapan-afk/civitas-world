import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM16_PARAMETERS=[
  {
    "id": "SM16.forestRegeneration",
    "meaning": "forestRegeneration",
    "unit": "1/year",
    "scope": "SM16",
    "value": 0.03,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.03,
        "reason": "Approved source 0586 §50"
      }
    ]
  },
  {
    "id": "SM16.soilRecovery",
    "meaning": "soilRecovery",
    "unit": "1/year",
    "scope": "SM16",
    "value": 0.01,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.01,
        "reason": "Approved source 0586 §50"
      }
    ]
  },
  {
    "id": "SM16.infrastructureRecovery",
    "meaning": "infrastructureRecovery",
    "unit": "1/year",
    "scope": "SM16",
    "value": 0.12,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.12,
        "reason": "Approved source 0586 §50"
      }
    ]
  }
]
export function sm16ParameterValues(overrides={}){validateParameterRegistry(SM16_PARAMETERS);const out=Object.fromEntries(SM16_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM16_PARAMETERS.find(p=>p.id==='SM16.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||((k.endsWith('HalfLife')||k==='evaluationInterval'||k==='eraWindow')&&v===0))throw new RangeError('invalid override');out[k]=v}return out}
