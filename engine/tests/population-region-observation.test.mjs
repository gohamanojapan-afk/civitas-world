import {test} from 'node:test'
import assert from 'node:assert/strict'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
test('population sample uses immutable reference region, exact vital and external migration ledger flows',()=>{
 const world={year:1,tiles:[{id:'a',lat:35,lon:135,referenceRegionId:'r1',regionId:'new'},{id:'b',lat:35.5,lon:135,referenceRegionId:'r1',regionId:'other'},{id:'c',lat:48,lon:2,referenceRegionId:'r2',regionId:'new'}],entities:{populationGroups:[['a',0,9],['b',20,15],['c',75,6]].map(([tileId,age,n])=>({tileId,cohorts:Array.from({length:76},(_,i)=>i===age?n:0)}))}}
 const state={world,scenario:{settings:{dailyEnergy:2200}},ledgerCheckpoint:{state:{population:new Map([['a',9],['b',15],['c',6]]),food:new Map([['a',792000],['b',0],['c',0]])},journal:[['1',JSON.stringify([['recordBirths','a',2],['recordDeaths','b',1],['movePopulation','a','b',3],['movePopulation','c','b',4],['movePopulation','b','c',1],['recordHarvest','a',10],['consumeFood','b',5]])]]}}
 const before=structuredClone(state),s=selectPopulationRegions(world,[{label:'A',lat:35,lon:135},{label:'B',lat:48,lon:2}])
 assert.deepEqual(s.map(x=>x.tileIds),[['a','b'],['c']])
 const [a,b]=observePopulationRegions(state,s).regions
 assert.deepEqual([a.population,a.ages,a.births,a.deaths,a.incoming,a.outgoing,a.harvest,a.consumed,a.foodStockYears],[24,[9,15,0,0],2,1,4,1,10,5,.04])
 assert.deepEqual([b.population,b.ages,b.incoming,b.outgoing],[6,[0,0,0,6],1,4])
 assert.deepEqual(state,before)
})
