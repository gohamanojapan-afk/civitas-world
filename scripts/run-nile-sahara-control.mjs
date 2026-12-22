// NS003/NS029 control: no changed world law, opening stocks or scenario settings.
// Existing annual engine, closed approved 457-cell geometry, same food journal
// and purchasing-power audit used by the four-region economics lab.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {initializeNileSaharaRelease} from '../controller/nile-sahara-scope.mjs'
import {advanceScenarioState} from '../controller/prototype-core.mjs'
import {validateAnnualState} from '../controller/annual-state-validation.mjs'
import {auditLabFoodYear} from '../controller/economics-lab.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../controller/annual-checkpoint.mjs'
const years=Number(process.argv[2]??20),output=resolve(process.argv[3]??'evaluation/nile-sahara-control-v1'),sourceRevision=process.argv[4]
assert.ok(Number.isInteger(years)&&years>=1&&years<=100,'years must be 1–100')
assert.match(sourceRevision??'',/^[0-9a-f]{40}$/,'pass the exact source revision as fourth argument')
const sha=s=>createHash('sha256').update(s).digest('hex')
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')
const scopeText=await read('world/scenarios/nile-sahara-scope-v2.json'),releaseText=await read('world/scenarios/nile-sahara-release-v2.json'),scope=JSON.parse(scopeText),release=JSON.parse(releaseText)
const full=await loadFixedScenarioGeography(),{state:initial,geography}=initializeNileSaharaRelease(full,scope,release)
const ids=new Set(scope.areaCandidate.tileIds),nile=new Set(scope.localComponents.nile),sahara=new Set(scope.localComponents.sahara)
const zone=id=>nile.has(id)?'nile':sahara.has(id)?'sahara':'addedArea'
const sum=(xs,key)=>xs.reduce((n,x)=>n+(x[key]??0),0)
const fields=['year','id','zone','population','openingPopulation','demand','harvest','consumed','unmet','imports','exports','discarded','foodStock','goodsScaled','wagesScaled','savingsScaled','savingsDepositedScaled','savingsWithdrawnScaled','awayDays','jobLotDays','farmWorkers','extractionWorkers','unassignedWorkers','births','deaths','arrivals','departures']
const additive=fields.slice(3)
const csv=[fields.join(',')],history=[]
function flows(before,after){
 const v=new Map([...ids].map(id=>[id,{births:0,deaths:0,arrivals:0,departures:0}]))
 const entries=after.journal.slice(before.journal.length)
 assert.equal(entries.length,1)
 for(const [kind,a,b,n] of JSON.parse(entries[0][1])){
  if(kind==='recordBirths'||kind==='recordDeaths'){assert.ok(ids.has(a));v.get(a)[kind==='recordBirths'?'births':'deaths']+=b}
  if(kind==='movePopulation'){assert.ok(ids.has(a)&&ids.has(b));v.get(a).departures+=n;v.get(b).arrivals+=n}
 }
 for(const [id,x] of v)assert.equal(before.state.population.get(id)+x.births-x.deaths+x.arrivals-x.departures,after.state.population.get(id),'tile population balance '+id)
 return v
}
function rows(s,v=null){
 const l=s.ledgerCheckpoint.state
 return [...s.world.tiles].sort((a,b)=>a.id.localeCompare(b.id)).map(t=>{
  const id=t.id,f=t.annualFoodEvidence,w=t.quarterlyWorkEvidence,h=t.localEconomyEvidence,sav=t.workerSavingsEvidence,pop=l.population.get(id)
  return {year:s.world.year,id,zone:zone(id),population:pop,openingPopulation:f?.openingPopulation??pop,demand:f?.demand??null,harvest:f?.harvest??null,consumed:f?.consumed??null,unmet:f?.unmet??null,imports:f?.imports??null,exports:f?.exports??null,discarded:f?.discarded??null,foodStock:l.food.get(id),goodsScaled:l.industrialInventory.get('goods:'+id),wagesScaled:sav?.wages??null,savingsScaled:l.industrialInventory.get('worker-savings:'+id),savingsDepositedScaled:sav?.deposited??null,savingsWithdrawnScaled:sav?.withdrawn??null,awayDays:w?.awayDays??null,jobLotDays:w?.jobLotDays??null,farmWorkers:h?.farm??null,extractionWorkers:h?.extraction??null,unassignedWorkers:h?.remaining??null,births:v?.get(id)?.births??null,deaths:v?.get(id)?.deaths??null,arrivals:v?.get(id)?.arrivals??null,departures:v?.get(id)?.departures??null}
 })
}
function summarize(rows){
 const out=Object.fromEntries(additive.map(k=>[k,rows[0][k]===null?null:sum(rows,k)]))
 return {...out,tiles:rows.length,inhabitedTiles:rows.filter(r=>r.population>0).length,foodDeficitTiles:rows[0].unmet===null?null:rows.filter(r=>r.unmet>0).length,foodSatisfiedTiles:rows[0].unmet===null?null:rows.filter(r=>r.openingPopulation>0&&r.unmet===0).length}
}
function capture(s,v,audit,emergence){
 const r=rows(s,v)
 for(const row of r)csv.push(fields.map(k=>row[k]??'').join(','))
 const jobs=s.world.jobLotContracts??[],work=s.world.quarterlyWorkContracts??[]
 const regions=Object.fromEntries(['all','nile','sahara','addedArea'].map(k=>[k,summarize(k==='all'?r:r.filter(x=>x.zone===k))]))
 const reading={year:s.world.year,regions,serviceContracts:work.length,serviceOffers:s.world.quarterlyWageOffers?.length??0,textileContracts:jobs.filter(x=>x.kind==='textile').length,roadContracts:jobs.filter(x=>x.kind==='road').length,jobLotPostings:s.world.jobLotPostings?.length??0,nations:s.world.entities.nations?.filter(n=>n.status==='active').length??0,settlements:s.world.entities.settlements?.length??0,foodAudit:audit?{tileBalanceError:sum(audit.rows,'balanceError'),transitBalanceError:audit.transitBalanceError,transitLoss:audit.transitLoss}:null,purchasingPowerReconciled:emergence?.purchasingPower?.reconciled??null}
 history.push(reading)
 console.log(JSON.stringify({year:reading.year,population:regions.all.population,harvest:regions.all.harvest,unmet:regions.all.unmet,imports:regions.all.imports,inhabited:regions.all.inhabitedTiles,serviceContracts:reading.serviceContracts,jobs:jobs.length,savingsScaled:regions.all.savingsScaled}))
}
let s=initial
validateAnnualState(s);capture(s,null,null,null)
for(let y=1;y<=years;y++){
 const before=s.ledgerCheckpoint
 let emergence
 s=advanceScenarioState(s,geography,1,{shareImmutableHistory:true,onEmergence:x=>emergence=x})
 assert.equal(emergence.purchasingPower.reconciled,true)
 const audit=auditLabFoodYear(before,s.ledgerCheckpoint,[],new Map(s.world.tiles.map(t=>[t.id,t.annualFoodClimateEvidence?.openingSpoilage??[]])))
 const v=flows(before,s.ledgerCheckpoint)
 validateAnnualState(s)
 capture(s,v,audit,emergence)
}
const finalCheckpoint=encodeAnnualCheckpoint(s)
assert.equal(encodeAnnualCheckpoint(decodeAnnualCheckpoint(finalCheckpoint)),finalCheckpoint)
const summary={schema:'civitas-nile-sahara-control-v1',sourceRevision,earthSource:scope.earthSource,referenceSource:geography.earth.source,scopeSha256:sha(scopeText),releaseSha256:sha(releaseText),finalCheckpointSha256:sha(finalCheckpoint),seed:release.settings.seed,years,goodsScale:s.world.prototypeGoodsScale,settings:initial.scenario.settings,groups:{nile:nile.size,sahara:sahara.size,addedArea:ids.size-nile.size-sahara.size},units:{food:'kcal',goods:'integer scaled goods (100 = 1 goods)',labor:'persons or person-days as named',year0:'flow fields null before simulation'},history,limitations:'Single seed; uniform developer population; local runoff proxy only; no usable ore; no external economy; no temporary cargo/entrepreneur/owned merchant inventory policy enabled; no historical or geographic settlement calibration.'}
await mkdir(output,{recursive:true})
await writeFile(resolve(output,'summary.json'),JSON.stringify(summary,null,2)+'\n')
await writeFile(resolve(output,'tile-years.csv'),csv.join('\n')+'\n')
console.log(JSON.stringify({complete:true,output,years,hash:summary.finalCheckpointSha256}))
