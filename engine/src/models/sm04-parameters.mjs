import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM04_PARAMETERS=[
  {
    "id": "SM04.adultEnergy",
    "meaning": "adultEnergy",
    "unit": "kcal/day",
    "scope": "SM04",
    "value": 2200,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2200,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.reserveMonths",
    "meaning": "reserveMonths",
    "unit": "month",
    "scope": "SM04",
    "value": 24,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 24,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.grainElasticity",
    "meaning": "grainElasticity",
    "unit": "1",
    "scope": "SM04",
    "value": 0.2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.2,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.farmHorizon",
    "meaning": "farmHorizon",
    "unit": "year",
    "scope": "SM04",
    "value": 3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.soilRecovery",
    "supersededBy": "SM16.soilRecovery",
    "supersessionReason": "C-008: SM-16 owns fertility; retain SM-04 source candidate for historical trace only",
    "meaning": "soilRecovery",
    "unit": "1/year",
    "scope": "SM04",
    "value": 0.02,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.02,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.revolutionGain",
    "meaning": "revolutionGain",
    "unit": "1",
    "scope": "SM04",
    "value": 0.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.5,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.revolutionWindow",
    "meaning": "revolutionWindow",
    "unit": "year",
    "scope": "SM04",
    "value": 30,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  },
  {
    "id": "SM04.productivityPersistence",
    "meaning": "productivityPersistence",
    "unit": "year",
    "scope": "SM04",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0562 §52 initial candidate"
      }
    ]
  }
]
export function sm04ParameterValues(overrides={}){validateParameterRegistry(SM04_PARAMETERS);const out=Object.fromEntries(SM04_PARAMETERS.filter(p=>!p.supersededBy).map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){if(!Object.hasOwn(out,k)||!Number.isFinite(v)||v<0)throw new RangeError('invalid override');out[k]=v}return out}
