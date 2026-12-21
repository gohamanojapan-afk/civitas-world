import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {rainfedAllocation,runPopulationExperiment,runTradeExperiment,runTransportGrowthExperiment,runWorkerMarketExperiment} from '../../controller/economics-lab.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const row=(r,y,id)=>r.history[y].rows.find(x=>x.id===id)
test('rain-fed allocation preserves population and admits no unsupported desert residents',()=>{
 const a=rainfedAllocation(300)
 assert.deepEqual(a.map(x=>x.population),[212,88,0])
 assert.equal(a.reduce((n,x)=>n+x.population,0),300)
 assert.throws(()=>rainfedAllocation(100000),/exceeds/)
 assert.deepEqual(rainfedAllocation(0).map(x=>x.population),[0,0,0])
})
for(const seed of [1,42,314,512])test('controlled population and corridor counterfactual, seed '+seed,()=>{
 const p=runPopulationExperiment({seed}),[uniform,adaptive]=p.runs
 assert.equal(uniform.history[0].population,adaptive.history[0].population)
 assert.equal(uniform.history[1].unmet,79200000)
 assert.ok(adaptive.history.slice(1).every(x=>x.unmet===0&&x.foodBalanceError===0))
 assert.ok(adaptive.history.every(x=>x.rows[2].population===0))
 assert.ok(adaptive.history[5].population>uniform.history[5].population)
 const r=runTradeExperiment({seed}),[adjacent,relay,blocked,unfunded]=r.runs
 for(const run of r.runs)assert.ok(run.history.slice(1).every(x=>x.foodBalanceError===0&&x.tradeBalanceError===0&&x.purchasingPowerReconciled===true))
 assert.equal(row(relay,2,'E').imports,row(relay,2,'E').demand)
 assert.equal(row(relay,2,'E').unmet,0)
 assert.equal(row(blocked,2,'E').imports,0);assert.ok(row(blocked,2,'E').unmet>0)
 assert.equal(row(adjacent,2,'E').imports,0);assert.equal(row(unfunded,2,'E').imports,0)
 assert.ok(['B','C','D'].every(id=>row(relay,2,id).carrierGoods>0&&row(relay,2,id).corridorHandled>0))
 // One year of food access does not imply sustainable access: no repeat
 // buyer subsidy, and other needy residents compete with E for scarce jobs.
 assert.ok(row(relay,5,'E').unmet>0)
 assert.ok(relay.history[5].population>blocked.history[5].population)
 console.log(JSON.stringify({economicsLab:{seed,allocation:p.allocation.map(x=>[x.id,x.population]),populationFinal:p.runs.map(x=>({id:x.id,population:x.history[5].population,unmet:x.history[5].unmet})),tradeYear2:r.runs.map(x=>({id:x.id,terminal:row(x,2,'E'),totalUnmet:x.history[2].unmet,carrierReceipts:['B','C','D'].map(id=>row(x,2,id).carrierGoods)})),tradeFinal:r.runs.map(x=>({id:x.id,population:x.history[5].population,unmet:x.history[5].unmet,terminalUnmet:row(x,5,'E').unmet}))}}))
})

test('browser-safe validation agrees with actual node checkpoint encoding',()=>{
 const onFinalState=s=>assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)
 runPopulationExperiment({years:2,onFinalState});runTradeExperiment({years:2,onFinalState})
})
test('route trace identifies competition, physical blockage and missing buying power without affecting the simulation',()=>{
 const traced=runTradeExperiment(),untraced=runTradeExperiment({trace:false})
 const strip=r=>r.runs.map(x=>x.history.map(({corridorTrace,...h})=>h))
 assert.deepEqual(strip(traced),strip(untraced))
 const [,relay,blocked,unfunded]=traced.runs
 for(const year of [3,4]){
  const t=relay.history[year].corridorTrace,p=t.paths[0],a=p.attempts[0]
  assert.ok(p.before.capacityKcal>0&&p.before.sellableKcal>0&&p.before.buyerGoods>0)
  assert.equal(a.outcome,'no-capacity');assert.equal(a.capacityKcal,0);assert.equal(a.edgeRoom[0].remainingKcal,0)
  assert.ok(t.settlements.some(s=>s.rank<a.rank&&s.path[0]==='A'&&s.path[1]==='B'&&s.foodKcal===p.before.capacityKcal))
 }
 const t5=relay.history[5].corridorTrace,p5=t5.paths[0];assert.equal(p5.attempts[0].outcome,'food-offer-no-longer-eligible');assert.equal(p5.attempts[0].sellableKcal,0)
 const t2=relay.history[2].corridorTrace,p2=t2.paths[0];assert.equal(p2.attempts[0].outcome,'settled');assert.equal(p2.attempts[0].foodKcal,row(relay,2,'E').imports)
 const b=blocked.history[2].corridorTrace.paths[0];assert.equal(b.before.reason,'no-capacity');assert.equal(b.before.edgeRoom[2].remainingKcal,0);assert.equal(b.attempts.length,0)
 const u=unfunded.history[2].corridorTrace.paths[0];assert.equal(u.before.reason,'no-budget');assert.equal(u.before.buyerGoods,0);assert.equal(u.attempts.length,0)
})

