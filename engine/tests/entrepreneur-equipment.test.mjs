import {test} from 'node:test'
import assert from 'node:assert/strict'
import {entrepreneurEquipmentOrder,entrepreneurEquipmentSettings as policy} from '../../controller/prototype-entrepreneur-equipment.mjs'
import {runMerchantEquipmentExperiment,runHarvestCapacityExperiment,runMerchantStorageExperiment} from '../../controller/economics-lab.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'
const order={opening:0,unserved:40000000,unit:800000,peakAdvance:120,nextAdvance:150,peakCrews:5,spread:7,baseLot:1000000,capital:10000,workers:20,unmet:0,foundingYear:4,profit:9000,scale:100,wagePerUnit:360,policy}
test('investment is limited by actual usable crew slots, working capital and profit payback',()=>{
 const p=entrepreneurEquipmentOrder(order);assert.equal(p.built,5);assert.equal(p.spent,2800);assert.equal(p.reserve,150)
 assert.equal(entrepreneurEquipmentOrder({...order,workers:2}).built,2)
 assert.equal(entrepreneurEquipmentOrder({...order,capital:710}).built,1)
 for(const change of [{unmet:1},{opening:5},{spread:.1},{profit:0},{unserved:0},{capital:150},{foundingYear:null}])assert.equal(entrepreneurEquipmentOrder({...order,...change}).built,0)
})
test('actual privately financed equipment employs workers, preserves assets and increases cargo per crew in next year',()=>{
 const {runs:[control,growth]}=runMerchantEquipmentExperiment({years:8,onFinalState:s=>{
  if(!s.world.prototypeEntrepreneurEquipment)return
  validateAnnualState(s)
  const t=s.world.tiles.find(t=>t.id==='A');t.entrepreneurEquipmentUnits++;assert.throws(()=>validateAnnualState(s),/merchant equipment evidence/);t.entrepreneurEquipmentUnits--
 }})
 const a=growth.history[4].rows[0],e=a.merchantEquipmentEvidence
 assert.equal(e.built,5);assert.equal(e.materials,1000);assert.equal(e.wages,1800);assert.equal(a.entrepreneurCapital,70.49)
 assert.equal(growth.history[4].unmet,control.history[4].unmet)
 const c=growth.history[5].cargoContracts
 assert.equal(c.length,20);assert.ok(c.every(x=>x.equipmentUsed===1))
 assert.equal(c.reduce((n,x)=>n+x.food,0),24414080)
 assert.equal(control.history[5].cargoContracts.reduce((n,x)=>n+x.food,0),16276060)
 assert.ok(growth.history[5].unmet<control.history[5].unmet)
 for(const h of growth.history.slice(1)){assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)}
 assert.equal(growth.history[7].cargoContracts.length,0)
})
test('no equipment with blocked route, no buyer money, or unprofitable transport',()=>{
 for(const opts of [{linkCapacity:0},{buyerGoods:0},{wageRate:10}]){
  const h=runMerchantEquipmentExperiment(opts).runs[1].history
  assert.ok(h.every(y=>y.rows.every(t=>t.merchantEquipment===0)))
 }
})
test('forgery of capacity or investment evidence rejected',()=>{
 runMerchantEquipmentExperiment({years:5,onFinalState:s=>{
  if(!s.world.prototypeEntrepreneurEquipment)return
  const x=s.world.temporaryCargoContracts.find(c=>c.equipmentUsed);x.baseUnitCapacity++;assert.throws(()=>validateAnnualState(s),/merchant equipment base capacity/);x.baseUnitCapacity--
  const t=s.world.tiles.find(t=>t.id==='A');t.entrepreneurEquipmentEvidence.peakCrews++;assert.throws(()=>validateAnnualState(s),/merchant equipment accounting|merchant equipment working capital/);t.entrepreneurEquipmentEvidence.peakCrews--
  validateAnnualState(s)
 }})
})


