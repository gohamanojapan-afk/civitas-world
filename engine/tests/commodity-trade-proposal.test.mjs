import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {commodityTradeProposal as propose} from '../src/engine/commodity-trade-proposal.mjs'
const sheet=(assets,liabilities)=>({assets,liabilities,equity:assets-liabilities})
const make=()=>new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),industrialInventory:new Map([['seller:steel',10],['buyer:steel',0]]),accounts:new Map([['bank:b',sheet(100n,80n)],['buyer',sheet(80n,100n)],['bank:s',sheet(50n,20n)],['seller',sheet(20n,50n)]])})
const trade={id:'t',sellerStock:'seller:steel',buyerStock:'buyer:steel',quantity:5,unitPrice:10n,payment:{kind:'sameBankDepositPayment',payerBankAccount:'bank:b',payer:'buyer',payeeBankAccount:'bank:s',payee:'seller'}}
test('goods and payment settle together and replay is safe',()=>{const l=make(),p=propose(l.snapshot(),[trade]);assert.equal(p.results[0].cost,50n);l.commit('trade',p.operations);assert.deepEqual(l.snapshot(),p.next);assert.equal(p.next.industrialInventory.get('buyer:steel'),5);assert.equal(p.next.accounts.get('buyer').assets,30n);assert.equal(ConservationLedger.restore(l.checkpoint()).commit('trade',p.operations).duplicate,true)})
test('insufficient payment leaves goods unchanged',()=>{const l=make(),before=l.snapshot();assert.throws(()=>propose(before,[{...trade,unitPrice:17n}]));assert.deepEqual(l.snapshot(),before)})
test('insufficient stock leaves money unchanged',()=>{const l=make(),before=l.snapshot();assert.throws(()=>propose(before,[{...trade,quantity:11,unitPrice:1n}]));assert.deepEqual(l.snapshot(),before)})
test('successive purchases share finite balances',()=>assert.throws(()=>propose(make().snapshot(),[trade,{...trade,id:'second'}])))
