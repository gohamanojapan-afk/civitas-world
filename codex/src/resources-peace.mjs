import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const commit='c33b627c09d8c448132af504b7f183193d99a16f';
const src=(p,blob,section)=>Object.freeze({commit,path:'docs/approved_sources/transcript/'+p+'-assistant.txt',blob,section});
export const sources=Object.freeze({discovery:src('0558','e06910b08a6259a3b406bd082425b502aec8c897',14),environment:src('0586','093fcbebef2a87f81f8b300cb04563f2c3f303c7',19),energy:src('0586','093fcbebef2a87f81f8b300cb04563f2c3f303c7',23),bank:src('0566','3cef5cb319e435d2f88e9cde6d141be45aec6272','approved summary: central bank formation'),peace:src('0580','d93faf1693cce3c53dce1f05fa56f63c1263aa52',48)});
function factors(input,keys){for(const k of keys)if(!Number.isFinite(input.factors?.[k]))throw new TypeError('invalid factor '+k);}
function assessment(id,conditions,effect){const x=evaluateConditions(conditions);return {lawId:'WL-'+id,...x,hazard:null,mode:'assessment-only',effects:x.eligible?[effect]:[]};}
export function evaluateResourceDiscovery(input){
 factors(input,['technology','investment','geology','access']);
 if(!Number.isFinite(input.physicalRemaining)||!Number.isFinite(input.knownRemaining)||input.knownRemaining<0||input.physicalRemaining<input.knownRemaining)throw new RangeError('invalid resource stocks');
 return {lawId:'WL-RESOURCE-DISCOVERY',...describeStochasticLaw({conditions:[...input.conditions,{id:'undiscovered-stock',met:input.physicalRemaining>input.knownRemaining}],hazardPerYear:input.hazardPerYear,effects:['propose-resource-knowledge-increase']}),maxNewKnown:input.physicalRemaining-input.knownRemaining};
}
export function evaluateEnergyTransition(input){factors(input,['capacity','cost','equipment','technology','environmentalImpact']);return assessment('ENERGY-TRANSITION',input.conditions,'propose-energy-transition');}
export function evaluateCentralBank(input){factors(input,['settlementStability','currencyUnification','crisisResponse']);return assessment('CENTRAL-BANK',input.conditions,'propose-central-bank');}
export const peaceDomains=Object.freeze(['territory','sovereignty','finance','politics','dynasty','authority','military','economy','society']);
export function evaluatePeaceTerms(input){
 if(typeof input.warId!=='string'||!input.warId||!Array.isArray(input.terms)||!input.terms.length||input.terms.some(t=>!peaceDomains.includes(t.domain)||typeof t.id!=='string'||!t.id)||new Set(input.terms.map(t=>t.id)).size!==input.terms.length)throw new TypeError('invalid peace terms');
 return {...assessment('PEACE-TERMS',input.conditions,'propose-peace-terms'),warId:input.warId,terms:input.terms.map(t=>({id:t.id,domain:t.domain}))};
}
