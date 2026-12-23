import {readFile,writeFile,rename} from 'node:fs/promises';
import {compareRealLateral} from './real-decadal-resume.mjs';
const [prefix,nArg='48',depthArg='0',yearsArg='1']=process.argv.slice(2);
if(!prefix)throw Error('usage: node real-decadal-run.mjs PREFIX [steps/year] [initial depth] [years]');
const n=Number(nArg),initialDepth=Number(depthArg),years=Number(yearsArg);
if(!Number.isInteger(n)||n<12||n%12||!Number.isInteger(years)||years<1||!Number.isFinite(initialDepth)||initialDepth<0||initialDepth>30)throw Error('invalid arguments');
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const rows=await read('./real-terrain-bands.json'),links=await read('./real-lateral-links.json');
const file=prefix+'.checkpoint.json';let resume=null;
try{resume=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
async function atomic(path,data){await writeFile(path+'.tmp',JSON.stringify(data));await rename(path+'.tmp',path);}
for(let i=0;i<years;i++){const out=compareRealLateral(rows,links,{n,initialDepth,years:1,resume});await atomic(prefix+'.year-'+out.checkpoint.year+'.json',out.results);await atomic(file,out.checkpoint);resume=out.checkpoint;console.log(JSON.stringify({year:resume.year,err:resume.err}));}
