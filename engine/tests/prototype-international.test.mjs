import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {applyPrototypeInternational,planPrototypeBarter,validatePrototypeRegions,reconcilePrototypeRegions} from '../../controller/prototype-international.mjs'
import {validatePrototypePoliticalState} from '../../controller/prototype-effects.mjs'
import {commitAnnualTileAgriculture} from '../../controller/annual-tile-agriculture.mjs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
import {seededScenarioDraw as draw} from '../../controller/seeded-draw.mjs'
const geo=await loadFixedScenarioGeography()
function fixture(){
 const s=initializeScenarioState(geo,{international:true,activeTiles:12,majorEvents:false,foodCommercePolicy:'legacy'})
 const w=s.world,a=w.tiles[0],b=w.tiles.find(t=>a.neighbors.includes(t.id)&&t.neighbors.includes(a.id))
 assert.ok(b)
 w.entities.nations=[a,b].map((t,i)=>({id:'n'+i,tileIds:[t.id],governmentId:'g'+i,structure:'local-state',status:'active',foundingYear:0}))
 w.entities.governments=[0,1].map(i=>({id:'g'+i,stateId:'n'+i,formedYear:0,status:'active',regime:'unspecified'}))
 for(const [i,t] of [a,b].entries()){t.legalOwnerId='n'+i;t.effectiveControllerId='n'+i}
 reconcilePrototypeRegions(w)
 return {s,w,a,b,key:JSON.stringify(['n0','n1'])}
}
function treaty(w,key){w.internationalRelations=[{id:key,parties:['n0','n1'],value:.8,treatyId:'t'}];w.entities.treaties=[{id:'t',parties:['n0','n1'],status:'active',kind:'barter',formedYear:0}]}
test('six permanent authority lineages and real active region partitions persist in 100-year scenario',()=>{
 const s=initializeScenarioState(geo,{international:true,activeTiles:12})
 assert.deepEqual(s.world.entities.civilizations.map(x=>x.name),['サクラ','リベルタ','アカデミア','ポルト','フォルム','コンコルディア'])
 const n=advanceScenarioState(s,geo,100)
 assert.deepEqual(n.world.entities.civilizations,s.world.entities.civilizations)
 validatePrototypeRegions(n.world);validatePrototypePoliticalState(n.world)
 assert.equal(n.world.year,100);assert.equal(n.ledgerCheckpoint.journal.length,100)
 assert.deepEqual(n.world.tiles.map(t=>t.id),s.world.tiles.map(t=>t.id))
 console.log(JSON.stringify({internationalYears:100,activeTiles:12,lineages:6,regions:n.world.regions.length,relations:n.world.internationalRelations.length,treaties:n.world.entities.treaties.length,events:n.world.annualChronicle.length}))
})
test('barter conserves both legs in annual ledger and blocks invalid requests',()=>{
 const {s,w,a,b,key}=fixture();treaty(w,key)
 const snap=s.ledgerCheckpoint.state,demand=100*2200*360
 snap.food.set(a.id,demand+2000000);snap.food.set(b.id,0)
 s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 const plan=planScenarioYear(s,geo),barter=planPrototypeBarter(w,s.ledgerCheckpoint.state,2200)
 assert.equal(barter.exchanges.length,1)
 assert.equal(barter.exchanges[0].food,1000000)
 assert.deepEqual(plan.transfers,barter.operations)
 const result=commitAnnualTileAgriculture(s,0,plan.requests,plan.transfers,plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy).state
 assert.ok(result.world.annualChronicle.some(e=>e.kind==='barter-exchange'))
 assert.equal(result.ledgerCheckpoint.state.industrialInventory.get('goods:'+a.id),2)
 assert.equal(result.ledgerCheckpoint.state.industrialInventory.get('goods:'+b.id),0)
 assert.equal(result.ledgerCheckpoint.state.inTransit.get('barter:'+a.id),0)
 assert.throws(()=>commitAnnualTileAgriculture(s,0,plan.requests,[],plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy),/barter/)
})
test('peaceful integration preserves predecessor and repartitions real tiles; later independence is distinct',()=>{
 const {w,a,b,key}=fixture();treaty(w,key)
 w.year=1
 let found
 for(let seed=0;seed<10000;seed++){const x=structuredClone(w);x.seed=seed;applyPrototypeInternational(x);if(x.annualChronicle.some(e=>e.kind==='state-integrated')){found=x;break}}
 assert.ok(found);const n=found.entities.nations.find(n=>n.status==='active')
 assert.equal(n.tileIds.length,2);assert.equal(found.entities.nations.filter(n=>n.status==='absorbed').length,1)
 validatePrototypeRegions(found);validatePrototypePoliticalState(found)
 for(const t of found.tiles)if(n.tileIds.includes(t.id)){t.annualSocial.government.performanceLegitimacy=.05;t.annualSocial.government.institutionTrust=.05;t.annualSocial.identity=.95;t.annualSocial.social=Array(6).fill(.9)}
 let movement
 for(let seed=0;seed<10000;seed++){const x=structuredClone(found);x.year=2;x.seed=seed;applyPrototypeInternational(x);if(x.independenceMovements.some(m=>m.status==='active')){movement=x;break}}
 assert.ok(movement);assert.equal(movement.entities.nations.filter(n=>n.status==='active').length,1)
 let separated
 for(let seed=0;seed<10000;seed++){const x=structuredClone(movement);x.year=3;x.seed=seed;applyPrototypeInternational(x);if(x.annualChronicle.some(e=>e.kind==='state-separated')){separated=x;break}}
 assert.ok(separated);assert.equal(separated.entities.nations.filter(n=>n.status==='active').length,2);validatePrototypeRegions(separated);validatePrototypePoliticalState(separated)
})
test('war and negotiated peace are separate events and retain sovereignty',()=>{
 const {w,key}=fixture();w.year=1;w.internationalRelations=[{id:key,parties:['n0','n1'],value:-1,treatyId:null}]
 for(const t of w.tiles){t.annualSocial.government.performanceLegitimacy=.01;t.annualSocial.fatigue=.95}
 let war
 for(let seed=0;seed<10000;seed++){const x=structuredClone(w);x.seed=seed;applyPrototypeInternational(x);if(x.entities.wars.some(v=>v.status==='active')){war=x;break}}
 assert.ok(war);assert.equal(war.entities.wars.length,1)
 let peace
 for(let seed=0;seed<10000;seed++){const x=structuredClone(war);x.seed=seed;x.year=2;applyPrototypeInternational(x);if(x.entities.wars[0].status==='ended'){peace=x;break}}
 assert.ok(peace);assert.ok(peace.annualChronicle.some(e=>e.kind==='peace-concluded'))
 assert.deepEqual(peace.tiles.map(t=>t.legalOwnerId),w.tiles.map(t=>t.legalOwnerId));validatePrototypeRegions(peace)
})

