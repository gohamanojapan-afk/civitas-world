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

import {planPrototypeCommodityBanks,applyPrototypeCommodityBanks} from '../../controller/prototype-finance.mjs'
test('commodity bank forms from actual custody and loan, then repays and withdraws without minting goods',()=>{
 const tiles=['host','saver','borrower'].map(id=>({id,legalOwnerId:'n',effectiveControllerId:'n',annualSocial:{government:{institutionTrust:.8}}}))
 const w={year:3,tiles,prototypeCommodityBanking:true,entities:{currencies:[{id:'c',originTileId:'host',kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:2}]},annualChronicle:[]}
 const s={population:new Map(tiles.map(t=>[t.id,10])),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:host',3],['goods:saver',3],['goods:borrower',0]])}
 const trades=[{donor:'host',recipient:'saver',food:10,goods:1},{donor:'borrower',recipient:'host',food:10,goods:1}]
 const plan=planPrototypeCommodityBanks(w,s,trades);assert.equal(plan.changed,true);assert.equal(s.accounts.size,0)
 w.year++;applyPrototypeCommodityBanks(w,plan);validatePrototypeFinance(w,plan.next)
 const bank=w.entities.banks[0];assert.equal(bank.kind,'commodity-savings-bank');assert.equal(bank.deposit.tileId,'saver');assert.equal(bank.loan.tileId,'borrower')
 assert.equal(plan.next.industrialInventory.get(bank.reserveId),1)
 assert.deepEqual(plan.next.accounts.get(bank.capitalAccount),{assets:2n,liabilities:1n,equity:1n})
 assert.equal([...plan.next.industrialInventory.values()].reduce((a,b)=>a+b,0),6)
 const next=structuredClone(plan.next);next.industrialInventory.set('goods:borrower',3) // later realized production fixture
 const settled=planPrototypeCommodityBanks(w,next,[]);w.year++;applyPrototypeCommodityBanks(w,settled);validatePrototypeFinance(w,settled.next)
 const b=w.entities.banks[0];assert.equal(b.deposit,null);assert.equal(b.loan,null);assert.equal(settled.next.industrialInventory.get('goods:saver'),3);assert.equal(settled.next.industrialInventory.get('goods:borrower'),2)
 assert.deepEqual(settled.next.accounts.get(b.capitalAccount),{assets:1n,liabilities:0n,equity:1n})
 const corrupted=structuredClone(settled.next);corrupted.industrialInventory.set(b.reserveId,0);assert.throws(()=>validatePrototypeFinance(w,corrupted),/backing/)
})

test('established commodity bank scales lending with additional real capital and repays full quantities',()=>{
 const tiles=['host','saver','borrower'].map(id=>({id,legalOwnerId:'n',effectiveControllerId:'n',annualSocial:{government:{institutionTrust:.8}}}))
 const bank={id:'b',currencyId:'c',capitalAccount:'capital',reserveId:'reserve',originTileId:'host',kind:'commodity-savings-bank',formedYear:1,status:'active',deposit:null,loan:null,interestRate:0}
 const w={year:3,tiles,prototypeCommodityBanking:true,entities:{banks:[bank],currencies:[{id:'c',originTileId:'host',kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:1}]},annualChronicle:[]}
 const s={population:new Map(tiles.map(t=>[t.id,10])),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map([['capital',{assets:1n,liabilities:0n,equity:1n}]]),industrialInventory:new Map([['goods:host',5],['goods:saver',6],['goods:borrower',0],['reserve',1]])}
 const trades=[{donor:'host',recipient:'saver',food:10,goods:1},{donor:'borrower',recipient:'host',food:10,goods:1}]
 const plan=planPrototypeCommodityBanks(w,s,trades);w.year++;applyPrototypeCommodityBanks(w,plan);validatePrototypeFinance(w,plan.next)
 const b=w.entities.banks[0];assert.equal(b.capitalGoods,2);assert.equal(b.loan.goods,2);assert.equal(b.deposit.goods,2)
 assert.deepEqual(plan.next.accounts.get('capital'),{assets:4n,liabilities:2n,equity:2n})
 assert.equal([...plan.next.industrialInventory.values()].reduce((a,b)=>a+b,0),12)
 assert.ok(w.annualChronicle.some(e=>e.kind==='commodity-loan-issued'&&e.commodityUnits===2))
 const later=structuredClone(plan.next);later.industrialInventory.set('goods:borrower',4)
 const settlement=planPrototypeCommodityBanks(w,later,[]);w.year++;applyPrototypeCommodityBanks(w,settlement);validatePrototypeFinance(w,settlement.next)
 assert.equal(w.entities.banks[0].loan,null);assert.equal(w.entities.banks[0].deposit,null)
 assert.deepEqual(settlement.next.accounts.get('capital'),{assets:2n,liabilities:0n,equity:2n})
 assert.equal(settlement.next.industrialInventory.get('goods:saver'),6)
})

test('commodity savings bank uses recent real trade partners and retains one good in early economy',()=>{
 const tiles=['host','saver','borrower'].map(id=>({id,legalOwnerId:'n',effectiveControllerId:'n',annualSocial:{government:{institutionTrust:.8}}}))
 const w={year:4,tiles,prototypeCommodityBanking:true,prototypeCommunityTrade:true,entities:{currencies:[{id:'c',originTileId:'host',kind:'commodity-goods',unit:'existing-goods-item',status:'active',formedYear:2}]},commodityCirculation:['saver','borrower'].map(partnerId=>({tileId:'host',partnerId,direction:'receive',year:3,food:10})),annualChronicle:[]}
 const s={population:new Map(tiles.map(t=>[t.id,10])),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:host',2],['goods:saver',2],['goods:borrower',0]])}
 const plan=planPrototypeCommodityBanks(w,s,[]);assert.equal(plan.changed,true)
 w.year++;applyPrototypeCommodityBanks(w,plan);validatePrototypeFinance(w,plan.next)
 assert.equal(plan.next.industrialInventory.get('goods:host'),1);assert.equal(plan.next.industrialInventory.get('goods:saver'),1);assert.equal([...plan.next.industrialInventory.values()].reduce((a,b)=>a+b,0),4)
})
