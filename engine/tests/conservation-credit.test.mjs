import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const make=()=>new ConservationLedger({population:new Map([['a',10],['b',0]]),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map([['bank',{assets:100n,liabilities:70n,equity:30n}],['borrower',{assets:70n,liabilities:100n,equity:-30n}]])})
const credit={kind:'bilateralCredit',bank:'bank',borrower:'borrower',issued:40n,repaid:20n}
test('credit creates and destroys matched assets and liabilities',()=>{const l=make();l.commit('credit',[credit]);assert.deepEqual(l.snapshot().accounts.get('bank'),{assets:120n,liabilities:90n,equity:30n});assert.deepEqual(l.snapshot().accounts.get('borrower'),{assets:90n,liabilities:120n,equity:-30n})})
test('repayment cannot exceed deposit or loan',()=>{const l=make(),before=l.snapshot();assert.throws(()=>l.commit('x',[{kind:'movePopulation',from:'a',to:'b',amount:5},{...credit,issued:0n,repaid:71n}]));assert.deepEqual(l.snapshot(),before)})
test('mismatched counterparties rejected',()=>{const l=make();l.commit('alter',[{kind:'postBalanceSheet',account:'borrower',assets:71n,liabilities:100n,equity:-29n}]);assert.throws(()=>l.commit('x',[credit]))})
test('restored journal rejects replay with altered amounts',()=>{const l=make();l.commit('x',[credit]);const restored=ConservationLedger.restore(l.checkpoint());assert.equal(restored.commit('x',[credit]).duplicate,true);assert.throws(()=>restored.commit('x',[{...credit,issued:41n}]))})
test('invalid amounts and identical counterparties rejected',()=>{const l=make();assert.throws(()=>l.commit('x',[{...credit,issued:-1n}]));assert.throws(()=>l.commit('x',[{...credit,borrower:'bank'}]))})
