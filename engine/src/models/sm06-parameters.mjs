import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM06_PARAMETERS=[
  {
    "id": "SM06.currencyTrustHalfLife",
    "meaning": "currencyTrustHalfLife",
    "unit": "year",
    "scope": "SM06",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.internationalCurrencyHalfLife",
    "meaning": "internationalCurrencyHalfLife",
    "unit": "year",
    "scope": "SM06",
    "value": 15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 15,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.inflationTarget",
    "meaning": "inflationTarget",
    "unit": "1/year",
    "scope": "SM06",
    "value": 0.02,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.02,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.inflationGapCoefficient",
    "meaning": "inflationGapCoefficient",
    "unit": "1",
    "scope": "SM06",
    "value": 0.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.5,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.outputGapCoefficient",
    "meaning": "outputGapCoefficient",
    "unit": "1",
    "scope": "SM06",
    "value": 0.5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.5,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.capitalRatio",
    "meaning": "capitalRatio",
    "unit": "1",
    "scope": "SM06",
    "value": 0.08,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.08,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.valuationHorizon",
    "meaning": "valuationHorizon",
    "unit": "year",
    "scope": "SM06",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.policyDelayLow",
    "meaning": "policyDelayLow",
    "unit": "quarter",
    "scope": "SM06",
    "value": 2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.policyDelayHigh",
    "meaning": "policyDelayHigh",
    "unit": "quarter",
    "scope": "SM06",
    "value": 6,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 6,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
  {
    "id": "SM06.hegemonyPersistence",
    "meaning": "hegemonyPersistence",
    "unit": "year",
    "scope": "SM06",
    "value": 20,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 20,
        "reason": "Approved source 0566 §90; institution-dependent candidate"
      }
    ]
  },
{
  "id": "SM06.internationalTrustWeight",
  "meaning": "internationalTrustWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.2,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.2,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.tradeUseWeight",
  "meaning": "tradeUseWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.financialLiquidityWeight",
  "meaning": "financialLiquidityWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.purchasingStabilityWeight",
  "meaning": "purchasingStabilityWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.15,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.15,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.settlementNetworkWeight",
  "meaning": "settlementNetworkWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.1,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.1,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.propertyRightsWeight",
  "meaning": "propertyRightsWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.1,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.1,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.safeAssetWeight",
  "meaning": "safeAssetWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.1,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.1,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
},
{
  "id": "SM06.politicalInfluenceWeight",
  "meaning": "politicalInfluenceWeight",
  "unit": "1",
  "scope": "SM06",
  "value": 0.05,
  "min": 0,
  "max": 1,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 0.05,
      "reason": "Approved source 0566 §§69–71 initial weight"
    }
  ]
}
]
export function sm06ParameterValues(overrides={}){validateParameterRegistry(SM06_PARAMETERS);const out=Object.fromEntries(SM06_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM06_PARAMETERS.find(p=>p.id==='SM06.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}if(out.policyDelayLow>out.policyDelayHigh||out.currencyTrustHalfLife<=0||out.internationalCurrencyHalfLife<=0)throw new RangeError('invalid duration');return out}
