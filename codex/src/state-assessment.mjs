import {evaluateConditions} from './contract.mjs';
const commit='c33b627c09d8c448132af504b7f183193d99a16f';
const source=(path,blob,sections)=>Object.freeze({commit,path:'docs/approved_sources/transcript/'+path+'-assistant.txt',blob,sections:Object.freeze(sections)});
export const sources=Object.freeze({famine:source('0562','172c0564ffd21100d81d57f4fb000864ffdb2ed4',[39,40]),recovery:source('0582','8d4fde92b386cbea58d4a8709e976add950d8736',[50]),science:source('0584','669f3280c882f4728d94f2bb10a98a31bcb8374a',[34,52,53])});
function proposal(id,conditions,effects){const r=evaluateConditions(conditions);return {lawId:'WL-'+id,...r,hazard:null,mode:'assessment-only',effects:r.eligible?effects:[]};}
export function assessFamine(input){
 const keys=['production','logistics','purchasingPower','exclusion'];
 for(const k of keys)if(typeof input.causes?.[k]!=='boolean')throw new TypeError('missing cause '+k);
 for(const k of ['nutritionSeverity','affectedShare','durationNormalized','healthImpact'])if(!Number.isFinite(input[k])||input[k]<0||input[k]>1)throw new RangeError('invalid normalized '+k);
 const causes=keys.filter(k=>input.causes[k]);
 if(typeof input.assessmentMet!=='boolean')throw new TypeError('external assessment required');
 return {...proposal('FAMINE',[{id:'external-assessment',met:input.assessmentMet}],['propose-famine-record']),causes,classification:causes.length>1?'compound':causes[0]??null};
}
export function assessCivilizationRecovery(input){
 if(typeof input.stateRecovered!=='boolean'||!Array.isArray(input.functions)||!input.functions.length)throw new TypeError('invalid recovery input');
 const seen=new Set();for(const f of input.functions){if(typeof f.id!=='string'||!f.id||seen.has(f.id)||typeof f.recovered!=='boolean')throw new TypeError('invalid function');seen.add(f.id);}
 const recoveredFunctions=input.functions.filter(f=>f.recovered).map(f=>f.id);
 return {...proposal('CIVILIZATION-RECOVERY',[{id:'function-recovered',met:recoveredFunctions.length>0}],['propose-function-recovery-record']),recoveredFunctions,stateRecovered:input.stateRecovered};
}
export function assessPostEpidemic(input){
 if(typeof input.ended!=='boolean'||!Array.isArray(input.changedDomains)||input.changedDomains.some(x=>!['population','labor','land','finance','institutions'].includes(x))||new Set(input.changedDomains).size!==input.changedDomains.length)throw new TypeError('invalid epidemic assessment');
 return {...proposal('POST-EPIDEMIC',[{id:'ended',met:input.ended},{id:'observed-change',met:input.changedDomains.length>0}],['propose-post-epidemic-change-record']),changedDomains:[...input.changedDomains]};
}
