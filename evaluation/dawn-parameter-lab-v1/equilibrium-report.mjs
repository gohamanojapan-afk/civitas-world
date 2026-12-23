import {readFileSync,writeFileSync} from 'node:fs';
import {equilibriumDiagnostics as diagnose} from './equilibrium-diagnostics.mjs';
const data=JSON.parse(readFileSync(process.argv[2],'utf8'));
const report={};
for(const arm of ['normal','wet']){
 const a=data[arm];if(a.length<20)throw Error('insufficient years');
 report[arm]=a.map((y,i)=>({year:y.year,...diagnose(a.slice(Math.max(0,i-19),i+1))})).filter(x=>x.ready);
}
if(data.normal.length!==data.wet.length)throw Error('unmatched years');
report.historyDifference=[];
for(let i=9;i<data.normal.length;i+=10){
 const a=data.normal.slice(i-9,i+1),b=data.wet.slice(i-9,i+1);
 const matched=[...a,...b].map((y,j)=>({...y,year:j+1}));
 report.historyDifference.push({year:i+1,...diagnose(matched)});
}
writeFileSync(process.argv[3]??'equilibrium-report.json',JSON.stringify(report));
for(const arm of ['normal','wet','historyDifference']){
 const a=report[arm];console.log(arm,JSON.stringify({firstStable:a.find(x=>x.stable)?.year??null,decades:a.filter(x=>x.year%10===0).map(x=>({year:x.year,stable:x.stable,changes:Object.fromEntries(Object.entries(x.metrics).map(([k,v])=>[k,v.relativeSpatialChange]))}))}));
}
