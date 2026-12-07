import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM13_PARAMETERS=[
  {
    "id": "SM13.fatigueMultiplier",
    "meaning": "fatigueMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.fiscalBurdenMultiplier",
    "meaning": "fiscalBurdenMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.occupationCostMultiplier",
    "meaning": "occupationCostMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.recoveryMultiplier",
    "meaning": "recoveryMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.loyaltyMultiplier",
    "meaning": "loyaltyMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.interventionMultiplier",
    "meaning": "interventionMultiplier",
    "unit": "1",
    "scope": "SM13",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
  {
    "id": "SM13.failedLiberations",
    "meaning": "failedLiberations",
    "unit": "count",
    "scope": "SM13",
    "value": 3,
    "min": 3,
    "max": 3,
    "status": "FIXED",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0580 §59"
      }
    ]
  },
{
  "id": "SM13.warPopulationWeight",
  "meaning": "warPopulationWeight",
  "unit": "1",
  "scope": "SM13",
  "value": 0.3,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.3,
      "reason": "Approved source 0580 §44 provisional war scale index"
    }
  ]
},
{
  "id": "SM13.warEconomyWeight",
  "meaning": "warEconomyWeight",
  "unit": "1",
  "scope": "SM13",
  "value": 0.3,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.3,
      "reason": "Approved source 0580 §44 provisional war scale index"
    }
  ]
},
{
  "id": "SM13.warGeographyWeight",
  "meaning": "warGeographyWeight",
  "unit": "1",
  "scope": "SM13",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0580 §44 provisional war scale index"
    }
  ]
},
{
  "id": "SM13.warCivilizationWeight",
  "meaning": "warCivilizationWeight",
  "unit": "1",
  "scope": "SM13",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0580 §44 provisional war scale index"
    }
  ]
}
]
export function sm13ParameterValues(overrides={}){validateParameterRegistry(SM13_PARAMETERS);const out=Object.fromEntries(SM13_PARAMETERS.filter(p=>p.status!=='EXPERIMENTAL').map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM13_PARAMETERS.find(p=>p.id==='SM13.'+k);if(!p||p.status==='EXPERIMENTAL'||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}if(out.earlyResearchLow>out.earlyResearchHigh)throw new RangeError('reversed range');return out}
