import test from 'node:test'
import assert from 'node:assert/strict'
import {createEmergenceAudit,summarizeEmergence} from '../../controller/emergence-diagnostics.mjs'
import {planPrototypeCommunityEnterprises} from '../../controller/prototype-enterprises.mjs'
import {planPrototypeCommodityBanks} from '../../controller/prototype-finance.mjs'

const tile=id=>({id,legalOwnerId:'n',effectiveControllerId:'n',annualSocial:{government:{institutionTrust:.8}}})
const snapshot=tiles=>({population:new Map(tiles.map(t=>[t.id,10])),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map(tiles.map(t=>['goods:'+t.id,3]))})
test('enterprise observer categorizes first exits and preserves actual plans and inputs',()=>{
 const tiles=['success','stock','trust','receipts','production','dormant','occupied'].map(tile)
 const w={year:4,tiles,prototypeCommunityEnterprise:true,entities:{industries:tiles.map(t=>({id:t.id,tileId:t.id,recipeId:t.id,status:t.id==='dormant'?'dormant':'active'})),institutions:tiles.map(t=>({id:'community:'+t.id,tileId:t.id,kind:'prototype-community'}))}}
 tiles[2].annualSocial.government.institutionTrust=.1
 tiles[6].effectiveControllerId='enemy'
 const s=snapshot(tiles);s.industrialInventory.set('goods:stock',1)
 const results=tiles.map(t=>({id:t.id,batches:t.id==='production'?0:1}))
 const exchanges=tiles.filter(t=>t.id!=='receipts').map(t=>({donor:'other',recipient:t.id,food:10,goods:1}))
 const before=structuredClone({w,s}),a=createEmergenceAudit()
 const observed=planPrototypeCommunityEnterprises(w,s,results,exchanges,a.enterprise)
 assert.deepEqual(observed,planPrototypeCommunityEnterprises(w,s,results,exchanges))
 assert.deepEqual({w,s},before)
 assert.deepEqual(a.enterprise.summary(),{evaluated:7,outcomes:{proposed:1,'insufficient-retained-goods':1,'institutional-trust':1,'insufficient-observed-receipts':1,'no-current-production':1,'opening-industry-not-active':1,'control-mismatch':1}})
 assert.equal(observed.requests.length,1)
})
test('bank observer reports proposal and distinct blocked host/partner conditions without changing plans',()=>{
 const tiles=['host','saver','borrower','poor','isolated','distrust','foreign'].map(tile)
 const s=snapshot(tiles);s.industrialInventory.set('goods:borrower',0);s.industrialInventory.set('goods:poor',1)
 tiles[5].annualSocial.government.institutionTrust=.1
 tiles[6].legalOwnerId='other';tiles[6].effectiveControllerId='n'
 const currencies=['host','poor','isolated','distrust','foreign'].map(id=>({id:'c:'+id,originTileId:id,kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:2}))
 const w={year:4,tiles,prototypeCommodityBanking:true,entities:{currencies}}
 const trades=[{donor:'host',recipient:'saver',food:10,goods:1},{donor:'borrower',recipient:'host',food:10,goods:1}]
 const before=structuredClone({w,s}),a=createEmergenceAudit()
 const observed=planPrototypeCommodityBanks(w,s,trades,a.bank)
 assert.deepEqual(observed,planPrototypeCommodityBanks(w,s,trades));assert.deepEqual({w,s},before)
 assert.equal(a.bank.eligibleCurrencies,5)
 assert.deepEqual(a.bank.formation.summary(),{evaluated:5,outcomes:{proposed:1,'insufficient-host-goods':1,'no-permitted-partner':1,'host-institutional-trust':1,'host-control-or-population':1}})
 assert.equal(observed.banks.length,1)
})
test('diagnostic distinguishes global skips and emits only committed delta with exact totals',()=>{
 const tiles=[tile('t')],s=snapshot(tiles),a=createEmergenceAudit()
 const opening={year:0,tiles,entities:{},annualChronicle:[{kind:'old-event'}],prototypeCommodityBanking:true,prototypeCommunityEnterprise:true}
 planPrototypeCommodityBanks(opening,s,[],a.bank)
 planPrototypeCommunityEnterprises(opening,s,[],[],a.enterprise)
 assert.equal(a.bank.status,'no-eligible-currencies');assert.equal(a.enterprise.status,'no-industries')
 const closing={...opening,year:1,entities:{nations:[{status:'active'}]},annualChronicle:[...opening.annualChronicle,{kind:'state-formed'}]}
 const result=summarizeEmergence(a,opening,closing,s,[{realized:{births:1,deaths:2}}],[{food:5,goods:1}])
 assert.equal(result.committed.population,'10');assert.equal(result.committed.births,'1');assert.equal(result.committed.deaths,'2')
 assert.deepEqual(result.committed.eventKinds,{'state-formed':1})
 assert.equal(result.committed.tradeFood,'5');assert.equal(result.committed.activeCounts.nations,1)
 assert.doesNotThrow(()=>JSON.stringify(result))
})
