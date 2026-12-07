import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/geographic-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('land conversion conserves area and respects approval',()=>{
 const x={...b,tileId:'t',landLedgerRef:'l',decisionRef:'d',assessmentRef:'a',total:100,areas:[100,0,0,0,0,0,0,0],from:0,to:1,building:20,legal:30,funding:40,utility:0,approved:true};
 const r=m.evaluateLandConversion(x);assert.deepEqual(r.proposedAreas,[90,10,0,0,0,0,0,0]);assert.equal(r.preserveTileId,true);assert.equal(m.evaluateLandConversion({...x,approved:false}).proposedAreas,null);
 assert.throws(()=>m.evaluateLandConversion({...x,total:90}));
});
test('transport investment does not automatically build',()=>{
 const x={...b,routeId:'r',projectId:'p',fundingRef:'f',decisionRef:'d',initial:10,benefits:[20],costs:[5],rate:0,approved:true};
 assert.equal(m.evaluateTransportInvestment(x).npv,5);assert.equal(m.evaluateTransportInvestment({...x,approved:false}).hazard,0);
});
test('route alternatives distinguish blocked and congested routes',()=>{
 const a={routeId:'a',cost:1,time:1,risk:0,border:0,allowed:false,capacity:100,quantities:[0],conversion:[1]};
 const r=m.evaluateRouteAlternatives({...b,originId:'o',destinationId:'d',networkRef:'n',assessmentRef:'a',timeValue:1,riskValue:1,routes:[a,{...a,routeId:'b',allowed:true,quantities:[100]},{...a,routeId:'c',allowed:true}]});
 assert.deepEqual(r.routes.map(a=>a.available),[false,false,true]);assert.equal(r.selectedRouteId,null);
});
test('geographic change preserves permanent tile',()=>{
 const r=m.evaluateGeographicalChange({...b,tileId:'t',assessmentRef:'a',geographyLedgerRef:'l',decisionRef:'d',mode:'sea-level',confirmed:true});
 assert.equal(r.preserveTileId,true);assert.equal(r.automaticPopulationLoss,false);
});

test('discovery increases known reserves without creating physical resources',()=>{
 const x={...b,tileId:'t',resourceId:'r',reserveLedgerRef:'l',coefficientRef:'c',base:.2,factors:[1,1,1,1],years:1,actual:100,known:20,discovered:10};
 const r=m.evaluateResourceDiscovery(x);assert.deepEqual(r.proposedReserves,{actual:100,known:30});assert.ok(Math.abs(r.probability-(1-Math.exp(-.2)))<1e-12);
 assert.equal(m.evaluateResourceDiscovery({...x,discovered:0}).probability,0);
 assert.throws(()=>m.evaluateResourceDiscovery({...x,discovered:81}));
});
