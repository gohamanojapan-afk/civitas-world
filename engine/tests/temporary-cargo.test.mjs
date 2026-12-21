import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runTemporaryCargoExperiment} from '../../controller/economics-lab.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'
test('funded temporary deliveries pay workers and margin, relieve shortages, conserve stocks and survive checkpoint validation',()=>{
 const {runs:[standard,crews]}=runTemporaryCargoExperiment({onFinalState:s=>{
  if(!s.world.prototypeTemporaryCargo)return
  validateAnnualState(s)
  const x=s.world.temporaryCargoContracts[0]
  assert.ok(x)
  x.margin++;assert.throws(()=>validateAnnualState(s),/cargo settlement/);x.margin--
  x.physicalRoom++;assert.throws(()=>validateAnnualState(s),/cargo physical capacity/);x.physicalRoom--
 }})
 const actual=crews.history[3],baseline=standard.history[3]
 assert.ok(actual.cargoContracts.length>0)
 assert.ok(actual.unmet<baseline.unmet)
 for(const h of crews.history.slice(1)){
  assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)
  for(const c of h.cargoContracts){assert.equal(c.buyerGoods,c.sellerGoods+c.wage+c.margin);assert.ok(c.margin>0&&c.wage>0&&c.food>0)}
 }
})
test('no temporary cargo if the physical link is closed, the buyer lacks money, or wages erase margins',()=>{
 for(const options of [{linkCapacity:0},{buyerGoods:0},{wageRate:10}]){
  const h=runTemporaryCargoExperiment(options).runs[1].history
  assert.equal(h.flatMap(y=>y.cargoContracts).length,0)
 }
})
