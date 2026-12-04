import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM15_PARAMETERS=[
  {
    "id": "SM15.earlyResearchLow",
    "meaning": "earlyResearchLow",
    "unit": "1",
    "scope": "SM15",
    "value": 3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.earlyResearchHigh",
    "meaning": "earlyResearchHigh",
    "unit": "1",
    "scope": "SM15",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.researchReturnsExponent",
    "meaning": "researchReturnsExponent",
    "unit": "1",
    "scope": "SM15",
    "value": 0.7,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.7,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.researchStaffExponent",
    "meaning": "researchStaffExponent",
    "unit": "1",
    "scope": "SM15",
    "value": 0.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.5,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.researchFundingExponent",
    "meaning": "researchFundingExponent",
    "unit": "1",
    "scope": "SM15",
    "value": 0.3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.3,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.researchEquipmentExponent",
    "meaning": "researchEquipmentExponent",
    "unit": "1",
    "scope": "SM15",
    "value": 0.2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.2,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.initialAdoptionRate",
    "meaning": "initialAdoptionRate",
    "unit": "1/year",
    "scope": "SM15",
    "value": 0.015,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.015,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.socialAdoptionRate",
    "meaning": "socialAdoptionRate",
    "unit": "1/year",
    "scope": "SM15",
    "value": 0.3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.3,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.technologyLossRate",
    "meaning": "technologyLossRate",
    "unit": "1/year",
    "scope": "SM15",
    "value": 0.02,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.02,
        "reason": "Approved source 0584 §59"
      }
    ]
  },
  {
    "id": "SM15.automaticSecularization",
    "meaning": "automaticSecularization",
    "unit": "1/year",
    "scope": "SM15",
    "value": 0,
    "min": 0,
    "max": 0,
    "status": "FIXED",
    "history": [
      {
        "value": 0,
        "reason": "Approved source 0584 §59"
      }
    ]
  }
]
export function sm15ParameterValues(overrides={}){validateParameterRegistry(SM15_PARAMETERS);const out=Object.fromEntries(SM15_PARAMETERS.filter(p=>p.status!=='EXPERIMENTAL').map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM15_PARAMETERS.find(p=>p.id==='SM15.'+k);if(!p||p.status==='EXPERIMENTAL'||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}if(out.earlyResearchLow>out.earlyResearchHigh)throw new RangeError('reversed range');return out}
