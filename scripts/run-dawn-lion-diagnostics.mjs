import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {runDawn,createDawnGenesis} from '../controller/dawn-landscape.mjs'
import {createLionDiagnostics} from '../controller/dawn-lion-diagnostics.mjs'
const base=new URL('../evaluation/dawn-landscape-v1/',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL(name,base),'utf8'))
const baseline=await read('summary.json'),land=await read('map.json')
for(const [name,hash] of Object.entries(baseline.hashes))
 assert.equal(createHash('sha256').update(await readFile(new URL(name,base))).digest('hex'),hash)
const out=new URL('../evaluation/dawn-lion-diagnostics-v1/',import.meta.url)
await mkdir(out,{recursive:true})
const summary=[],hashes={}
for(const name of ['A','B','C','D','D137']){
 const arm=name[0],seed=name==='D137'?137:42,control=await read(name+'.json'),diag=createLionDiagnostics(land)
 const r=runDawn(land,{arm,seed,years:300,onLionQuarter:diag.observe})
 for(const k of ['annual','frames','totals','last100'])assert.deepEqual(r[k],control[k],name+' '+k)
 if(name==='D'){assert.deepEqual(r.state,(await read('nature.json')).state);assert.deepEqual(createDawnGenesis(land,r.state),await read('genesis.json'))}
 const d=diag.finish(),columns=Object.keys(d.annual[0]),rows=d.annual.map(x=>columns.map(k=>x[k]))
 const raw=JSON.stringify({arm,seed,columns,rows})+'\n'
 await writeFile(new URL(name+'.json',out),raw);hashes[name+'.json']=createHash('sha256').update(raw).digest('hex')
 summary.push({name,arm,seed,initial:d.initial,total:d.total,extinctionQuarter:d.extinctionQuarter,last:d.last,replayIdentical:true})
 console.log(name,JSON.stringify(summary.at(-1)))
}
await writeFile(new URL('summary.json',out),JSON.stringify({schema:'civitas-dawn-lion-diagnostics-v1',years:300,tiles:land.tiles.length,patches:land.patches.length,summary,hashes},null,2)+'\n')
