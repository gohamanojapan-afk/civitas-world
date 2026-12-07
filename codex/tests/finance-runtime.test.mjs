import test from 'node:test';import assert from 'node:assert/strict';
import {ConservationLedger} from '../../engine/src/engine/conservation.mjs';
import {encodeConservationCheckpoint,decodeConservationCheckpoint} from '../../engine/src/engine/conservation-storage.mjs';
import {planPrototypeFinance,applyPrototypeFinance,validatePrototypeFinance,updatePrototypeBankBalances} from '../../controller/prototype-finance.mjs';
const sheet=(assets=0n,liabilities=0n)=>({assets,liabilities,equity:assets-liabilities});
const fixture=()=>({year:1,entities:{currencies:[{id:'c',status:'active',formedYear:0}],firms:[{id:'f',status:'active'}]},annualChronicle:[]});
const snapshot=()=>({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map([['capital',sheet(100n)]])});
const form={id:'form',kind:'form-bank',bankId:'b',currencyId:'c',capitalAccount:'capital',approved:true,depositActivity:true,transferActivity:true,lendingActivity:true,assessmentMet:true};
const open={id:'open',kind:'open-pair',pairId:'p',bankId:'b',borrowerId:'f',bankAccount:'bank:p',borrowerAccount:'firm:p',approved:true};
const loan={id:'loan',kind:'credit',pairId:'p',issued:50n,repaid:0n,approvedIssueLimit:50n,minimumCapitalRatioBps:1000,approved:true};
test('zero accounts are journaled and persist without assets; duplicate opens roll back',()=>{
 const l=new ConservationLedger(snapshot());
 l.commit('open',[{kind:'openZeroAccount',account:'zero'}]);
 assert.deepEqual(l.snapshot().accounts.get('zero'),sheet());
 const restored=decodeConservationCheckpoint(encodeConservationCheckpoint(l));
 assert.deepEqual(restored.snapshot(),l.snapshot());
 assert.equal(restored.commit('open',[{kind:'openZeroAccount',account:'zero'}]).duplicate,true);
 assert.throws(()=>restored.commit('bad',[{kind:'openZeroAccount',account:'other'},{kind:'openZeroAccount',account:'zero'}]),/already exists/);
 assert.equal(restored.snapshot().accounts.has('other'),false);
});
test('authorized bank and credit operations preserve mirrored claims and existing capital',()=>{
 const w=fixture(),l=new ConservationLedger(snapshot());
 const p=planPrototypeFinance(w,l.snapshot(),[form,open,loan],true);
 assert.equal(w.entities.banks,undefined);
 l.commit('annual',p.operations);w.year++;applyPrototypeFinance(w,p);
 validatePrototypeFinance(w,l.snapshot());
 assert.deepEqual(l.snapshot().accounts.get('bank:p'),sheet(50n,50n));
 assert.deepEqual(l.snapshot().accounts.get('firm:p'),sheet(50n,50n));
 assert.deepEqual(l.snapshot().accounts.get('capital'),sheet(100n));
 assert.equal(w.annualChronicle.length,3);
 const pay=planPrototypeFinance(w,l.snapshot(),[{...loan,id:'repay',issued:0n,repaid:20n,approvedIssueLimit:0n}],true);
 l.commit('repay',pay.operations);assert.deepEqual(l.snapshot().accounts.get('bank:p'),sheet(30n,30n));
 validatePrototypeFinance(w,decodeConservationCheckpoint(encodeConservationCheckpoint(l)).snapshot());
});
test('unauthorized, missing capital and excessive credit rejected before committing',()=>{
 const w=fixture(),s=snapshot();
 assert.throws(()=>planPrototypeFinance(w,s,[form],false),/eligibility/);
 assert.throws(()=>planPrototypeFinance(w,s,[{...form,capitalAccount:'missing'}],true),/capital account/);
 assert.throws(()=>planPrototypeFinance(w,s,[form,open,{...loan,issued:51n}],true),/approval/);
 assert.throws(()=>planPrototypeFinance(w,s,[form,open,{...loan,issued:1001n,approvedIssueLimit:1001n}],true),/capital headroom/);
 assert.equal(s.accounts.size,1);assert.equal(w.entities.banks,undefined);
});

import {commodityTradeProposal} from '../../engine/src/engine/commodity-trade-proposal.mjs';
test('approved credit pays for real goods through existing same-bank settlement',()=>{
 const w=fixture();w.entities.firms.push({id:'seller',status:'active'});
 const s={...snapshot(),industrialInventory:new Map([['seller-stock',10],['buyer-stock',0]])};
 const second={...open,id:'open-seller',pairId:'q',borrowerId:'seller',bankAccount:'bank:q',borrowerAccount:'firm:q'};
 const p=planPrototypeFinance(w,s,[form,open,second,loan],true);
 const payment={kind:'sameBankDepositPayment',payerBankAccount:'bank:p',payer:'firm:p',payeeBankAccount:'bank:q',payee:'firm:q'};
 const trade=commodityTradeProposal(p.next,[{id:'sale',sellerStock:'seller-stock',buyerStock:'buyer-stock',quantity:2,unitPrice:10n,payment}]);
 const ledger=new ConservationLedger(s);
 ledger.commit('annual',[...p.operations,...trade.operations]);w.year++;applyPrototypeFinance(w,p);
 const next=ledger.snapshot();validatePrototypeFinance(w,next);
 assert.equal(next.industrialInventory.get('buyer-stock'),2);assert.equal(next.industrialInventory.get('seller-stock'),8);
 assert.equal(next.accounts.get('firm:p').assets,30n);assert.equal(next.accounts.get('firm:p').liabilities,50n);
 assert.equal(next.accounts.get('firm:q').assets,20n);assert.equal(next.accounts.get('capital').equity,100n);
 assert.deepEqual(decodeConservationCheckpoint(encodeConservationCheckpoint(ledger)).snapshot(),next);
});
test('bank consolidated balances reflect actual accounts and insolvency blocks new lending',()=>{
 const w=fixture(),l=new ConservationLedger(snapshot()),p=planPrototypeFinance(w,l.snapshot(),[form,open,loan],true);
 l.commit('annual',p.operations);w.year++;applyPrototypeFinance(w,p);updatePrototypeBankBalances(w,l.snapshot());
 const bank=w.entities.banks[0];assert.deepEqual(bank.balance,{year:2,assets:'150',liabilities:'50',equity:'100',insolvent:false,liquidityStatus:null});
 // External realized capital impairment, not generated by the bank review.
 l.commit('capital-loss',[{kind:'postBalanceSheet',account:'capital',assets:0n,liabilities:10n,equity:-10n}]);
 w.year++;updatePrototypeBankBalances(w,l.snapshot());assert.equal(bank.balance.insolvent,true);assert.equal(bank.status,'active');
 assert.equal(w.annualChronicle.at(-1).kind,'bank-insolvency');assert.equal(w.annualChronicle.at(-1).automaticLiquidation,false);
 assert.throws(()=>planPrototypeFinance(w,l.snapshot(),[{...loan,id:'later'}],true),/positive consolidated equity/);
 const events=w.annualChronicle.length;w.year++;updatePrototypeBankBalances(w,l.snapshot());assert.equal(w.annualChronicle.length,events);
});
