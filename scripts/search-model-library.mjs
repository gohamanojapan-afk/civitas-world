#!/usr/bin/env node
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const catalogPath=new URL('../model-library/catalog.json',import.meta.url);
const c=JSON.parse(readFileSync(catalogPath,'utf8'));
const classify=p=>{
 if(/^engine\/src\/models\/.*\.mjs$/.test(p))return 'model';
 if(/^evaluation\/.*\.(mjs|js|py)$/.test(p))return 'experiment';
 if(/^(engine\/tests|codex\/tests|tests)\/.*\.(mjs|js|ts|py)$|^scripts\/(test|validate|audit|benchmark)[^/]*\.(mjs|py)$/.test(p))return 'test';
 if(/^\.github\/workflows\/.*\.ya?ml$/.test(p))return 'workflow';
 if(/^evaluation\/.*\.(md|json|csv|jsonl)$/.test(p)||/^(ROADMAP.*|DEVELOPMENT-.*|[A-Z][A-Z0-9-]+)\.md$/.test(p))return 'evidence';
 if(/^(engine\/src|controller|world|scripts|codex\/src)\/.*\.(mjs|js|ts|py)$/.test(p))return 'otherSource';
};
const list=spawnSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024});
const tracked=list.status===0?list.stdout.split('\0').filter(Boolean):null;
const inventory=tracked?Object.fromEntries(Object.keys(c.inventory).map(k=>[k,tracked.filter(p=>classify(p)===k).sort()])):c.inventory;
const args=process.argv.slice(2);
if(args[0]==='--refresh'){
 if(!tracked)throw Error('Refresh requires a Git checkout; stage new files first.');
 c.inventory=inventory;
 writeFileSync(catalogPath,JSON.stringify(c,null,2)+'\n');
 console.log('Updated inventory. Review curated evidence and commit catalog.');
}else if(args[0]==='--check'){
 const all=new Set(Object.values(inventory).flat());
 assert.equal(all.size,Object.values(inventory).flat().length,'duplicate paths');
 if(tracked&&JSON.stringify(c.inventory)!==JSON.stringify(inventory))console.log('Inventory snapshot differs; live Git inventory is authoritative. Optional --refresh.');
 for(const g of c.groups){
  for(const p of [...g.models,...g.experiments])assert(all.has(p),g.id+': missing '+p);
  for(const r of g.runs)assert(r.status==='completed'&&r.conclusion==='success'&&r.head_sha&&r.html_url,'invalid historical CI reference');
 }
 for(const s of c.inspectedExports)assert(all.has(s.path),'missing inspected model '+s.path);
 assert(c.groups.some(g=>g.id==='HYD-HEAD'&&g.models.some(p=>p.includes('bounded-lateral'))));
 assert(c.groups.some(g=>g.id==='PLANT-CNP'&&g.models.some(p=>p.includes('root-carbon'))));
 console.log('Catalog integrity OK'+(tracked?' (tracked inventory checked)':' (snapshot only; no Git checkout)'));
}else{
 if(!args.length){console.log('Usage: node scripts/search-model-library.mjs <keyword> [keyword...] | --check | --refresh');process.exit(0);}
 const q=args.map(x=>x.toLowerCase());
 const words=q.flatMap(x=>[x,...Object.entries(c.aliases).filter(([k])=>x.includes(k)).flatMap(([,v])=>v.split(' '))]);
 const matched=c.groups.filter(g=>words.some(x=>[g.id,g.title,g.tags,...g.models,...g.experiments].join(' ').toLowerCase().includes(x)));
 for(const g of matched){
  console.log('\n'+g.id+' '+g.title+'\n  '+g.scope+'\n  limits: '+g.limits);
  for(const p of [...g.models,...g.experiments])console.log('  '+p);
  for(const r of g.runs)console.log('  historical CI '+r.id+' @ '+r.head_sha+' '+r.html_url);
 }
 for(const [kind,paths] of Object.entries(inventory)){
  const hits=paths.filter(p=>words.some(w=>p.toLowerCase().includes(w)));
  if(hits.length)console.log('\n'+kind+' ('+hits.length+'):\n'+hits.join('\n'));
 }
 if(!matched.length&&!Object.values(inventory).flat().some(p=>words.some(w=>p.toLowerCase().includes(w))))console.log('No index hit. Search source contents, synonyms, specification and Git history before concluding a model is absent.');
 console.log('\nDiscovery only; open source, tests and historical CI; record reuse decision. Never infer absence from one query.');
}
