import {test} from 'node:test'
import assert from 'node:assert/strict'
import {leastCostRoute,routeChoiceShares} from '../src/models/transport-network.mjs'
const edge=(id,from,to,cost,capacity=10,allowed=true)=>({id,from,to,cost,capacity,allowed,mode:'road'})
const nodes=['A','B','C'],edges=[edge('ab','A','B',1),edge('ac','A','C',2,4),edge('cb','C','B',2,3)]
test('direct route',()=>assert.deepEqual(leastCostRoute(nodes,edges,'A','B'),{cost:1,edges:['ab'],capacity:10}))
test('disruption forces detour',()=>assert.deepEqual(leastCostRoute(nodes,[{...edges[0],allowed:false},...edges.slice(1)],'A','B'),{cost:4,edges:['ac','cb'],capacity:3}))
test('no reverse route',()=>assert.equal(leastCostRoute(nodes,edges,'B','A'),null))
test('parallel route and zero capacity',()=>assert.equal(leastCostRoute(nodes,[...edges,edge('fast','A','B',0,0),edge('rail','A','B',.5)],'A','B').cost,.5))
test('choice excludes unavailable routes',()=>{const p=routeChoiceShares([1,2,null],1);assert.ok(p[0]>p[1]);assert.equal(p[2],0);assert.ok(Math.abs(p[0]+p[1]-1)<1e-12);assert.deepEqual(routeChoiceShares([null],1),[0])})
