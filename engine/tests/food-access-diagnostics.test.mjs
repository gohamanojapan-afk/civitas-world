import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarizeFoodAccess} from '../../controller/food-access-diagnostics.mjs'
test('shortage tile-years classified once, weighted by actual unmet food; sample is fixed reference region',()=>{
 const a={rows:new Map([['a',{feasibleRoutes:1,maxFeasibleKcal:10,excluded:{'no-treaty':2}}],['b',{demandRoutes:1,capacityRoutes:1,paymentRoutes:0,excluded:{}}]]),steps:new Map([['a',1],['b',1],['c',3],['d',0]]),openingReserveSatisfied:new Set(['d'])}
 const closing={year:2,tiles:['a','b','c','d','e','f'].map((id,i)=>({id,referenceRegionId:i<4?'region:873':'other',annualFoodEvidence:{year:2,unmet:i===5?0:10*(i+1),imports:i===0?5:0},annualVitalEvidence:{shortageDeaths:i===5?0:i}}))}
 const before=structuredClone(a),s=summarizeFoodAccess(a,closing)
 assert.deepEqual(a,before);assert.equal(s.tiles,5);assert.equal(s.unmet,'150');assert.equal(s.foodShortageDeaths,'10');assert.equal(s.actualImports,'5')
 assert.equal(s.reasons['opening-feasible-route'].unmet,'10');assert.equal(s.reasons['no-payment-goods-on-capable-route'].unmet,'20')
 assert.equal(s.reasons['nearest-surplus-beyond-two-edges'].unmet,'30');assert.equal(s.reasons['no-opening-reserve-gap'].unmet,'40')
 assert.equal(s.reasons['no-surplus-in-connected-component'].unmet,'50')
 assert.equal(s.excludedDirectRoutes['no-treaty'],2);assert.equal(s.sampleRegions[0].label,'Nile');assert.equal(s.sampleRegions[0].unmet,'100')
 assert.equal(Object.values(s.reasons).reduce((n,b)=>n+BigInt(b.unmet),0n),150n)
 assert.equal(summarizeFoodAccess(null,closing),null)
})
