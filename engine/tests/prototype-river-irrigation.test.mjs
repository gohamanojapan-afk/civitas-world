import {test} from 'node:test'
import assert from 'node:assert/strict'
import {allocateRiverIrrigation,riverRainReference,planPublicRiverIrrigation} from '../../controller/prototype-river-irrigation.mjs'
test('shared river features conserve allocation budget and tile demand; duplicate reference IDs do not multiply water',()=>{
 const r=[{id:'a',riverIds:['R','R','S'],request:100},{id:'b',riverIds:['R'],request:100},{id:'dry',riverIds:[],request:100}],b=new Map([['R',60],['S',100]])
 const x=allocateRiverIrrigation(r,b),y=allocateRiverIrrigation([...r].reverse(),b)
 assert.equal(x.used.get('R'),60);assert.equal(x.used.get('S'),50)
 assert.equal(x.allocated.get('a'),70);assert.equal(x.allocated.get('b'),40);assert.equal(x.allocated.get('dry'),0)
 assert.deepEqual(x.allocated,y.allocated);assert.deepEqual(x.used,y.used)
 for(const [id,n] of x.used)assert.ok(n<=b.get(id))
})
test('river runoff counts reference rainfall once, does not invent water at no-contact sites or duplicate real basin allocations',()=>{
 const rows=[{id:'wet',areaKm2:100,rain:1000,land:1,riverIds:['R','S']},{id:'dry',areaKm2:100,rain:0,land:1,riverIds:['R']},{id:'desert',areaKm2:100,rain:0,land:1,riverIds:[]},{id:'basin',areaKm2:100,rain:0,land:1,riverIds:['R']}]
 const by=new Map(rows.map(r=>[r.id,r])),reference={get:(id,k)=>({riverIds:by.get(id).riverIds}),scalar:(id,k,field)=>field==='landFraction'?by.get(id).land:by.get(id).rain}
 const geo={earth:{tiles:rows},runtime:{reference}},ref=riverRainReference(geo)
 assert.equal(ref.rainByRiver.get('R'),50000);assert.equal(ref.rainByRiver.get('S'),50000)
 const p={waterSupplyPolicy:'river-proxy',cultivatedFraction:.002,riverRunoffShare:.05,riverWithdrawableShare:.1,riverPrimitiveAccess:.65}
 const world={tiles:rows},areas=new Map(rows.map(x=>[x.id,.1])),basins=new Map([['basin',5]])
 const x=planPublicRiverIrrigation(world,geo,p,areas,basins,()=>0)
 assert.equal(x.water.get('dry'),65);assert.ok(!x.water.has('desert'));assert.ok(!x.water.has('basin'))
 assert.ok(x.used.get('R')<=x.budgets.get('R'))
 const y=planPublicRiverIrrigation(world,geo,p,areas,basins,()=>1)
 assert.equal(y.water.get('dry'),100)
 const z=planPublicRiverIrrigation(world,geo,{...p,riverWithdrawableShare:0},areas,basins,()=>1)
 assert.equal(z.water.get('dry'),0)
})
