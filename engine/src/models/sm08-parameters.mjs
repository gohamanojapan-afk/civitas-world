import {validateParameterRegistry} from './parameter-contract.mjs'
export const SM08_PARAMETERS=[
  {
    "id": "SM08.affinityDistance",
    "meaning": "affinityDistance",
    "unit": "1",
    "scope": "SM08",
    "value": 2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.supportHalfLife",
    "meaning": "supportHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 5,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 5,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.classHalfLife",
    "meaning": "classHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 10,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 10,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.partyHalfLife",
    "meaning": "partyHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 2,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 2,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.generationHalfLife",
    "meaning": "generationHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 25,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 25,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.memoryHalfLife",
    "meaning": "memoryHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 100,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 100,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.factionHalfLife",
    "meaning": "factionHalfLife",
    "unit": "year",
    "scope": "SM08",
    "value": 15,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 15,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.legacyRevolutionReference",
    "meaning": "legacyRevolutionReference",
    "unit": "1",
    "scope": "SM08",
    "value": 0.667,
    "min": 0,
    "max": 1,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 0.667,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.formationMultiplier",
    "meaning": "formationMultiplier",
    "unit": "1",
    "scope": "SM08",
    "value": 1,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 1,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  },
  {
    "id": "SM08.earlyFormationMultiplier",
    "meaning": "earlyFormationMultiplier",
    "unit": "1",
    "scope": "SM08",
    "value": 3,
    "min": 0,
    "max": 1.7976931348623157e+308,
    "status": "PROVISIONAL",
    "history": [
      {
        "value": 3,
        "reason": "Approved source 0570 §38; reference candidate, not mandatory event threshold"
      }
    ]
  }
]
export function sm08ParameterValues(overrides={}){validateParameterRegistry(SM08_PARAMETERS);const out=Object.fromEntries(SM08_PARAMETERS.map(p=>[p.id.slice(5),p.value]));for(const [k,v] of Object.entries(overrides)){const p=SM08_PARAMETERS.find(p=>p.id==='SM08.'+k);if(!p||!Number.isFinite(v)||v<p.min||v>p.max||k.endsWith('HalfLife')&&v===0)throw new RangeError('invalid override');out[k]=v}if(out.formationYearsLow>out.formationYearsHigh)throw new RangeError('reversed range');return out}
