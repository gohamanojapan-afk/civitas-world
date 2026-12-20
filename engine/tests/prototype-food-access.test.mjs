import {test} from 'node:test'
import assert from 'node:assert/strict'
import {planPrototypeBarter} from '../../controller/prototype-international.mjs'
import {createBarterAudit} from '../../controller/barter-diagnostics.mjs'
import {summarizeFoodAccess} from '../../controller/food-access-diagnostics.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const reserve=100*2200*360
test('exact barter opening queue locates political, transport, payment and geographic obstacles without changing transactions',()=>{
 const ids=[...'abcdefghijklmnopq'],edges=['ab','cd','ef','gh','ij','jk','kl','oq','qp'],donors=new Set(['a','c','e','g','i','o']),targets=new Set(['b','d','f','h','l','m','n','p'])
 const tiles=ids.map((id,i)=>{const owner=id==='d'?'other':'n';return {id,lat:0,lon:i*.1,referenceRegionId:'region:873',legalOwnerId:owner,effectiveControllerId:owner,neighbors:edges.filter(e=>e.includes(id)).map(e=>e.replace(id,''))}})
 const world={year:1,tiles,entities:{nations:['n','other'].map(id=>({id,status:'active'})),wars:[],populationGroups:tiles.map(t=>({tileId:t.id,cohorts:Array.from({length:101},(_,i)=>i===(t.id==='f'?5:30)?100:0)}))},internationalRelations:[],prototypeDomesticTrade:true,prototypeFoodCommerce:{mode:'network',forecastShare:.85,perWorkingAgeKcal:120000,maxKcalPerGoods:1000000,distanceKmScale:100}}
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,100])),food:new Map(ids.map(id=>[id,donors.has(id)?reserve+4000000:targets.has(id)&&id!=='n'?0:reserve])),industrialInventory:new Map(ids.map(id=>['goods:'+id,id==='b'?0:3])),inTransit:new Map(ids.map(id=>['barter:'+id,0])),reserves:new Map(),accounts:new Map()}),snap=ledger.snapshot(),audit=createBarterAudit()
 const before=structuredClone(world),plan=planPrototypeBarter(world,snap,2200,audit)
 assert.deepEqual(plan,planPrototypeBarter(world,snap,2200));assert.deepEqual(world,before);assert.deepEqual(ledger.snapshot(),snap)
 assert.ok(plan.exchanges.some(x=>x.recipient==='h'));assert.ok(plan.exchanges.some(x=>x.recipient==='p'&&x.routeTileIds.length===3))
 const closing={year:2,tiles:tiles.map(t=>({...t,annualFoodEvidence:{year:2,unmet:targets.has(t.id)?100:0,imports:plan.exchanges.filter(x=>x.recipient===t.id).reduce((n,x)=>n+x.food,0)},annualVitalEvidence:{shortageDeaths:targets.has(t.id)?1:0}}))}
 const s=summarizeFoodAccess(audit.openingAccess,closing),r=s.reasons
 assert.equal(s.tiles,8);assert.equal(s.unmet,'800')
 assert.equal(r['opening-feasible-route'].tiles,2)
 assert.equal(r['no-payment-goods-on-capable-route'].tiles,1)
 assert.equal(r['no-opening-transport-capacity'].tiles,1)
 assert.equal(r['nearby-surplus-no-eligible-route'].tiles,1)
 assert.equal(r['nearest-surplus-beyond-two-edges'].tiles,1)
 assert.equal(r['no-surplus-in-connected-component'].tiles,1)
 assert.equal(r['no-opening-reserve-gap'].tiles,1)
 assert.equal(s.excludedDirectRoutes['no-treaty'],1)
 assert.equal(s.nearestSurplusSteps['2'].tiles,1)
 assert.equal(s.sampleRegions[0].tiles,8)
})
