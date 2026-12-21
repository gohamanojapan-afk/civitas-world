import {test} from 'node:test'
import assert from 'node:assert/strict'
import {transportGrowthOrder,transportGrowthSettings,validateTransportGrowth} from '../../controller/prototype-transport-growth.mjs'
import {prototypeTransportCapacity} from '../../controller/prototype-investment.mjs'
import {runTransportGrowthExperiment} from '../../controller/economics-lab.mjs'
const input={opening:10,unserved:1200000,perWorker:120000,unmet:0,reserve:1000,available:2900,freight:2000,margin:1200,foodSpent:1000,roads:1000,workers:8,scale:100,policy:transportGrowthSettings}
test('equipment uses only unspent corridor receipts, food reserve and real free workers',()=>{
 const p=transportGrowthOrder(input);assert.equal(p.wear,1);assert.equal(p.disposable,1200);assert.equal(p.built,6);assert.equal(p.spent,1200);assert.equal(p.closing,15)
 for(const changes of [{unmet:1},{workers:0},{freight:0,margin:0},{unserved:0},{available:1000}])assert.equal(transportGrowthOrder({...input,...changes}).built,0)
 assert.equal(transportGrowthOrder({...input,workers:2}).built,2)
})
test('equipment cannot overcome physical or labor-distance ceiling; no legacy change',()=>{
 const a={infrastructureCondition:.5,transportEquipmentUnits:2},b={infrastructureCondition:.5,transportEquipmentUnits:2}
 assert.equal(prototypeTransportCapacity(a,b,1000),625)
 assert.equal(prototypeTransportCapacity(a,b,1000,100),1000)
 assert.equal(prototypeTransportCapacity(a,b,0,100),0)
})
test('saved growth journal rejects forged assets or labor',()=>{
 runTransportGrowthExperiment({onFinalState:s=>{
  if(!s.world.prototypeTransportGrowth)return
  validateTransportGrowth(s.world,'endogenous')
  const tile=s.world.tiles[1];tile.transportEquipmentUnits++
  assert.throws(()=>validateTransportGrowth(s.world,'endogenous'),/transport growth evidence/)
  tile.transportEquipmentUnits--;tile.transportGrowthEvidence.spent++
  assert.throws(()=>validateTransportGrowth(s.world,'endogenous'),/transport growth accounting/)
 }})
})
