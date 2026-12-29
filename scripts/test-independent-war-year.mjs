import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarYearBoundary} from '../codex/src/independent-war-year.mjs'
let checks=0,maxPopulationResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const ok=x=>{assert.ok(x);checks++}
const bad=f=>{assert.throws(f,RangeError);checks++}
const population=new WarPopulationLedger(['a','b','c','d'].map(id=>({id,population:100})),0)
const territory=new WarTerritoryLedger({polities:['A','B','C','D'].map(id=>({id,overlord:null})),tiles:['a','b','c','d'].map(id=>({id,owner:id.toUpperCase()}))})
const priority=new WarPriorityLedger({territory,population,adjacency:[['a','b'],['c','d']],capacities:['a','b','c','d'].map(tile=>({tile,available:100}))})
priority.recordStart({warId:'w1',actor:'A',target:'B',allocations:[{tile:'a',side:'actor',population:30}]})
priority.finishActor('A');priority.finishActor('B')
priority.recordStart({warId:'w2',actor:'C',target:'D',allocations:[{tile:'c',side:'actor',population:20}]})
population.mobilize({id:'main',origin:'a',population:30,sm:.5})
population.recordRemaining('main',24)
population.mobilize({id:'other',origin:'c',population:20,sm:.75})
population.markReturning('other')
const campaigns=[{warId:'w1',status:'continuing',groupIds:['main'],state:{absoluteDay:365,pauseEndDay:367,positions:[{id:'main',tile:'b'}]}},{warId:'w2',status:'returning',groupIds:['other'],state:{absoluteDay:365}}]
const input={population,priority:priority.snapshot(),campaigns,endingYear:0,dayInYear:365}
const oldP=population.snapshot(),oldPriority=structuredClone(input.priority),oldC=structuredClone(campaigns),oldTerritory=territory.snapshot()
const conserve=()=>{for(const s of population.snapshot().settlements){
 const residual=Math.abs(s.initial+s.externalNet-s.civilian-s.military-s.dead)
 maxPopulationResidual=Math.max(maxPopulationResidual,residual);ok(residual<1e-9)
 ok([s.civilian,s.military,s.dead].every(n=>Number.isFinite(n)&&n>=0))
}eq(priority.snapshot(),oldPriority);eq(territory.snapshot(),oldTerritory);eq(campaigns,oldC)}
const scenarios=[]
bad(()=>new WarYearBoundary({...input,dayInYear:364}));eq(population.snapshot(),oldP)
bad(()=>new WarYearBoundary({...input,campaigns:campaigns.slice(0,1)}));eq(population.snapshot(),oldP)
const boundary=new WarYearBoundary(input)
eq(boundary.year,1);eq(boundary.snapshot().dayInYear,1);eq(boundary.snapshot().skipTribute,['w1'])
eq(boundary.snapshot().campaigns,oldC);eq(population.snapshot().groups,oldP.groups)
eq(population.snapshot().settlements,oldP.settlements)
bad(()=>new WarYearBoundary(input));conserve()
scenarios.push({name:'rollover',year:boundary.year,skipTribute:boundary.snapshot().skipTribute})
const extra=boundary.addGroup({warId:'w1',id:'extra',origin:'a',population:10,sm:.25})
eq(extra.initial,10);eq(extra.sm,.25);eq(extra.departureYear,1)
eq(population.productionPopulation('a'),60);eq(population.snapshot().groups.find(g=>g.id==='main'),oldP.groups[0])
eq(boundary.snapshot().campaigns[0].groupIds,['main','extra']);conserve()
scenarios.push({name:'separate-addition',civilian:60,groups:2})
eq(boundary.reservationOwner('a'),'w1');eq(boundary.reservationOwner('c'),'w2')
eq(boundary.mayReserve('a','new'),false);eq(boundary.mayReserve('d','new'),true)
const snap=boundary.snapshot()
bad(()=>boundary.addGroup({warId:'w1',id:'dup',origin:'c',population:1,sm:.5}))
bad(()=>boundary.addGroup({warId:'w1',id:'over',origin:'a',population:61,sm:.5}))
bad(()=>boundary.addGroup({warId:'w1',id:'main',origin:'a',population:1,sm:.5}))
eq(boundary.snapshot(),snap)
eq(boundary.addGroup({warId:'w1',id:'zero',origin:'d',population:5,sm:0}),null)
eq(boundary.reservationOwner('d'),null)
eq(boundary.addGroup({warId:'w1',id:'new-origin',origin:'d',population:2,sm:.5}).remaining,2)
eq(boundary.reservationOwner('d'),'w1');eq(boundary.mayReserve('d','new'),false);conserve()
scenarios.push({name:'reservation',locks:boundary.snapshot().locks})
bad(()=>boundary.addGroup({warId:'w2',id:'blocked',origin:'c',population:1,sm:.5}))
population.recordStrength('extra',2);population.returnHome('extra');population.returnHome('main');population.returnHome('other');population.returnHome('new-origin')
eq(population.productionPopulation('a'),92);eq(population.productionPopulation('c'),100);eq(population.productionPopulation('d'),100)
eq(population.snapshot().settlements.find(s=>s.id==='a').dead,8)
const after=population.snapshot();bad(()=>population.returnHome('main'));eq(population.snapshot(),after);conserve()
scenarios.push({name:'loss-return',civilian:92,dead:8})
console.log(JSON.stringify({stage:'WAR-07f',policy:'V1',conditions:scenarios.length,checks,maxPopulationResidual,scenarios},null,2))