import {validateGenesisCities,selectGenesisTiles} from '../../controller/prototype-genesis.mjs'
test('approved original six cities use seeded geographic suitability and independent persistent identities',()=>{
 const settings={international:true,genesis:true,globalSpread:true,activeTiles:12,seed:42}
 const s=initializeScenarioState(geo,settings),w=s.world
 assert.deepEqual(s,initializeScenarioState(geo,settings))
 const origins=w.entities.civilizations.map(c=>c.originTileId)
 assert.equal(new Set(origins).size,6)
 assert.notDeepEqual(origins,initializeScenarioState(geo,{...settings,seed:43}).world.entities.civilizations.map(c=>c.originTileId))
 assert.equal(w.entities.nations.length,6);assert.equal(w.entities.settlements.length,6);assert.equal(w.entities.authorities.length,6)
 assert.equal(w.tiles.filter(t=>t.legalOwnerId===null).length,6)
 assert.equal([...s.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),1200)
 validateGenesisCities(w);validatePrototypeRegions(w)
 const next=advanceScenarioState(s,geo,10)
 assert.deepEqual(next.world.entities.civilizations,w.entities.civilizations)
 validateGenesisCities(next.world);validatePrototypePoliticalState(next.world);validatePrototypeRegions(next.world)
 const bad=structuredClone(w);bad.entities.settlements[0].tileId='missing';assert.throws(()=>validateGenesisCities(bad))
})
test('globe-spread 512 active tiles advance two years using fixed real geography',()=>{
 const s=initializeScenarioState(geo,{international:true,genesis:true,globalSpread:true,warEffects:true,activeTiles:512})
 const tiles=s.world.tiles
 assert.equal(tiles.length,512);assert.equal(new Set(tiles.map(t=>t.id)).size,512)
 assert.ok(tiles.some(t=>t.lon<-90)&&tiles.some(t=>t.lon>90)&&tiles.some(t=>t.lat<0)&&tiles.some(t=>t.lat>0))
 const next=advanceScenarioState(s,geo,2)
 assert.equal(next.world.year,2);assert.equal(next.ledgerCheckpoint.journal.length,2)
 assert.deepEqual(next.world.tiles.map(t=>t.id),tiles.map(t=>t.id))
 validateGenesisCities(next.world);validatePrototypeRegions(next.world);validatePrototypePoliticalState(next.world)
 console.log(JSON.stringify({globalSpread:true,activeTiles:512,years:2,longitude:[Math.min(...tiles.map(t=>t.lon)),Math.max(...tiles.map(t=>t.lon))],latitude:[Math.min(...tiles.map(t=>t.lat)),Math.max(...tiles.map(t=>t.lat))]}))
})
test('war exposure changes realized agriculture and group mortality without creating resources',()=>{
 const {s,w,a,b,key}=fixture()
 s.scenario.settings.warEffects=true;s.scenario.settings.baseMortality=0;s.scenario.settings.shortageMortality=0;s.scenario.settings.birthRate=0
 const quiet=planScenarioYear(s,geo)
 w.entities.wars=[{id:'w',pairId:key,parties:['n0','n1'],status:'active',startYear:0}]
 const plan=planScenarioYear(s,geo)
 assert.equal(plan.requests.find(x=>x.id===a.id).input.inputs.labor,.8)
 assert.equal(quiet.requests.find(x=>x.id===a.id).input.inputs.labor,1)
 assert.equal(plan.warImpacts.length,2)
 const warDeaths=plan.warImpacts.reduce((sum,x)=>sum+x.warDeaths,0)
 assert.ok(warDeaths>0)
 assert.equal(plan.requests.reduce((sum,r)=>sum+r.realized.deaths,0),warDeaths)
 const next=commitAnnualTileAgriculture(s,0,plan.requests,plan.transfers,plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy).state
 assert.equal([...next.ledgerCheckpoint.state.population.values()].reduce((sum,n)=>sum+n,0),1200-warDeaths)
 assert.ok(next.world.tiles.find(t=>t.id===a.id).annualSocial.fatigue>0)
 assert.equal(next.world.tiles.find(t=>t.id===a.id).annualSocial.peace,0)
 assert.equal(s.world.year,0)
})
test('negotiated boundary transfer preserves both states and physical tile stocks',()=>{
 const s=initializeScenarioState(geo,{international:true,activeTiles:128,majorEvents:false}),w=s.world,key=JSON.stringify(['n0','n1'])
 const by=new Map(w.tiles.map(t=>[t.id,t]))
 const a=w.tiles.find(t=>t.neighbors.filter(id=>by.get(id)?.neighbors.includes(t.id)).length>=2)
 assert.ok(a)
 const [b,c]=a.neighbors.filter(id=>by.get(id)?.neighbors.includes(a.id)).map(id=>by.get(id))
 w.entities.nations=[{id:'n0',tileIds:[a.id,c.id],governmentId:'g0',structure:'local-state',status:'active',foundingYear:0},{id:'n1',tileIds:[b.id],governmentId:'g1',structure:'local-state',status:'active',foundingYear:0}]
 w.entities.governments=[0,1].map(i=>({id:'g'+i,stateId:'n'+i,formedYear:0,status:'active',regime:'unspecified'}))
 for(const t of [a,c]){t.legalOwnerId='n0';t.effectiveControllerId='n0'}b.legalOwnerId='n1';b.effectiveControllerId='n1'
 reconcilePrototypeRegions(w)
 w.entities.wars=[{id:'w',pairId:key,parties:['n0','n1'],status:'active',startYear:0}]
 w.internationalRelations=[{id:key,parties:['n0','n1'],value:-.5,treatyId:null}]
 for(const t of w.tiles)t.annualSocial.fatigue=t.legalOwnerId==='n0'?.95:.6
 w.year=1
 let result
 for(let seed=0;seed<10000;seed++){const x=structuredClone(w);x.seed=seed;applyPrototypeInternational(x,[],{warEffects:true});if(x.annualChronicle.some(e=>e.kind==='peace-boundary-changed')){result=x;break}}
 assert.ok(result);assert.equal(result.entities.wars[0].status,'ended')
 assert.equal(result.entities.nations[0].tileIds.length,1);assert.equal(result.entities.nations[1].tileIds.length,2)
 assert.deepEqual(result.tiles.map(t=>t.id),w.tiles.map(t=>t.id))
 assert.deepEqual(result.tiles.map(t=>t.environment),w.tiles.map(t=>t.environment))
 validatePrototypeRegions(result);validatePrototypePoliticalState(result)
})

