import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {buildDawnLandscape,initializeDawn,stepDawn,runDawn,createDawnGenesis,validateDawnState,tileFrame} from '../../controller/dawn-landscape.mjs'
const ref=(rain,river)=>({climate:{annualPrecipitationMm:rain,annualTemperatureC:22,monthlyPrecipitationMm:Array(12).fill(rain/12)},surfaceFractions:{landFraction:1},landcover:{modernLandCoverFractions:{bare:1}},hydrography:{riverIds:river?['r']:[],lakeIds:[]}})
const mk=(id,neighbors)=>({id,neighbors,areaKm2:1000,lat:26,lon:32,ring:[[32,26],[33,26],[33,27],[32,26]]})
const fixture=()=>buildDawnLandscape({source:'fixture',tiles:[mk('hex:26433',['b','outside']),mk('b',['hex:26433']),mk('outside',['hex:26433'])]},{tile:id=>ref(id==='b'?37:120,id==='hex:26433')},['hex:26433','b'])
const sum=(xs)=>xs.reduce((a,b)=>a+b,0)
test('only reciprocal in-scope edges; patch and cross-tile adjacency; no invented oasis',()=>{
 const l=fixture();assert.equal(l.tiles.length,2)
 for(const p of l.patches){assert.ok(!p.id.includes('outside'));assert.ok(p.neighbors.every(j=>l.patches[j].neighbors.includes(l.patches.indexOf(p))));assert.ok(!p.id.includes('oasis'))}
 assert.ok(l.patches.some(p=>p.neighbors.some(i=>l.patches[i].tileId!==p.tileId)))
 assert.ok(l.patches.some(p=>p.neighbors.some(i=>l.patches[i].tileId===p.tileId)))
})
test('migration is simultaneous, reoccupies an empty patch, A does not move',()=>{
 const l=fixture(),s=initializeDawn(l,{arm:'D'}),from=l.patches.findIndex(p=>p.tileId==='hex:26433'&&p.kind==='river-bank'),to=l.patches.findIndex(p=>p.tileId==='b')
 s.animals=s.animals.map(()=>[0,0,0,0,0]);for(const [i,p] of l.patches.entries())if(p.tileId==='hex:26433'){s.animals[i][0]=1000000;s.plants[i]=[0,0,0]}
 const r=stepDawn(l,s);assert.ok(r.evidence.moves[0]>0);assert.ok(r.evidence.recolonized[0]>0);assert.ok(r.state.animals[to][0]>0||r.evidence.crossTile[0]>0)
 const a=stepDawn(l,{...s,arm:'A'});assert.equal(sum(a.evidence.moves),0);assert.equal(a.evidence.visits,0)
 assert.equal(sum(s.animals.map(x=>x[0]))+r.evidence.births[0]-r.evidence.deaths[0]-r.evidence.moveDeaths[0]-r.evidence.predated[0],sum(r.state.animals.map(x=>x[0])))
})
test('temporary hunts reach dry patch without settling there; no cloned predators or eaten biomass',()=>{
 const l=fixture(),s=initializeDawn(l,{arm:'C'}),home=l.patches.findIndex(p=>p.kind==='river-bank'),dry=l.patches.findIndex(p=>p.tileId==='b')
 s.animals=s.animals.map(()=>[0,0,0,0,0]);s.animals[home][4]=10;s.animals[dry][1]=10000
 const r=stepDawn(l,s);assert.ok(r.evidence.visits>0);assert.ok(r.evidence.predated[1]>0);assert.equal(r.state.animals[dry][4],0)
 assert.ok(r.evidence.carcassConsumed<=r.evidence.carcassProduced);assert.ok(r.evidence.travelFoodCost>0)
 assert.equal(10+r.evidence.births[4]-r.evidence.deaths[4]-r.evidence.moveDeaths[4],sum(r.state.animals.map(a=>a[4])))
})
test('avoidance changes move decisions, not artificial population creation',()=>{
 const l=fixture(),s=initializeDawn(l,{arm:'D'});s.animals=s.animals.map(()=>[0,0,0,0,0]);const wet=l.patches.findIndex(p=>p.kind==='river-bank');s.animals[wet][0]=1000;s.pressure[wet]=1
 const d=stepDawn(l,s),c=stepDawn(l,{...s,arm:'C'});assert.ok(d.evidence.moves[0]>c.evidence.moves[0])
})
test('all arms conserve populations, deterministic save/resume at annual boundary',()=>{
 const l=fixture();for(const arm of ['A','B','C','D']){
  const a=runDawn(l,{years:5,arm}),b=runDawn(l,{years:2,arm}),c=runDawn(l,{years:3,start:JSON.parse(JSON.stringify(b.state))})
  assert.deepEqual(a.state,c.state)
  for(let j=0;j<5;j++)assert.equal(a.annual[0].animals[j]+a.totals.births[j]-a.totals.deaths[j]-a.totals.predated[j]-a.totals.moveDeaths[j],a.annual.at(-1).animals[j])
  if(arm==='A'||arm==='B')assert.equal(a.totals.visits,0)
  if(arm==='B')assert.equal(a.totals.moves[3]+a.totals.moves[4],0)
 }
})
test('stored world exact 457 IDs, five full arms, replay D and founder only in Nile',async()=>{
 const read=async p=>readFile(new URL('../../'+p,import.meta.url),'utf8'),base='evaluation/dawn-landscape-v1/'
 const summary=JSON.parse(await read(base+'summary.json')),land=JSON.parse(await read(base+'map.json')),scope=JSON.parse(await read('world/scenarios/nile-sahara-scope-v2.json'))
 assert.deepEqual(land.tiles.map(t=>t.id),[...scope.areaCandidate.tileIds].sort())
 assert.equal(land.tiles.length,457)
 for(const [file,hash] of Object.entries(summary.hashes))assert.equal(createHash('sha256').update(await read(base+file)).digest('hex'),hash)
 for(const arm of ['A','B','C','D','D137']){
  const d=JSON.parse(await read(base+arm+'.json'));assert.equal(d.annual.length,301);assert.equal(d.frames.length,13)
  assert.ok(d.frames.every(f=>f.rows.length===457))
  for(let j=0;j<5;j++)assert.equal(d.annual[0].animals[j]+d.totals.births[j]-d.totals.deaths[j]-d.totals.predated[j]-d.totals.moveDeaths[j],d.annual.at(-1).animals[j])
 }
 const nature=JSON.parse(await read(base+'nature.json')),genesis=JSON.parse(await read(base+'genesis.json'))
 assert.deepEqual(nature.humans,[]);validateDawnState(land,nature.state)
 assert.deepEqual(genesis,createDawnGenesis(land,nature.state));assert.deepEqual(genesis.nature,nature.state)
 assert.equal(genesis.humans.length,1);assert.equal(genesis.humans[0].population,100);assert.equal(genesis.humans[0].tileId,'hex:26433')
 assert.throws(()=>createDawnGenesis(land,nature.state,{tileId:'hex:95736'}))
 assert.throws(()=>createDawnGenesis(land,{...nature.state,quarter:1199}))
 const bad=structuredClone(nature.state);bad.animals[0][0]=-1;assert.throws(()=>createDawnGenesis(land,bad))
 const d=JSON.parse(await read(base+'D.json'));assert.deepEqual(tileFrame(land,nature.state),d.frames.at(-1).rows)
 const r=runDawn(land,{years:300,arm:'D'});assert.deepEqual(r.state,nature.state);assert.deepEqual(r.annual,d.annual);assert.deepEqual(r.totals,d.totals)
})
