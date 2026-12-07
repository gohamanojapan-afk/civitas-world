import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM07_PARAMETERS=[
  {
    "id": "SM07.formationReference",
    "meaning": "formationReference",
    "unit": "1",
    "scope": "SM07",
    "value": 0.7,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.7,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.formationYearsLow",
    "meaning": "formationYearsLow",
    "unit": "year",
    "scope": "SM07",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.formationYearsHigh",
    "meaning": "formationYearsHigh",
    "unit": "year",
    "scope": "SM07",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.administrativeDelay",
    "meaning": "administrativeDelay",
    "unit": "day",
    "scope": "SM07",
    "value": 60,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 60,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.populationExponent",
    "meaning": "populationExponent",
    "unit": "1",
    "scope": "SM07",
    "value": 0.9,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.9,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.areaExponent",
    "meaning": "areaExponent",
    "unit": "1",
    "scope": "SM07",
    "value": 0.8,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.8,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.supportHalfLife",
    "meaning": "supportHalfLife",
    "unit": "year",
    "scope": "SM07",
    "value": 2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.performanceHalfLife",
    "meaning": "performanceHalfLife",
    "unit": "year",
    "scope": "SM07",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.institutionTrustHalfLife",
    "meaning": "institutionTrustHalfLife",
    "unit": "year",
    "scope": "SM07",
    "value": 15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 15,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.historicalLegitimacyHalfLife",
    "meaning": "historicalLegitimacyHalfLife",
    "unit": "year",
    "scope": "SM07",
    "value": 150,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 150,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM07.autonomyHalfLife",
    "meaning": "autonomyHalfLife",
    "unit": "year",
    "scope": "SM07",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0568 §29; reference candidate, not mandatory event threshold"
      }
    ]
  },
{
  "id": "SM07.formationPopulationWeight",
  "meaning": "formationPopulationWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
},
{
  "id": "SM07.formationEconomyWeight",
  "meaning": "formationEconomyWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
},
{
  "id": "SM07.formationAdministrationWeight",
  "meaning": "formationAdministrationWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
},
{
  "id": "SM07.formationSecurityWeight",
  "meaning": "formationSecurityWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
},
{
  "id": "SM07.formationCohesionWeight",
  "meaning": "formationCohesionWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
},
{
  "id": "SM07.formationLegitimacyWeight",
  "meaning": "formationLegitimacyWeight",
  "unit": "1",
  "scope": "SM07",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0568 §1 initial weight"
    }
  ]
}
]
export function sm07ParameterValues(overrides={}){validateParameterRegistry(SM07_PARAMETERS);const out=Object.fromEntries(SM07_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM07_PARAMETERS.find(p=>p.id==='SM07.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}if(out.formationYearsLow>out.formationYearsHigh)throw new RangeError('reversed range');return out}
