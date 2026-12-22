import test from 'node:test'
import assert from 'node:assert/strict'
import {planMerchantRemoteSale,prepareMerchantRemoteSale,merchantResidualEdges} from '../../controller/prototype-merchant-remote-market.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {initializeFoodClassification} from '../../controller/prototype-food-classification.mjs'
const edge=(a,b,capacity=100,quote=1)=>({a,b,capacity,aQuote:quote,bQuote:quote})
const market=(quote,demand=100,buyerCash=100000)=>({quote,demand,buyerCash})
const path=['A','B','C','D','E','F','G','H','I']
const chain=path.slice(1).map((id,i)=>edge(path[i],id))
const handling=new Map(path.map(id=>[id,200]))
const input={origin:'A',inventory:100,basis:100,scale:1,baseLot:1,edges:chain,handling,markets:new Map([['B',market(3)],['I',market(20)]])}
test('eight-hop distant market wins on net return rather than proximity or legacy hop limit',()=>{
 const r=planMerchantRemoteSale(input)
 assert.deepEqual(r.path,path)
 assert.equal(r.quantity,100);assert.equal(r.buyerPayment,2000)
 assert.equal(r.freightCost,800);assert.equal(r.merchantRevenue,1200)
 assert.equal(r.expectedProfit,1100)
})
test('closed or exhausted route falls back to near buyer; missing cash and unprofitable routes do not settle',()=>{
 const edges=chain.map((e,i)=>i===3?{...e,capacity:0}:e)
 assert.equal(planMerchantRemoteSale({...input,edges}).buyer,'B')
 assert.equal(planMerchantRemoteSale({...input,markets:new Map([['I',market(20,100,0)]])}),null)
 assert.equal(planMerchantRemoteSale({...input,markets:new Map([['I',market(8)]])}),null)
 assert.equal(planMerchantRemoteSale({...input,basis:null}),null)
})
test('intermediate handling is consumed twice and cash caps physical delivery',()=>{
 const caps=new Map(handling);caps.set('E',50)
 const r=planMerchantRemoteSale({...input,handling:caps,markets:new Map([['I',market(20,100,400)]])})
 assert.equal(r.quantity,20)
 assert.equal(r.buyerPayment,400)
 assert.equal(planMerchantRemoteSale({...input,handling:caps,markets:new Map([['I',market(20)]])}).quantity,25)
})
test('larger viable route beats narrow cheapest path when total profits are higher',()=>{
 const edges=[edge('A','B',10,.1),edge('B','I',10,.1),edge('A','C',100,2),edge('C','I',100,2)]
 const r=planMerchantRemoteSale({...input,edges,markets:new Map([['I',market(20)]])})
 assert.deepEqual(r.path,['A','C','I']);assert.equal(r.quantity,100)
})
test('real classified grain, cash, freight, edge and handling reservations settle on detached checkpoint',()=>{
 const food=new Map([...path.map(id=>[id,0]),['merchant-food:A',100]])
 const money=new Map([...path.map(id=>['goods:'+id,id==='I'?2000:0]),['entrepreneur-capital:A',0]])
 const ledger=new ConservationLedger({population:new Map(),food,inTransit:new Map([['merchant-clearing:A',0]]),industrialInventory:money,reserves:new Map(),accounts:new Map()})
 const cp=ledger.checkpoint(),world={year:4,prototypeFoodCommerce:{maxKcalPerGoods:1}}
 initializeFoodClassification(world,cp.state)
 const result=prepareMerchantRemoteSale(world,cp,{origin:'A',basis:100,markets:input.markets,edges:chain,handling})
 assert.equal(result.sale.buyer,'I')
 const s=result.ledgerCheckpoint.state
 assert.equal(s.food.get('merchant-food:A'),0);assert.equal(s.food.get('I'),100)
 assert.equal(s.inTransit.get('merchant-clearing:A'),0)
 assert.equal(s.industrialInventory.get('entrepreneur-capital:A'),1200)
 assert.equal(s.industrialInventory.get('goods:I'),0)
 for(const id of path.slice(0,-1))assert.equal(s.industrialInventory.get('goods:'+id),100)
 assert.deepEqual(result.classification.food,[{id:'I',kcal:[0,0,100,0,0,0]}])
 assert.ok(result.edges.every(e=>e.capacity===0))
 assert.equal(result.handling.get('B'),0);assert.equal(result.handling.get('I'),100)
 assert.equal(result.markets.get('I').demand,0)
 assert.equal(planMerchantRemoteSale({...input,edges:result.edges,handling:result.handling,markets:result.markets}),null)
 assert.deepEqual(cp.state,ledger.snapshot());assert.equal(handling.get('B'),200);assert.equal(chain[0].capacity,100)
 assert.equal([...money.values()].reduce((n,v)=>n+v,0),[...s.industrialInventory.values()].reduce((n,v)=>n+v,0))
})
test('residual edges reuse actual distance, terrain and road condition, not hop count',()=>{
 const world={tiles:[{id:'A',lat:0,lon:0},{id:'B',lat:0,lon:1,corridorTerrainDifficulty:2},{id:'C',lat:0,lon:5}],prototypeCorridorTrade:{freightRate:.1},prototypeFoodCommerce:{distanceKmScale:100}}
 const e=merchantResidualEdges(world,[{a:'A',b:'B',capacity:100},{a:'A',b:'C',capacity:50}],new Map(world.tiles.map(t=>[t.id,{foodQuote:1}])))
 assert.ok(e[1].aQuote>e[0].aQuote)
 assert.ok(e[0].bQuote>e[0].aQuote)
 assert.deepEqual(e.map(x=>x.capacity),[100,50])
})
