import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM02_PARAMETERS=[
  {
    "id": "SM02.earthRadius",
    "meaning": "earthRadius",
    "unit": "km",
    "scope": "SM02",
    "value": 6371,
    "min": 5e-324,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 6371,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.terrainRelief",
    "meaning": "terrainRelief",
    "unit": "1",
    "scope": "SM02",
    "value": 0.04,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.landConversionLow",
    "meaning": "landConversionLow",
    "unit": "1/year",
    "scope": "SM02",
    "value": 0.005,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.005,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.landConversionHigh",
    "meaning": "landConversionHigh",
    "unit": "1/year",
    "scope": "SM02",
    "value": 0.05,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.05,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.infrastructureDecayLow",
    "meaning": "infrastructureDecayLow",
    "unit": "1/year",
    "scope": "SM02",
    "value": 0.005,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.005,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.infrastructureDecayHigh",
    "meaning": "infrastructureDecayHigh",
    "unit": "1/year",
    "scope": "SM02",
    "value": 0.03,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.03,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.roadAlpha",
    "meaning": "roadAlpha",
    "unit": "1",
    "scope": "SM02",
    "value": 0.15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  },
  {
    "id": "SM02.roadBeta",
    "meaning": "roadBeta",
    "unit": "1",
    "scope": "SM02",
    "value": 4,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 4,
        "reason": "Approved source 0558 §35; spherical approximation or initial candidate"
      }
    ]
  }
]
export function sm02ParameterValues(overrides={}){validateParameterRegistry(SM02_PARAMETERS);const out=Object.fromEntries(SM02_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM02_PARAMETERS.find(p=>p.id==='SM02.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}if(out.landConversionLow>out.landConversionHigh||out.infrastructureDecayLow>out.infrastructureDecayHigh)throw new RangeError('reversed candidate range');return out}
