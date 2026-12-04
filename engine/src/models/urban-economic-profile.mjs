import {fraction,nonnegative,finite} from './numeric.mjs'
export const INDUSTRY_CLASSES=Object.freeze(['農林水産','鉱業','エネルギー','基礎素材','製造業','建設業','商業','運輸・物流','金融・保険','情報・学術','医療・公共サービス','文化・観光・生活サービス'])
export function industryClassification(id,category,layer){
 if(typeof id!=='string'||!id.trim()||!INDUSTRY_CLASSES.includes(category)||!(layer===null||Number.isInteger(layer)&&layer>=1&&layer<=4))throw new RangeError('invalid industry classification')
 return {id,category,layer}
}
export function urbanMigrationSignals(employment,housing,wages,services){
 return Object.fromEntries(Object.entries({employment,housing,wages,services}).map(([k,v])=>[k,fraction(v,k)]))
}
export function urbanCenterProfile(capital,largest,economic,religious,academic){
 for(const v of [capital,largest,economic,religious,academic])if(v!==null&&(typeof v!=='string'||!v.trim()))throw new RangeError('invalid center id')
 return {capital,largest,economic,religious,academic}
}
export function livingStandardProfile(income,nutrition,housing,medical,education,services,leisure,safety){
 return Object.fromEntries(Object.entries({income,nutrition,housing,medical,education,services,leisure,safety}).map(([k,v])=>[k,fraction(v,k)]))
}
export function realOutputGrowth(previous,current){
 nonnegative(previous,'previous');nonnegative(current,'current')
 return previous===0?null:finite((current-previous)/previous,'growth')
}