import {projectSavedWorld} from '../../controller/browser-observer-bridge.mjs'
test('main observer reads saved historical tile state without mutating fixed geography or simulation',()=>{
 const s=advanceScenarioState(initializeScenarioState(geo,{international:true,genesis:true,activeTiles:12}),geo,2)
 const before=structuredClone(s),snapshot=projectSavedWorld(s,geo.earth)
 assert.equal(snapshot.year,2);assert.equal(snapshot.tiles.size,12)
 assert.equal(snapshot.nationCount,s.world.entities.nations.filter(n=>n.status==='active').length)
 for(const t of s.world.tiles){const r=snapshot.tiles.get(t.id);assert.equal(r.population,s.ledgerCheckpoint.state.population.get(t.id));assert.equal(r.ownerId,t.legalOwnerId);assert.equal(r.regionId,t.regionId)}
 assert.deepEqual(s,before);assert.equal(geo.earth.year,0)
 assert.equal(projectSavedWorld(null,geo.earth),null)
 assert.throws(()=>projectSavedWorld(s,{...geo.earth,source:'different'}))
})

test('all eligible land tiles advance ten years with checkpoint restart and settlement development',async t=>{
 const start=performance.now();let s=initializeScenarioState(geo,{international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,allHabitable:true,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true})
 const expected=geo.earth.tiles.filter(t=>{const q=geo.runtime.tile(t.id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}).map(t=>t.id).sort()
 assert.ok(expected.length>512)
 assert.deepEqual(s.world.tiles.map(t=>t.id).sort(),expected)
 const initialized=performance.now()
 const dir=await mkdtemp(join(tmpdir(),'civitas-global-'));t.after(()=>rm(dir,{recursive:true,force:true}));const path=join(dir,'year5.json')
 const profiles=[],onProfile=p=>profiles.push(p),diagnostics=[],onEmergence=d=>diagnostics.push(d)
 const samples=selectPopulationRegions(s.world)
 const observe=x=>console.log(JSON.stringify({populationSample:{scope:'full-world',...observePopulationRegions(x,samples)}}))
 observe(s)
 for(let y=1;y<=5;y++){s=advanceScenarioState(s,geo,1,{onProfile,onEmergence});observe(s)}
 const saveStart=performance.now();await initializeAnnualCheckpoint(path,s);const saveMs=performance.now()-saveStart
 const loadStart=performance.now();s=await loadAnnualCheckpoint(path);const loadMs=performance.now()-loadStart
 assert.equal(s.world.year,5);assert.equal(s.ledgerCheckpoint.journal.length,5)
 let next=s
 for(let y=6;y<=10;y++){next=advanceScenarioState(next,geo,1,{onProfile,onEmergence});observe(next)}
 assert.deepEqual(diagnostics.map(d=>d.year),Array.from({length:10},(_,i)=>i+1))
 for(const d of diagnostics)console.log(JSON.stringify({emergenceDiagnostics:d}))
 assert.deepEqual(profiles.map(p=>p.year),Array.from({length:10},(_,i)=>i+1))
 for(const p of profiles)for(const k of ['planMs','commitMs'])assert.ok(Number.isFinite(p[k])&&p[k]>=0)
 const meanCommitStages=Object.fromEntries(Object.keys(profiles[0].commitStages).map(k=>[k,Math.round(profiles.reduce((n,p)=>n+p.commitStages[k],0)/profiles.length)]));assert.ok(Object.values(meanCommitStages).every(n=>Number.isFinite(n)&&n>=0))
 console.log(JSON.stringify({fullWorldProfile:true,economicPoliciesEnabled:true,meanCommitStages,activeTiles:expected.length,years:10,meanPlanMs:Math.round(profiles.reduce((sum,p)=>sum+p.planMs,0)/10),meanCommitMs:Math.round(profiles.reduce((sum,p)=>sum+p.commitMs,0)/10),saveMs:Math.round(saveMs),loadMs:Math.round(loadMs),annual:profiles.map(p=>({year:p.year,planMs:Math.round(p.planMs),commitMs:Math.round(p.commitMs)}))}))
 assert.equal(next.world.year,10);assert.equal(next.ledgerCheckpoint.journal.length,10);assert.deepEqual(next.world.tiles.map(t=>t.id).sort(),expected)
 validatePrototypeSettlements(next.world,next.ledgerCheckpoint.state.population)
 assert.ok(next.world.entities.settlements.length>6)
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='settlement-formed'))
 validatePrototypeRegions(next.world);validatePrototypePoliticalState(next.world);validateGenesisCities(next.world)
 assert.equal(next.world.entities.populationGroups.length,expected.length*2)
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='voluntary-migration'))
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='technology-discovered'))
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='technology-transferred'))
 assert.equal(next.world.civilizationHistory.length,10)
 validatePrototypeScience(next.world);validatePrototypeCivilizationHistory(next.world)
 for(const [,fingerprint] of next.ledgerCheckpoint.journal)assert.ok(JSON.parse(fingerprint).every(op=>!['recordBirths','recordDeaths','recordHarvest','discardFood','consumeFood','extractResource','movePopulation','dispatchFood','deliverFood','loseFoodInTransit','moveIndustrialStock'].includes(op[0])||op.at(-1)>0))
 console.log(JSON.stringify({allHabitable:true,mobility:true,science:true,investment:true,civilizationHistory:true,economicPoliciesEnabled:true,markets:(next.world.entities.markets??[]).length,industries:(next.world.entities.industries??[]).length,circulationEvidence:(next.world.commodityCirculation??[]).length,firms:(next.world.entities.firms??[]).filter(f=>f.capitalReserveId).length,banks:(next.world.entities.banks??[]).filter(b=>b.kind==='commodity-savings-bank').length,currencies:(next.world.entities.currencies??[]).length,technologies:next.world.entities.technologies.length,journalBytes:next.ledgerCheckpoint.journal.reduce((sum,x)=>sum+x[1].length,0),activeTiles:expected.length,referenceTiles:geo.earth.tiles.length,years:10,restartYear:5,settlements:next.world.entities.settlements.length,initMs:Math.round(initialized-start),annualMsIncludingCheckpoint:Math.round((performance.now()-initialized)/10)}))
})

