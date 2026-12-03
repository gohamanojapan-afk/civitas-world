const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const score=x=>{if(!Number.isFinite(x)||x<0||x>100)throw new RangeError('score');return x};
const axes=(x,keys)=>Object.fromEntries(keys.map(k=>[k,score(x[k])]));
export const newsAxes=Object.freeze(['human','economic','geographic','political','culturalReligious','expectedLongTerm']);
export const importanceAxes=Object.freeze(['initialSeverity','causalImpact','duration','memory','uniqueness']);
export function describeNewsAssessment(x){
 if(!['world','state','region','civilization'].includes(x.scope))throw new TypeError('scope');
 return {lawId:'WL-SM18-NEWS-ASSESSMENT',hazard:null,eventId:id(x.eventId),scope:x.scope,scopeId:id(x.scopeId),axes:axes(x.axes,newsAxes),assessedScore:score(x.assessedScore),effects:[]};
}
export function classifyNews(x){
 const s=score(x.assessedScore);
 return {lawId:'WL-SM18-NEWS-CLASS',hazard:null,eventId:id(x.eventId),tier:s>=90?'world-breaking':s>=80?'breaking':s>=60?'major':s>=30?'ordinary':'history-log',retainEvent:true,effects:[]};
}
export function describeHistoricalImportance(x){
 return {lawId:'WL-SM18-IMPORTANCE',hazard:null,eventId:id(x.eventId),axes:axes(x.axes,importanceAxes),historicalScore:score(x.historicalScore),automaticAgeIncrease:false,effects:[]};
}
export function describeHistoricalPerspective(x){
 if(!['actual-impact','contemporary','resident','official-state','official-religion','historian'].includes(x.kind))throw new TypeError('kind');
 if(!Number.isFinite(x.at))throw new TypeError('at');
 return {lawId:'WL-SM18-PERSPECTIVE',hazard:null,eventId:id(x.eventId),evaluatorId:id(x.evaluatorId),kind:x.kind,at:x.at,evaluationId:id(x.evaluationId),effects:[]};
}
