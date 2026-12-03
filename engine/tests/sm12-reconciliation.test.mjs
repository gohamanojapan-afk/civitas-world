import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reactivateDiplomaticMemory,reconciledMemoryInfluence,sanctionSupplyBalance,foreignSupportProfile,internationalNormProfile,negotiationPower} from '../src/models/sm12.mjs'
test('reactivation bounded',()=>{assert.equal(reactivateDiplomaticMemory(20,.5),60);assert.throws(()=>reactivateDiplomaticMemory(-1,1))})
test('reconciliation changes influence not original memory',()=>assert.equal(reconciledMemoryInfluence(80,.5),40))
test('sanction losses and substitution separately accounted',()=>{assert.deepEqual(sanctionSupplyBalance(100,.6,40),{blocked:60,substituted:40,unmet:20,exporterLostVolume:60});assert.equal(sanctionSupplyBalance(100,.6,90).unmet,0)})
test('foreign support does not imply obedience',()=>assert.deepEqual(foreignSupportProfile(1,1,1),{capability:1,dependency:1,autonomy:1}))
test('norm binding distinct from compliance',()=>assert.deepEqual(internationalNormProfile(1,1,0),{existence:1,binding:1,compliance:0}))
test('negotiation power weighted',()=>assert.equal(negotiationPower([1,0,0,0,0,0,0],[1,0,0,0,0,0,0]),1))
