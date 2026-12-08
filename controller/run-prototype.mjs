import {readFile} from 'node:fs/promises'
import {loadFixedScenarioGeography,startScenario,runScenarioYears} from './prototype-simulation.mjs'
import {loadAnnualCheckpoint} from './annual-checkpoint.mjs'
const [command,path,arg,settingsFile]=process.argv.slice(2)
if(!path||!['init','run','run-fast','status'].includes(command))throw new Error('Usage: node controller/run-prototype.mjs init SAVE [settings.json] | run SAVE YEARS | run-fast SAVE YEARS | status SAVE')
let state
if(command==='status')state=await loadAnnualCheckpoint(path)
else {
 const geography=await loadFixedScenarioGeography()
 if(command==='init')state=await startScenario(path,geography,arg?JSON.parse(await readFile(arg,'utf8')):{})
 else{if(!/^(0|[1-9][0-9]*)$/.test(arg??'')||settingsFile)throw new Error('nonnegative integer years required');state=await runScenarioYears(path,geography,Number(arg),command==='run-fast'?{checkpointEvery:25,onProfile:p=>console.error(JSON.stringify(p))}:{})}
}
console.log(JSON.stringify({year:state.world.year,tiles:state.world.tiles.map(t=>({id:t.id,population:state.ledgerCheckpoint.state.population.get(t.id),food:state.ledgerCheckpoint.state.food.get(t.id),prosperity:t.annualSocial?.prosperity,foodDisrupted:t.annualSocial?.foodDisrupted})),chronicle:state.world.annualChronicle??[],stateFormationReviews:state.world.stateFormationReviews??[]},null,2))
