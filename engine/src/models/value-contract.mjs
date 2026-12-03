import {weightedMean,weightedGeometricMean,bottleneck} from './sm01.mjs'
export function validateClassifiedValue(kind,value){
 if(!Number.isFinite(value))throw new RangeError('nonfinite value')
 const ranges={stock:[0,Infinity],ratio:[0,1],score:[0,100],signedScore:[-100,100],accumulation:[0,Infinity],price:[0,Infinity],balance:[-Infinity,Infinity],probability:[0,1],flow:[-Infinity,Infinity]}
 if(!Object.hasOwn(ranges,kind))throw new RangeError('unknown numeric class')
 const [min,max]=ranges[kind];if(value<min||value>max)throw new RangeError('value outside class');return value
}
// Preserve every component, using externally selected aggregation and weights.
export function hierarchicalEvaluation(node){
 const seen=new Set()
 function visit(n){
 if(!n||typeof n.id!=='string'||!n.id||seen.has(n.id))throw new RangeError('invalid or repeated node')
 seen.add(n.id)
 if(!Object.hasOwn(n,'children'))return {id:n.id,value:validateClassifiedValue('score',n.value)}
 if(!Array.isArray(n.children)||!n.children.length)throw new RangeError('empty children')
 const children=n.children.map(visit),values=children.map(c=>c.value)
 let value
 switch(n.method){case 'mean':value=weightedMean(values,n.weights);break;case 'geometric':value=weightedGeometricMean(values,n.weights);break;case 'minimum':value=bottleneck(values);break;default:throw new RangeError('unknown aggregation')}
 return {id:n.id,value,children}
 }
 return visit(node)
}