test('annual food journal explains accelerated depletion, not reduced harvest',()=>{
 const {runs:[control,growth]}=runMerchantEquipmentExperiment({years:8})
 const row=(run,y)=>run.history[y].foodAudit.rows.find(t=>t.id==='A')
 const c5=row(control,5),g5=row(growth,5),c6=row(control,6),g6=row(growth,6)
 assert.equal(c5.closingStock-g5.closingStock,g5.cargoExports-c5.cargoExports)
 assert.equal(c6.openingStock-g6.openingStock,8138020)
 assert.equal(c6.openingSpoilage-g6.openingSpoilage,1914158)
 assert.equal(c6.ordinaryPreHarvestExports,g6.ordinaryPreHarvestExports)
 assert.equal(c6.cargoExports-g6.cargoExports,6223862)
 for(const r of [c6,g6]){
  assert.equal(r.openingStock-r.openingSpoilage-r.preHarvestExports,r.consumed)
  assert.equal(r.postHarvestExports,0)
  assert.equal(r.closingStock,r.harvest)
 }
 assert.ok(g6.harvest>c6.harvest)
 for(const run of [control,growth])for(const h of run.history.slice(1)){
  assert.equal(h.foodAudit.transitBalanceError,0)
  for(const r of h.foodAudit.rows)assert.equal(r.balanceError,0)
 }
})

test('residual harvest market uses idle real capacity but does not exceed hard route limit',()=>{
 const result=runHarvestCapacityExperiment({years:8,onFinalState:s=>{
  validateAnnualState(s)
  if(s.world.prototypeFlexibleHarvest){delete s.world.prototypeFlexibleHarvest;assert.throws(()=>validateAnnualState(s),/harvest capacity policy mismatch/);s.world.prototypeFlexibleHarvest=true}
 }})
 const [fixed,flex]=result.runs
 assert.equal(fixed.history[6].harvestMarket.firstBlock['edge-capacity'],1)
 assert.equal(fixed.history[6].harvestMarket.deficitGoods,'139492')
 assert.equal(fixed.history[6].harvestMarket.actualKcal,'0')
 assert.equal(flex.history[5].harvestMarket.actualKcal,'88077961')
 assert.equal(flex.history[5].rows[1].unmet,99649829)
 for(const run of result.runs)for(const h of run.history.slice(1)){
  const a=h.foodAudit.rows[0]
  assert.equal(a.postHarvestExports,Number(h.harvestMarket.actualKcal))
  assert.ok(a.preHarvestExports+a.postHarvestExports<=result.linkCapacity)
  assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0)
  assert.equal(h.purchasingPowerReconciled,true)
 }
})
test('residual capacity cannot bypass a blocked physical route or absent buyer assets',()=>{
 for(const opt of [{linkCapacity:0},{buyerGoods:0}]){
  const r=runHarvestCapacityExperiment({...opt,years:6})
  for(const h of r.runs[1].history.slice(1))assert.equal(h.harvestMarket.actualKcal,'0')
 }
})


test('merchant funds construction and paid real grain preservation without creating food',()=>{
 const {runs:[control,storage]}=runMerchantStorageExperiment({years:12,onFinalState:s=>{
  validateAnnualState(s)
  if(!s.world.prototypeEntrepreneurStorage)return
  const t=s.world.tiles.find(t=>t.id==='A');t.entrepreneurStorageEvidence.protectedGrain++;assert.throws(()=>validateAnnualState(s),/merchant storage accounting/);t.entrepreneurStorageEvidence.protectedGrain--
  t.entrepreneurStorageEvidence.householdCash++;assert.throws(()=>validateAnnualState(s),/warehouse payment evidence/);t.entrepreneurStorageEvidence.householdCash--
 }})
 const a=storage.history[4].rows[0],e=a.merchantStorageEvidence
 assert.equal(e.built,7);assert.equal(e.materials,1400);assert.equal(e.wages,2520);assert.equal(e.fee,655);assert.equal(e.protectedGrain,280000000);assert.equal(a.entrepreneurCapital,11.64)
 assert.equal(storage.history[4].foodStock,control.history[4].foodStock)
 assert.equal(control.history[5].foodAudit.rows[0].openingSpoilage,88089528)
 assert.equal(storage.history[5].foodAudit.rows[0].openingSpoilage,47314034)
 for(const r of [control,storage])for(const h of r.history.slice(1)){
  assert.equal(h.foodBalanceError,0);assert.equal(h.tradeBalanceError,0);assert.equal(h.purchasingPowerReconciled,true)
  const e=h.rows[0].merchantStorageEvidence;if(e){assert.ok(e.protectedGrain<=e.grain&&e.protectedGrain<=e.capacity);assert.ok(e.spent<=e.capital-e.reserve||e.spent===0)}
 }
})
test('warehouse cannot appear without a funded merchant business',()=>{
 for(const opts of [{linkCapacity:0},{buyerGoods:0},{wageRate:10}])for(const h of runMerchantStorageExperiment({...opts,years:6}).runs[1].history.slice(1))assert.equal(h.rows[0].merchantStorage,0)
})
