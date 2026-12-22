// Opt-in activation smoke test, not a full 100-year integration claim.
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../controller/prototype-core.mjs'
import {validateAnnualState} from '../controller/annual-state-validation.mjs'
const geo=await loadFixedScenarioGeography()
const p={allHabitable:true,seed:42,international:true,domesticTrade:true,communityTrade:true,localCommercePolicy:'caravan',regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100,householdEconomyPolicy:'circulation',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',productiveInvestment:true,quarterlyWorkPolicy:'quarterly',workerMarketPolicy:'competitive',temporaryCargoPolicy:'crews',entrepreneurPolicy:'worker-owned',entrepreneurEquipmentPolicy:'transport',entrepreneurStoragePolicy:'lease',merchantInventoryPolicy:'owned',harvestCapacityPolicy:'residual',majorEvents:false,stateFormationReview:false}
let s=initializeScenarioState(geo,p)
assert.equal(s.world.tiles.length,28566)
validateAnnualState(s)
console.log(JSON.stringify({initialTiles:s.world.tiles.length,validated:true}))
const years=Number(process.argv[2]??1)
assert.ok(Number.isSafeInteger(years)&&years>=0&&years<=100)
for(let i=0;i<years;i++){
 const at=Date.now();let emergence
 s=advanceScenarioState(s,geo,1,{onEmergence:e=>emergence=e})
 validateAnnualState(s)
 assert.equal(s.world.year,i+1)
 assert.equal(emergence.purchasingPower.reconciled,true)
 console.log(JSON.stringify({year:s.world.year,tiles:s.world.tiles.length,merchants:s.world.tiles.filter(t=>t.entrepreneurEvidence?.foundingYear!=null).length,purchases:s.world.tiles.filter(t=>t.merchantHarvestEvidence?.quantity).length,sales:s.world.tiles.filter(t=>t.merchantOpeningEvidence?.quantity).length,purchasingPower:emergence.purchasingPower.reconciled,ms:Date.now()-at}))
}
