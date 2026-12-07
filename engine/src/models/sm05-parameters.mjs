// SM05 §67: original provisional values; bounds are provisional engineering constraints.
import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM05_PARAMETERS = [
  {
    "id": "SM05.agglomeration",
    "meaning": "agglomeration",
    "unit": "1",
    "scope": "SM05",
    "value": 0.15,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.15,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.congestion",
    "meaning": "congestion",
    "unit": "1",
    "scope": "SM05",
    "value": 0.25,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.25,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.capitalExponent",
    "meaning": "capitalExponent",
    "unit": "1",
    "scope": "SM05",
    "value": 0.35,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.35,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.laborExponent",
    "meaning": "laborExponent",
    "unit": "1",
    "scope": "SM05",
    "value": 0.65,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.65,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.annualDepreciation",
    "meaning": "annualDepreciation",
    "unit": "1/year",
    "scope": "SM05",
    "value": 0.04,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.04,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.investmentHorizon",
    "meaning": "investmentHorizon",
    "unit": "year",
    "scope": "SM05",
    "value": 5,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.urbanTierPersistence",
    "meaning": "urbanTierPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 5,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.metropolitanPersistence",
    "meaning": "metropolitanPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 10,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.industrialChangeWindow",
    "meaning": "industrialChangeWindow",
    "unit": "year",
    "scope": "SM05",
    "value": 30,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 30,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
  {
    "id": "SM05.productivityPersistence",
    "meaning": "productivityPersistence",
    "unit": "year",
    "scope": "SM05",
    "value": 10,
    "min": 0,
    "max": 100,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0564 §67 initial candidate"
      }
    ]
  },
{
  "id": "SM05.villagePopulation",
  "meaning": "villagePopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 100,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 100,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
},
{
  "id": "SM05.townPopulation",
  "meaning": "townPopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 1000,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 1000,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
},
{
  "id": "SM05.smallTownPopulation",
  "meaning": "smallTownPopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 5000,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 5000,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
},
{
  "id": "SM05.smallCityPopulation",
  "meaning": "smallCityPopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 20000,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 20000,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
},
{
  "id": "SM05.mediumCityPopulation",
  "meaning": "mediumCityPopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 100000,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 100000,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
},
{
  "id": "SM05.largeCityPopulation",
  "meaning": "largeCityPopulation",
  "unit": "person",
  "scope": "SM05",
  "value": 500000,
  "min": 1,
  "max": 9007199254740991,
  "status": "PROVISIONAL",
  "history": [
    {
      "value": 500000,
      "reason": "Approved source 0564 §2 initial urban population classification"
    }
  ]
}
]
export function sm05ParameterValues(overrides={}){validateParameterRegistry(SM05_PARAMETERS);const out=Object.fromEntries(SM05_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM05_PARAMETERS.find(p=>p.id==='SM05.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max)throw new RangeError('invalid override');out[k]=v}return out}
