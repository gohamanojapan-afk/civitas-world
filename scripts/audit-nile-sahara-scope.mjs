import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {deriveNileSaharaScope} from '../controller/nile-sahara-scope.mjs'
const geo=await loadFixedScenarioGeography(),scope=deriveNileSaharaScope(geo)
assert.equal(scope.historical.tileIds.length,203)
assert.equal(scope.historical.localTileIds.length,197)
assert.equal(scope.localComponents.nile.length,80)
assert.equal(scope.localComponents.sahara.length,117)
assert.equal(scope.corridor.shortestAdditionalTileCount,19)
assert.equal(scope.connectedCandidate.tileIds.length,216)
assert.equal(scope.connectedCandidate.componentCount,1)
const path=new URL('../world/scenarios/nile-sahara-scope-v1.json',import.meta.url)
if(process.argv.includes('--write'))await writeFile(path,JSON.stringify(scope,null,2)+'\n')
else assert.deepEqual(scope,JSON.parse(await readFile(path,'utf8')))
console.log(JSON.stringify({original:scope.historical.tileIds.length,local:scope.historical.localTileIds.length,nile:scope.localComponents.nile.length,sahara:scope.localComponents.sahara.length,excludedGenesis:scope.historical.externalGenesis,minimumAdditionalCells:scope.corridor.shortestAdditionalTileCount,connected:scope.connectedCandidate.tileIds.length}))
