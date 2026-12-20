import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {createLocalCommerceGate,localCaravanPaths,applyPrototypeCarrierHistory,validatePrototypeCarrierHistory} from '../../controller/prototype-local-commerce.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const reserve=100*2200*360,buffer=Math.ceil(reserve*1.25),pair=(a,b)=>JSON.stringify([a,b].sort())
function fixture({mode='caravan',owners=[null,null,null,null],buyerGoods=3}={}){
 const tiles=[...'abcd'].map((id,i)=>({id,lat:0,lon:i*.1,neighbors:[...(i?['abcd'[i-1]]:[]),...(i<3?['abcd'[i+1]]:[])],legalOwnerId:owners[i],effectiveControllerId:owners[i],annualSocial:{government:{institutionTrust:owners[i]===null?.3:.8}}}))
 const world={year:1,tiles,entities:{nations:[...new Set(owners.filter(x=>x!==null))].map(id=>({id,status:'active'})),wars:[],institutions:tiles.map(t=>({kind:'prototype-community',tileId:t.id})),populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===30?100:0)}))},internationalRelations:[],prototypeCommunityTrade:true,prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100},...(mode==='legacy'?{}:{prototypeLocalCommerce:{mode,localTrust:.25,stateTrust:.5,maxHops:3}})}
 const ledger=new ConservationLedger({population:new Map(tiles.map(t=>[t.id,100])),food:new Map([['a',buffer+10000000],['b',buffer],['c',buffer],['d',0]]),industrialInventory:new Map(tiles.map(t=>['goods:'+t.id,t.id==='d'?buyerGoods:0])),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map()})
 return {world,ledger}
}
test('local compact spot trade is reciprocal, local and controlled; cannot bypass treaty or occupation',()=>{
 const {world,ledger}=fixture({mode:'local',owners:['n',null,null,null]}),snap=ledger.snapshot(),[a,b]=world.tiles
 snap.food.set(b.id,0);snap.industrialInventory.set('goods:b',1)
 const p=planPrototypeBarter(world,snap,2200)
 assert.ok(p.exchanges.some(x=>x.donor==='a'&&x.recipient==='b'&&x.localCompact&&x.frontierTrade))
 const gate=()=>createLocalCommerceGate(world,snap,null,world.prototypeLocalCommerce)(a,b)
 assert.equal(gate(),'permitted')
 a.annualSocial.government.institutionTrust=.49;assert.equal(gate(),'state-frontier-policy-gate');assert.ok(!planPrototypeBarter(world,snap,2200).exchanges.some(x=>x.donor==='a'))
 a.annualSocial.government.institutionTrust=.8;b.effectiveControllerId='occupier';assert.equal(gate(),'control-mismatch');assert.ok(!planPrototypeBarter(world,snap,2200).exchanges.some(x=>x.donor==='a'))
 b.legalOwnerId=b.effectiveControllerId='other';world.entities.nations.push({id:'other',status:'active'});assert.equal(gate(),'existing-state-jurisdiction');assert.ok(!planPrototypeBarter(world,snap,2200).exchanges.some(x=>x.donor==='a'))
})
test('three-edge merchant pays seller AND intermediate communities, conserves stock and keeps history',()=>{
 const {world,ledger}=fixture(),snap=ledger.snapshot(),before=structuredClone(world),audit=createBarterAudit()
 const p=planPrototypeBarter(world,snap,2200,audit)
 assert.deepEqual(p,planPrototypeBarter(world,snap,2200));assert.deepEqual(world,before)
 assert.equal(p.exchanges.length,1);const x=p.exchanges[0]
 assert.deepEqual(x.routeTileIds,['a','b','c','d']);assert.equal(x.goods,1);assert.equal(x.food,1000000);assert.equal(x.merchantTransit,true)
 assert.deepEqual(x.carrierFees,[{tileId:'b',goods:1},{tileId:'c',goods:1}])
 ledger.commit('merchant-settlement',p.operations);const after=ledger.snapshot(),sum=m=>[...m.values()].reduce((n,v)=>n+v,0)
 assert.equal(sum(after.food),sum(snap.food));assert.equal(sum(after.industrialInventory),sum(snap.industrialInventory));assert.equal(sum(after.inTransit),0)
 assert.deepEqual([...after.industrialInventory.values()],[1,1,1,0])
 assert.equal(after.food.get('b'),buffer);assert.equal(after.food.get('c'),buffer)
 world.year=2;applyPrototypeCarrierHistory(world,p.exchanges);validatePrototypeCarrierHistory(world)
 assert.equal(world.entities.merchantCarriers.length,2);assert.equal(world.entities.merchantRoutes[0].totalFeeGoods,2)
 world.year=3;applyPrototypeCarrierHistory(world,[]);validatePrototypeCarrierHistory(world);assert.ok(world.entities.merchantCarriers.every(x=>x.status==='dormant'))
 assert.throws(()=>{const w=structuredClone(world);w.entities.merchantCarriers[0].grossGoodsReceipts++;validatePrototypeCarrierHistory(w)},/mismatch/)
})
test('caravan never crosses two sovereigns, carries no unpaid shipment and preserves explicit physical limit',()=>{
 for(const opts of [{mode:'legacy'},{mode:'local'},{buyerGoods:2},{owners:['n',null,null,'other']}]){const {world,ledger}=fixture(opts);assert.equal(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.length,0)}
 const {world,ledger}=fixture()
 world.prototypeTransportLinks=['ab','bc','cd'].map((s,i)=>({id:pair(...s),a:s[0],b:s[1],capacity:i===1?500000:10000000}))
 const p=planPrototypeBarter(world,ledger.snapshot(),2200);assert.equal(p.exchanges[0].food,500000)
 world.prototypeTransportLinks[1].capacity=0;assert.equal(planPrototypeBarter(world,ledger.snapshot(),2200).exchanges.length,0)
})