import {createGeographyRuntime} from '../../world/geography-runtime.mjs'
import {createGeographyModelInputs} from '../../world/geography-model-inputs.mjs'
import {readFileSync} from 'node:fs'
test('local geographic bundle interfaces drive basin allocation, evidence-linked extraction and transport-limited trade',()=>{
 // Real permanent geometry, climate and land fraction. Optional restricted
 // datasets are small controlled topology/evidence fixtures, not real reserves.
 const earth=geo.earth,load=n=>JSON.parse(readFileSync(new URL('../../world/data/'+n+'-v1.json',import.meta.url),'utf8'))
 const climate=load('climate'),surface=load('surface-fractions'),hash=surface.earthSha256
 const initial=initializeScenarioState(geo,{international:true,activeTiles:12,majorEvents:false,foodCommercePolicy:'legacy'})
 const a=initial.world.tiles[0],b=initial.world.tiles.find(t=>a.neighbors.includes(t.id)&&t.neighbors.includes(a.id))
 assert.ok(b)
 const basins={source:'HydroBASINS v1c standard level 6',earthSha256:hash,basins:[{id:1,nextDown:2,areaKm2:1,upstreamAreaKm2:1},{id:2,nextDown:0,areaKm2:2,upstreamAreaKm2:3}],tiles:earth.tiles.map(t=>({id:t.id,basinIds:t.id===a.id?[1]:t.id===b.id?[2]:[]}))}
 const resources={earthSha256:hash,tiles:earth.tiles.map(t=>({id:t.id,coverage:'unknown',mineralOccurrenceIds:t.id===b.id?['fixture:ore']:t.id===initial.world.tiles[2].id?['fixture:second']:[],coalMineIds:[],petroleumAssessmentProvinceIds:[]}))}
 const physical={earthSha256:hash,edges:[{a:a.id,b:b.id,distanceKm:100}]},water={earthSha256:hash,nodes:[],edges:[],shore:[],permanentLandSurfaceReference:earth.tiles.map(t=>({id:t.id,surfaceReference:'land'}))}
 const runtime=createGeographyRuntime(earth,{datasets:{climate,'surface-fractions':surface,resources},basins,physical,water}),local={earth,runtime,adapter:createGeographyModelInputs(earth,runtime)}
 const s=initializeScenarioState(local,{international:true,activeTiles:12,majorEvents:false,foodCommercePolicy:'legacy',geographicEconomy:true}),w=s.world
 assert.equal(w.mineralDeposits.length,2);assert.ok(w.mineralDeposits.some(d=>d.tileId===b.id&&d.evidenceId==='fixture:ore'));assert.equal(new Set(w.mineralDeposits.map(d=>d.inventoryId)).size,2)
 assert.equal(w.waterBasins.length,2);assert.equal(w.prototypeTransportLinks.length,1);assert.equal(w.prototypeTransportLinks[0].capacity,500000)
 const ta=w.tiles.find(t=>t.id===a.id),tb=w.tiles.find(t=>t.id===b.id)
 w.entities.nations=[ta,tb].map((t,i)=>({id:'n'+i,tileIds:[t.id],governmentId:'g'+i,structure:'local-state',status:'active',foundingYear:0}))
 w.entities.governments=[0,1].map(i=>({id:'g'+i,stateId:'n'+i,formedYear:0,status:'active'}))
 for(const [i,t] of [ta,tb].entries()){t.legalOwnerId='n'+i;t.effectiveControllerId='n'+i}
 reconcilePrototypeRegions(w);treaty(w,JSON.stringify(['n0','n1']))
 const snap=s.ledgerCheckpoint.state;snap.food.set(a.id,100*2200*360+2000000);s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 const plan=planScenarioYear(s,local)
 assert.equal(plan.environment.farmWater.length,2)
 assert.equal(plan.requests.find(x=>x.id===a.id).input.waterAvailable,undefined)
 assert.ok(plan.environment.farmWater.every(r=>r.volume>0))
 assert.equal(planPrototypeBarter(w,s.ledgerCheckpoint.state,2200).exchanges[0].food,500000)
 assert.throws(()=>planScenarioYear(s,geo),/local/)
 const next=advanceScenarioState(s,local,2)
 assert.equal(next.world.year,2);assert.ok(w.mineralDeposits.every(d=>next.ledgerCheckpoint.state.reserves.get(d.id)===96));assert.ok(w.mineralDeposits.every(d=>next.ledgerCheckpoint.state.industrialInventory.has(d.inventoryId)))
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='barter-exchange'&&e.food===500000))
 assert.ok(next.world.waterBasins.every(b=>b.stock>=0))
 assert.equal(s.world.year,0)
})

