import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const sheet=(assets,liabilities)=>({assets,liabilities,equity:assets-liabilities})
const make=()=>new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map([['bank:p',sheet(100n,80n)],['p',sheet(80n,100n)],['bank:q',sheet(50n,20n)],['q',sheet(20n,50n)]])})
const op={kind:'sameBankDepositPayment',payerBankAccount:'bank:p',payer:'p',payeeBankAccount:'bank:q',payee:'q',amount:30n}
test('deposit payment preserves total deposits, loans and bank equity',()=>{const l=make();l.commit('pay',[op]);const a=l.snapshot().accounts;assert.equal(a.get('p').assets,50n);assert.equal(a.get('q').assets,50n);assert.equal(a.get('bank:p').liabilities+a.get('bank:q').liabilities,100n);assert.equal(a.get('bank:p').equity+a.get('bank:q').equity,50n);assert.equal(a.get('p').liabilities+a.get('q').liabilities,150n)})
test('insufficient funds rolls back all payments',()=>{const l=make(),before=l.snapshot();assert.throws(()=>l.commit('pay',[op,{...op,amount:51n}]));assert.deepEqual(l.snapshot(),before)})
test('replay and altered payment after restoration',()=>{const l=make();l.commit('pay',[op]);const s=ConservationLedger.restore(l.checkpoint());assert.equal(s.commit('pay',[op]).duplicate,true);assert.throws(()=>s.commit('pay',[{...op,amount:31n}]))})
test('reject aliasing and negative amount',()=>{const l=make();assert.throws(()=>l.commit('pay',[{...op,payee:'p'}]));assert.throws(()=>l.commit('pay',[{...op,amount:-1n}]))})
