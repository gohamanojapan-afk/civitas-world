import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {createEntrepreneurMarket,entrepreneurId,entrepreneurSettings} from '../../controller/prototype-entrepreneur.mjs'
import {runEntrepreneurExperiment} from '../../controller/economics-lab.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'
const fixture=(savings,unmet=0)=>({world:{year:3,tiles:[{id:'A',annualFoodEvidence:{unmet}},{id:'B',annualFoodEvidence:{unmet:10}}],prototypeEntrepreneur:entrepreneurSettings},stock:new Map([['worker-savings:A',savings],['worker-savings:B',0],[entrepreneurId('A'),0],[entrepreneurId('B'),0],['goods:A',10],['goods:B',1000]])})
test('formation transfers only first order cost; merchant, not purchaser, advances actual seller and wage payments',()=>{
 const {world,stock}=fixture(300),before=new Map(stock),ops=[],market=createEntrepreneurMarket(world,stock,ops)
 const funded=market.fund('A',50,40)
 assert.deepEqual(funded,{account:entrepreneurId('A'),capitalOpening:90,contributed:90})
 assert.equal(stock.get('goods:B'),1000)
 assert.equal(stock.get('goods:A'),100)
 assert.equal(stock.get('worker-savings:A'),210)
 assert.equal(stock.get(entrepreneurId('A')),0)
 const settled=market.settle('A','B',180,90,funded)
 assert.equal(settled.capitalClosing,180)
 const ledger=new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:before})
 ledger.commit('merchant first working capital',ops)
 assert.deepEqual(ledger.snapshot().industrialInventory,stock)
 const r=market.finish().get('A')
 assert.equal(r.contributed,90);assert.equal(r.profit,90);assert.equal(r.closing,180)
})
test('no public injection or startup when prior food needs unmet, zero savings, or advance exceeds risk cap',()=>{
 for(const [savings,unmet] of [[0,0],[100,0],[300,10]]){
  const {world,stock}=fixture(savings,unmet),ops=[],before=new Map(stock)
  const market=createEntrepreneurMarket(world,stock,ops)
  assert.equal(market.fund('A',50,40),null);assert.equal(ops.length,0);assert.deepEqual(stock,before)
  assert.equal(market.finish().get('A').foundingYear,null)
 }
})
test('matched experiment: worker-owned merchant emerges exclusively from saved wages and retains real profits',()=>{
 const {runs:[control,experiment]}=runEntrepreneurExperiment({years:8,onFinalState:s=>{
  if(!s.world.prototypeEntrepreneur)return
  validateAnnualState(s)
  const a=s.world.tiles.find(t=>t.id==='A')
  a.entrepreneurEvidence.closing++
  assert.throws(()=>validateAnnualState(s),/entrepreneur evidence/)
  a.entrepreneurEvidence.closing--
 }})
 const start=experiment.history[4].rows[0].entrepreneurEvidence
 assert.equal(start.foundingYear,4);assert.ok(start.contributed>0&&start.profit>0)
 assert.equal(start.closing,start.contributed+start.profit)
 assert.equal(experiment.history[3].rows[0].entrepreneurCapital,0)
 assert.equal(experiment.history[4].rows[0].entrepreneurCapital,80.46)
 assert.equal(experiment.history[5].rows[0].entrepreneurCapital,120.78)
 assert.equal(experiment.history[8].rows[0].entrepreneurCapital,120.78) // no guaranteed new profits
 for(const h of experiment.history.slice(1)){assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)}
 assert.equal(experiment.history[4].unmet,control.history[4].unmet)
})
test('no merchant forms under closed road, absent buyer funds or unprofitable wages',()=>{
 for(const options of [{linkCapacity:0},{buyerGoods:0},{wageRate:10}]){
  const h=runEntrepreneurExperiment(options).runs[1].history
  assert.ok(h.every(y=>y.rows.every(t=>t.entrepreneurCapital===0)))
 }
})
test('forged contract prepayment and contribution rejected on save validation',()=>{
 runEntrepreneurExperiment({years:4,onFinalState:s=>{
  if(!s.world.prototypeEntrepreneur)return
  const x=s.world.temporaryCargoContracts.find(c=>c.entrepreneur)
  x.entrepreneur.capitalOpening++
  assert.throws(()=>validateAnnualState(s),/entrepreneur contract capital/);x.entrepreneur.capitalOpening--
  const a=s.world.tiles.find(t=>t.id==='A')
  a.workerSavingsEvidence.entrepreneurContribution++
  assert.throws(()=>validateAnnualState(s),/worker savings entrepreneur contribution/);a.workerSavingsEvidence.entrepreneurContribution--
  validateAnnualState(s)
 }})
})