import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {initializeAnnualCheckpoint,loadAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
import {applyPrototypeSettlements,validatePrototypeSettlements} from '../../controller/prototype-settlements.mjs'
test('original city residents remain a subset and tier changes require five consecutive years in both directions',()=>{
 const s=initializeScenarioState(geo,{international:true,genesis:true,activeTiles:12,initialPopulation:4000,settlementDevelopment:true}),w=s.world,city=w.entities.settlements[0],tile=w.tiles.find(t=>t.id===city.tileId)
 const pop=new Map([[tile.id,4000]]),proposals=w.entities.settlements.map(c=>({id:c.tileId,projection:{capacity:10000,demand:4000,water:1},consumption:{consumed:4000}}))
 const identity=city.id
 for(let y=1;y<=5;y++){w.year=y;applyPrototypeSettlements(w,proposals,new Map([...s.ledgerCheckpoint.state.population,...pop]));assert.equal(city.stage,y<5?0:2)}
 assert.equal(city.population,2000);assert.equal(city.id,identity)
 pop.set(tile.id,100)
 for(let y=6;y<=10;y++){w.year=y;applyPrototypeSettlements(w,proposals,new Map([...s.ledgerCheckpoint.state.population,...pop]));assert.equal(city.stage,y<10?2:0)}
 assert.equal(city.population,50);assert.equal(city.id,identity)
 const bad=structuredClone(w);bad.entities.settlements[0].population=101
 assert.throws(()=>validatePrototypeSettlements(bad,new Map([...s.ledgerCheckpoint.state.population,...pop])),/exceed/)
 assert.equal(w.annualChronicle.filter(e=>e.kind==='settlement-tier-changed'&&e.subjectIds.includes(identity)).length,2)
})

import {planPrototypeMigration} from '../../controller/prototype-migration.mjs'
test('voluntary adjacent migration uses actual cohorts and keeps global population exact',()=>{
 const s=initializeScenarioState(geo,{activeTiles:12,initialPopulation:1000,populationMobility:true,birthRate:0,baseMortality:0,shortageMortality:0,majorEvents:false,stateFormationReview:false}),w=s.world,a=w.tiles[0],b=w.tiles.find(t=>a.neighbors.includes(t.id)&&t.neighbors.includes(a.id))
 assert.ok(b)
 for(const t of w.tiles){t.annualSocial.foodDisrupted=true;t.annualSocial.prosperity=0}
 b.annualSocial.foodDisrupted=false;b.annualSocial.prosperity=1
 let plan
 for(let seed=0;seed<100;seed++){w.seed=seed;s.scenario.settings.seed=seed;plan=planScenarioYear(s,geo);if(plan.transfers.some(op=>op.from===a.id&&op.to===b.id))break}
 assert.ok(plan.transfers.some(op=>op.from===a.id&&op.to===b.id))
 const next=advanceScenarioState(s,geo,1)
 assert.equal([...next.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),12000)
 assert.ok(next.world.annualChronicle.some(e=>e.kind==='voluntary-migration'))
 assert.ok(next.ledgerCheckpoint.state.population.get(b.id)>1000)
 for(const g of next.world.entities.populationGroups)assert.equal(g.population,g.cohorts.reduce((a,b)=>a+b,0))
 assert.equal(s.ledgerCheckpoint.state.population.get(a.id),1000)
 assert.throws(()=>commitAnnualTileAgriculture(s,0,plan.requests,[],plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy),/unverified/)
})

import {applyPrototypeScience,validatePrototypeScience} from '../../controller/prototype-science.mjs'
test('practical technology emerges, propagates from opening neighbors and remains capacity bounded',()=>{
 const s=initializeScenarioState(geo,{activeTiles:12,scienceDevelopment:true}),w=s.world,a=w.tiles[0],b=w.tiles.find(t=>a.neighbors.includes(t.id)&&t.neighbors.includes(a.id));assert.ok(b)
 a.science.knowledge=100;a.technologyAdoption.tool=1;a.annualSocial.capital=100;a.annualSocial.prosperity=1
 let discovered
 for(let seed=0;seed<1000;seed++){w.seed=seed;const next=structuredClone(w);next.year=1;applyPrototypeScience(w,next,s.ledgerCheckpoint.state.population);if(next.tiles[0].science.technologies['irrigation']){discovered=next;break}}
 assert.ok(discovered);assert.equal(w.tiles[0].science.technologies.irrigation,undefined)
 assert.ok(discovered.entities.technologies.some(x=>x.id==='irrigation'))
 const next=structuredClone(discovered);next.year=2;applyPrototypeScience(discovered,next,s.ledgerCheckpoint.state.population)
 assert.ok(next.tiles.find(t=>t.id===b.id).science.technologies.irrigation);validatePrototypeScience(next)
 assert.ok(next.annualChronicle.some(e=>e.kind==='technology-transferred'&&e.subjectIds.includes(b.id)))
 const corrupt=structuredClone(next);corrupt.tiles[0].science.technologies.irrigation.adoption=1;assert.throws(()=>validatePrototypeScience(corrupt),/capacity/)
})

import {planPrototypeInvestment,prototypeTransportCapacity} from '../../controller/prototype-investment.mjs'
test('real finished goods fund capital and infrastructure in the annual transaction',()=>{
 const s=initializeScenarioState(geo,{international:true,genesis:true,activeTiles:12,productiveInvestment:true,majorEvents:false}),t=s.world.tiles[0],id='goods:'+t.id
 s.ledgerCheckpoint.state.industrialInventory.set(id,21);s.ledgerCheckpoint=new ConservationLedger(s.ledgerCheckpoint.state).checkpoint()
 const plan=planPrototypeInvestment(s.world,s.ledgerCheckpoint.state);assert.equal(plan.investment.get(t.id),25);assert.equal(plan.operations[0].consumed,10)
 const n=advanceScenarioState(s,geo,1),u=n.world.tiles[0]
 assert.equal(u.annualSocial.capital,121);assert.ok(u.infrastructureCondition>t.infrastructureCondition)
 assert.ok(n.ledgerCheckpoint.state.industrialInventory.get(id)<21);assert.equal(s.ledgerCheckpoint.state.industrialInventory.get(id),21)
 assert.ok(prototypeTransportCapacity(u,u,1000000)>prototypeTransportCapacity(t,t,1000000))
})

import {validatePrototypeCivilizationHistory} from '../../controller/prototype-civilization-history.mjs'
test('six lineage identities persist while authority and city history evolve',()=>{
 const s=initializeScenarioState(geo,{activeTiles:12,international:true,genesis:true,settlementDevelopment:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true})
 const n=advanceScenarioState(s,geo,8)
 assert.deepEqual(n.world.entities.civilizations,s.world.entities.civilizations)
 assert.equal(n.world.civilizationHistory.length,8);assert.notDeepEqual(n.world.entities.authorities.map(a=>a.profile),s.world.entities.authorities.map(a=>a.profile))
 for(const row of n.world.civilizationHistory)for(let k=0;k<6;k++)assert.ok(Math.abs(row.rows.reduce((sum,r)=>sum+r.relativeAuthority[k],0)-1)<1e-10)
 validatePrototypeCivilizationHistory(n.world);assert.equal(s.world.year,0)
})

test('journal validation cache accepts exact emitted checkpoint and rejects mutated fingerprint',()=>{
 const initial=initializeScenarioState(geo,{activeTiles:2}),next=advanceScenarioState(initial,geo,1),cp=next.ledgerCheckpoint
 assert.deepEqual(ConservationLedger.restore(cp).checkpoint(),cp)
 cp.journal[0][1]='[]'
 assert.throws(()=>ConservationLedger.restore(cp),/fingerprint/)
})

test('renewable local timber feeds industry and conserves biomass and goods',()=>{
 const s=initializeScenarioState(geo,{international:true,genesis:true,activeTiles:12,productiveInvestment:true,settlementDevelopment:true,annualExtraction:0}),t=s.world.tiles[0],id='wood:'+t.id,goods='goods:'+t.id
 const plan=planScenarioYear(s,geo);assert.equal(plan.environment.resources.forests.find(r=>r.id===t.id).harvest,1)
 const n=advanceScenarioState(s,geo,1),u=n.world.tiles[0]
 assert.ok(u.environment.forest.biomass<t.environment.forest.biomass)
 assert.equal(n.ledgerCheckpoint.state.industrialInventory.get(id),0)
 assert.equal(n.ledgerCheckpoint.state.industrialInventory.get(goods),2)
 assert.ok(n.world.entities.industries.some(r=>r.recipeId==='woodcraft:'+t.id&&r.annualBatches===1))
 const bad=structuredClone(plan.environment);bad.resources.forests.find(r=>r.id===t.id).inventoryId='wood:wrong'
 assert.throws(()=>commitAnnualTileAgriculture(s,0,plan.requests,plan.transfers,plan.economy,bad,plan.dynamics,plan.populationPlan,plan.socialPolicy),/matching timber/)
 assert.equal(s.world.year,0)
})

test('domestic neighboring trade requires shared effective sovereign and conserves both legs without treaty',()=>{
 const {s,w,a,b}=fixture()
 const donor=w.tiles.find(t=>t.id===a.id),recipient=w.tiles.find(t=>t.id===b.id)
 w.entities.nations[0].tileIds=[donor.id,recipient.id];w.entities.nations.splice(1,1);w.entities.governments.splice(1,1)
 recipient.legalOwnerId='n0';recipient.effectiveControllerId='n0'
 reconcilePrototypeRegions(w)
 const snap=s.ledgerCheckpoint.state,demand=100*2200*360
 snap.food.set(donor.id,demand+2000000);snap.food.set(recipient.id,0)
 s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 assert.equal(planPrototypeBarter(w,s.ledgerCheckpoint.state,2200).exchanges.length,0)
 w.prototypeDomesticTrade=true
 const p=planScenarioYear(s,geo),barter=planPrototypeBarter(w,s.ledgerCheckpoint.state,2200)
 assert.equal(barter.exchanges.length,1);assert.equal(barter.exchanges[0].domestic,true);assert.equal(barter.exchanges[0].treatyId,null)
 assert.deepEqual(p.transfers,barter.operations)
 const result=commitAnnualTileAgriculture(s,0,p.requests,p.transfers,p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy).state
 assert.equal(result.ledgerCheckpoint.state.industrialInventory.get('goods:'+donor.id),2)
 assert.equal(result.ledgerCheckpoint.state.industrialInventory.get('goods:'+recipient.id),0)
 assert.equal(result.ledgerCheckpoint.state.inTransit.get('barter:'+donor.id),0)
 assert.ok(result.world.annualChronicle.some(e=>e.kind==='barter-exchange'&&e.domestic===true&&e.assessmentLawId==='prototype-domestic-barter'))
 const occupied=structuredClone(w);occupied.tiles.find(t=>t.id===recipient.id).effectiveControllerId='other'
 assert.equal(planPrototypeBarter(occupied,s.ledgerCheckpoint.state,2200).exchanges.length,0)
})

test('domestic two-edge shipment uses residual physical capacity without minting intermediate stocks',()=>{
 const tiles=['a','b','c','d'].map((id,i)=>({id,neighbors:[...(i?['abcd'[i-1]]:[]),...(i<3?['abcd'[i+1]]:[])],legalOwnerId:'n',effectiveControllerId:'n'}))
 const w={tiles,entities:{nations:[{id:'n',status:'active'}]},prototypeDomesticTrade:true,prototypeTransportLinks:[{id:JSON.stringify(['a','b']),a:'a',b:'b',capacity:40},{id:JSON.stringify(['b','c']),a:'b',b:'c',capacity:25},{id:JSON.stringify(['c','d']),a:'c',b:'d',capacity:10}]}
 const snap={population:new Map(tiles.map(t=>[t.id,1])),food:new Map([['a',420],['b',360],['c',0],['d',360]]),inTransit:new Map(tiles.map(t=>['barter:'+t.id,0])),reserves:new Map(),accounts:new Map(),industrialInventory:new Map(tiles.map(t=>['goods:'+t.id,1]))}
 const ledger=new ConservationLedger(snap),plan=planPrototypeBarter(w,ledger.snapshot(),1)
 assert.equal(plan.exchanges.length,1);assert.deepEqual(plan.exchanges[0].routeTileIds,['a','b','c']);assert.equal(plan.exchanges[0].food,25)
 ledger.commit('routes',plan.operations)
 const next=ledger.snapshot();assert.deepEqual([...next.food.values()],[395,360,25,360]);assert.equal(next.industrialInventory.get('goods:a'),2);assert.equal(next.industrialInventory.get('goods:c'),0);assert.ok([...next.inTransit.values()].every(n=>n===0))
 tiles[1].effectiveControllerId='other';assert.equal(planPrototypeBarter(w,snap,1).exchanges.length,0)
})

test('commodity-money setting permits actual settlement without enabling fabricated bank lending',()=>{
 const {s,w,a,b,key}=fixture();treaty(w,key)
 const snap=s.ledgerCheckpoint.state,demand=100*2200*360
 snap.food.set(a.id,demand+2000000);snap.food.set(b.id,0)
 s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 w.prototypeCommodityMoney=true;s.scenario.settings.commodityMoney=true;s.scenario.settings.majorEvents=true
 const c=t=>({id:'currency:'+t.id,originTileId:t.id,kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:0})
 w.entities.currencies=[c(a),c(b)]
 const p=planScenarioYear(s,geo);assert.equal(p.socialPolicy.currencyEligible,false)
 const result=commitAnnualTileAgriculture(s,0,p.requests,p.transfers,p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy).state
 const m=result.world.entities.markets.find(m=>m.tileIds.includes(a.id)&&m.tileIds.includes(b.id))
 assert.ok(m.commoditySettlement);assert.equal(m.commoditySettlement.food,m.annualFood);assert.equal(m.commoditySettlement.goods,1)
 assert.equal(result.ledgerCheckpoint.state.accounts.size,0);assert.equal((result.world.entities.banks??[]).length,0)
})

import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
test('community capital and firm registration commit together through annual controller and restart',()=>{
 const {s,w,a,b,key}=fixture();treaty(w,key)
 w.prototypeCommunityEnterprise=true;s.scenario.settings.communityEnterprise=true;s.scenario.settings.majorEvents=true
 w.entities.industries=[{id:JSON.stringify(['industry','goods']),recipeId:'goods',tileId:a.id,formedYear:0,status:'active',annualBatches:1,totalBatches:1}]
 const snap=s.ledgerCheckpoint.state,demand=100*2200*360
 snap.food.set(a.id,0);snap.food.set(b.id,demand+2000000);snap.industrialInventory.set('goods:'+a.id,4)
 s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 const plan=planScenarioYear(s,geo),next=commitAnnualTileAgriculture(s,0,plan.requests,plan.transfers,plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy).state
 const f=next.world.entities.firms.find(f=>f.capitalReserveId)
 assert.ok(f);assert.equal(next.ledgerCheckpoint.state.industrialInventory.get(f.capitalReserveId),1)
 assert.equal(next.ledgerCheckpoint.state.accounts.get(f.accountId).equity,1n)
 assert.equal(next.ledgerCheckpoint.state.industrialInventory.get('goods:'+a.id),2)
 assert.equal(s.ledgerCheckpoint.state.accounts.size,0)
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(next)),next)
})
test('physical commodity bank forms and settles in the annual controller journal',()=>{
 const s=initializeScenarioState(geo,{international:true,domesticTrade:true,commodityMoney:true,commodityBanking:true,activeTiles:56,majorEvents:true}),w=s.world
 const by=new Map(w.tiles.map(t=>[t.id,t])),adj=t=>t.neighbors.map(id=>by.get(id)).filter(u=>u&&u.neighbors.includes(t.id))
 const host=w.tiles.find(t=>adj(t).length>=2);assert.ok(host)
 const [saver,borrower]=adj(host)
 w.entities.nations=[{id:'n',tileIds:[host.id,saver.id,borrower.id],governmentId:'g',structure:'local-state',status:'active',foundingYear:0}]
 w.entities.governments=[{id:'g',stateId:'n',formedYear:0,status:'active',regime:'unspecified'}]
 for(const t of [host,saver,borrower]){t.legalOwnerId='n';t.effectiveControllerId='n'}
 reconcilePrototypeRegions(w)
 w.entities.currencies=[{id:'c',originTileId:host.id,kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:0}]
 const snap=s.ledgerCheckpoint.state,demand=100*2200*360
 // Give both customers a 1M-kcal reserve gap so the new network's larger
 // shipments do not exhaust the depositor's goods before banking occurs.
 // The previous all-empty fixture spent those savings on subsistence.
 snap.food.set(host.id,demand+10000000);snap.food.set(saver.id,demand-1000000);snap.food.set(borrower.id,demand-1000000)
 snap.industrialInventory.set('goods:'+host.id,3);snap.industrialInventory.set('goods:'+saver.id,4);snap.industrialInventory.set('goods:'+borrower.id,1)
 s.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 const plan=planScenarioYear(s,geo),next=commitAnnualTileAgriculture(s,0,plan.requests,plan.transfers,plan.economy,plan.environment,plan.dynamics,plan.populationPlan,plan.socialPolicy).state
 const bank=next.world.entities.banks.find(b=>b.kind==='commodity-savings-bank');assert.ok(bank)
 assert.equal(bank.deposit.tileId,saver.id);assert.equal(bank.loan.tileId,borrower.id)
 assert.equal(next.ledgerCheckpoint.state.industrialInventory.get(bank.reserveId),1)
 assert.deepEqual(next.ledgerCheckpoint.state.accounts.get(bank.capitalAccount),{assets:2n,liabilities:1n,equity:1n})
 assert.equal(next.ledgerCheckpoint.journal.length,1)
 assert.ok(JSON.parse(next.ledgerCheckpoint.journal[0][1]).some(op=>op[0]==='capitalizeIndustrialGoods'))
 assert.deepEqual(decodeAnnualCheckpoint(encodeAnnualCheckpoint(next)),next)
})

