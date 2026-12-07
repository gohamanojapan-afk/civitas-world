import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM03_PARAMETERS=[
  {
    "id": "SM03.premodernBirthLow",
    "meaning": "premodernBirthLow",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.03,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.03,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.premodernBirthHigh",
    "meaning": "premodernBirthHigh",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.045,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.045,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.premodernDeathLow",
    "meaning": "premodernDeathLow",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.025,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.025,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.premodernDeathHigh",
    "meaning": "premodernDeathHigh",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.04,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.lowMortalityLow",
    "meaning": "lowMortalityLow",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.005,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.005,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.lowMortalityHigh",
    "meaning": "lowMortalityHigh",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.015,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.015,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.populationPressure",
    "meaning": "populationPressure",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.015,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.015,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.socialIntegration",
    "meaning": "socialIntegration",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0.04,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.familyInheritance",
    "meaning": "familyInheritance",
    "unit": "1",
    "scope": "SM03",
    "value": 0.4,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.4,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.ethnicFormationScore",
    "meaning": "ethnicFormationScore",
    "unit": "score/100",
    "scope": "SM03",
    "value": 70,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 70,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.ethnicPersistence",
    "meaning": "ethnicPersistence",
    "unit": "year",
    "scope": "SM03",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
  {
    "id": "SM03.automaticSecularization",
    "meaning": "automaticSecularization",
    "unit": "1/year",
    "scope": "SM03",
    "value": 0,
    "min": 0,
    "max": 0,
    "status": "FIXED",
    "history": [
      {
        "value": 0,
        "reason": "Approved source 0560 §49; rate range endpoints are scenario candidates, not population rate limits"
      }
    ]
  },
{
  "id": "SM03.educationInheritance",
  "meaning": "educationInheritance",
  "unit": "1",
  "scope": "SM03",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0560 §29 initial weight"
    }
  ]
},
{
  "id": "SM03.communityInheritance",
  "meaning": "communityInheritance",
  "unit": "1",
  "scope": "SM03",
  "value": 0.25,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.25,
      "reason": "Approved source 0560 §29 initial weight"
    }
  ]
},
{
  "id": "SM03.experienceInheritance",
  "meaning": "experienceInheritance",
  "unit": "1",
  "scope": "SM03",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0560 §29 initial weight"
    }
  ]
},
{
  "id": "SM03.formationCommunity",
  "meaning": "formationCommunity",
  "unit": "1",
  "scope": "SM03",
  "value": 0.3,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.3,
      "reason": "Approved source 0560 §33 initial weight"
    }
  ]
},
{
  "id": "SM03.formationHistory",
  "meaning": "formationHistory",
  "unit": "1",
  "scope": "SM03",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0560 §33 initial weight"
    }
  ]
},
{
  "id": "SM03.formationCulture",
  "meaning": "formationCulture",
  "unit": "1",
  "scope": "SM03",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0560 §33 initial weight"
    }
  ]
},
{
  "id": "SM03.formationInheritance",
  "meaning": "formationInheritance",
  "unit": "1",
  "scope": "SM03",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0560 §33 initial weight"
    }
  ]
},
{
  "id": "SM03.formationRecognition",
  "meaning": "formationRecognition",
  "unit": "1",
  "scope": "SM03",
  "value": 0.1,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.1,
      "reason": "Approved source 0560 §33 initial weight"
    }
  ]
}
]
export function sm03ParameterValues(overrides={}){validateParameterRegistry(SM03_PARAMETERS);const out=Object.fromEntries(SM03_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM03_PARAMETERS.find(p=>p.id==='SM03.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}for(const [a,b] of [['premodernBirthLow','premodernBirthHigh'],['premodernDeathLow','premodernDeathHigh'],['lowMortalityLow','lowMortalityHigh']])if(out[a]>out[b])throw new RangeError('reversed candidate range');return out}