test('endogenous transport capital improves funded transit under matched starting conditions',()=>{
 for(const seed of [1,42,314,512]){
  const r=runTransportGrowthExperiment({seed,onFinalState:s=>assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)}),[fixed,growth]=r.runs
  assert.equal(fixed.history[0].population,500);assert.equal(growth.history[0].population,500)
  for(const [a,b] of fixed.history[0].rows.map((a,i)=>[a,growth.history[0].rows[i]]))for(const k of ['population','foodStock','goods'])assert.equal(a[k],b[k])
  const total=(run,key)=>run.history.reduce((n,h)=>n+h.rows.reduce((m,t)=>m+(t[key]??0),0),0)
  const eImports=run=>run.history.reduce((n,h)=>n+(h.rows.find(r=>r.id==='E').imports??0),0)
  assert.ok(total(growth,'transportBuilt')>0)
  assert.ok(eImports(growth)>eImports(fixed))
  assert.ok(total(growth,'transportWorkers')>total(fixed,'transportWorkers'))
  for(const h of growth.history.slice(1)){
   assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)
   for(const t of h.rows){assert.equal(t.transportSpent,t.transportBuilt*2);if(t.unmet>0)assert.equal(t.transportBuilt,0)}
  }
 }
})

test('economics lab and main browser module scripts parse',()=>{
 for(const name of ['economics-lab','index']){
  const html=readFileSync(new URL('../../prototype/'+name+'.html',import.meta.url),'utf8')
  const module=html.match(/<script type="module">([\s\S]*?)<\/script>/)
  assert.ok(module,name)
  execFileSync(process.execPath,['--input-type=module','--check'],{input:module[1]})
 }
})

test('competitive service offers move actual workers and wages, and actual wages fund conserved savings',()=>{
 for(const seed of [1,42,314,512]){
  const {runs}=runWorkerMarketExperiment({seed,onFinalState:s=>assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(s)),s)})
  const [legacy,flat,competitive]=runs,year2=r=>r.history[2],b=(r,y)=>r.history[y].rows.find(x=>x.id==='B')
  assert.equal(b(legacy,2).awayDays,0)
  assert.equal(b(flat,2).awayDays,b(competitive,2).awayDays)
  assert.ok(b(competitive,2).workerWages>b(flat,2).workerWages)
  assert.equal(year2(flat).workContracts[0].employer,'A');assert.equal(year2(competitive).workContracts[0].employer,'C')
  assert.ok(year2(competitive).workContracts[0].wageBps>year2(competitive).workContracts[1].wageBps)
  assert.ok(b(competitive,2).workerSavings>b(flat,2).workerSavings)
  assert.ok(b(competitive,3).workerWithdrawn>0)
  for(const run of runs)for(const h of run.history.slice(1)){assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)}
  for(const run of [flat,competitive])for(let i=1;i<=5;i++)for(const [j,t] of run.history[i].rows.entries()){
   const old=run.history[i-1].rows[j];assert.ok(Math.abs((old.workerSavings??0)+(t.workerSaved??0)-(t.workerWithdrawn??0)-t.workerSavings)<1e-8)
   assert.ok(t.workerSaved<=t.workerWages);if(t.unmet>0)assert.equal(t.workerSaved,0)
  }
 }
})