test('already compact regions keep their membership and tile identity without rebuilding',()=>{
 const {w}=fixture(),before=w.regions,tiles=w.tiles
 reconcilePrototypeRegions(w)
 assert.equal(w.regions,before);assert.equal(w.tiles,tiles);validatePrototypeRegions(w)
})

test('pre-state communities trade existing goods for food buffer without asserting sovereignty',()=>{
 const tiles=['a','b'].map((id,i)=>({id,neighbors:[i?'a':'b'],legalOwnerId:null,effectiveControllerId:null,annualSocial:{government:{institutionTrust:.8}}}))
 const w={tiles,entities:{institutions:tiles.map(t=>({tileId:t.id,kind:'prototype-community'}))},prototypeCommunityTrade:true}
 const snap={population:new Map([['a',1],['b',1]]),food:new Map([['a',800],['b',360]]),industrialInventory:new Map([['goods:a',1],['goods:b',1]]),inTransit:new Map([['barter:a',0],['barter:b',0]]),accounts:new Map(),reserves:new Map()}
 const l=new ConservationLedger(snap),p=planPrototypeBarter(w,l.snapshot(),1)
 assert.equal(p.exchanges.length,1);assert.equal(p.exchanges[0].communityTrade,true);assert.equal(p.exchanges[0].food,90)
 l.commit('community-trade',p.operations);assert.deepEqual([...l.snapshot().food.values()],[710,450]);assert.deepEqual([...l.snapshot().industrialInventory.values()],[2,0])
 assert.ok(w.tiles.every(t=>t.legalOwnerId===null))
 w.prototypeCommunityTrade=false;assert.equal(planPrototypeBarter(w,snap,1).exchanges.length,0)
 w.prototypeCommunityTrade=true;tiles[1].effectiveControllerId='occupied';assert.equal(planPrototypeBarter(w,snap,1).exchanges.length,0)
})
