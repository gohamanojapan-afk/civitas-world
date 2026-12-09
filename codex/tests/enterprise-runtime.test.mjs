import test from 'node:test';import assert from 'node:assert/strict';
import {applyPrototypeEnterprises,validatePrototypeEnterprises} from '../../controller/prototype-enterprises.mjs';
const fixture=()=>({year:2,tiles:[{id:'t',regionId:'r'}],entities:{industries:[{id:'i',tileId:'t',annualBatches:5,status:'active'}]},annualChronicle:[]});
const stock=()=>({accounts:new Map([['capital',{assets:100n,liabilities:0n,equity:100n}]]),industrialInventory:new Map([['goods:t',10]])});
const form={id:'form',kind:'form',approved:true,industryId:'i',firmId:'f',accountId:'capital',demandRef:'d',skillsRef:'s',institutionPermits:true,revenue:20,materials:5,wages:5,other:1,depreciation:1};
test('existing enterprise capital and operating rights do not duplicate production or assets',()=>{
 const w=fixture(),s=stock(),before=structuredClone(s);
 applyPrototypeEnterprises(w,s,[form]);const f=w.entities.firms[0];
 assert.equal(f.annualBatches,5);assert.equal(f.expectedProfit,8);assert.equal(f.ownsIndustryAssets,false);assert.deepEqual(s,before);
 validatePrototypeEnterprises(JSON.parse(JSON.stringify(w)),s);
 assert.throws(()=>applyPrototypeEnterprises(w,s,[{...form,id:'next',firmId:'other'}]),/formation requires/);
 w.year++;w.entities.industries[0].annualBatches=0;applyPrototypeEnterprises(w,s);assert.equal(f.status,'dormant');
 assert.equal(w.annualChronicle.at(-1).kind,'firm-distress');
 w.year++;w.entities.industries[0].annualBatches=2;applyPrototypeEnterprises(w,s);assert.equal(f.status,'active');assert.equal(f.id,'f');assert.equal(w.annualChronicle.at(-1).kind,'firm-recovered');
 assert.deepEqual(s,before);
});
test('unsupported capital, forecast or consent cannot create enterprises',()=>{
 for(const x of [{...form,accountId:'missing'},{...form,revenue:0},{...form,approved:false},{...form,institutionPermits:false}]){
  const w=fixture();assert.throws(()=>applyPrototypeEnterprises(w,stock(),[x]));assert.equal((w.entities.firms??[]).length,0)
 }
});
test('actual negative equity records distress separately from production stoppage',()=>{
 const w=fixture(),s=stock();applyPrototypeEnterprises(w,s,[form]);w.year++;
 s.accounts.set('capital',{assets:0n,liabilities:10n,equity:-10n});
 applyPrototypeEnterprises(w,s);const f=w.entities.firms[0];assert.equal(f.operatingCondition.insolvent,true);assert.equal(f.operatingCondition.productionStopped,false);assert.equal(f.status,'active');assert.equal(w.annualChronicle.at(-1).automaticLiquidation,false);
});

test('firm and bank cannot assign the same capital; firm debt contributes to equity',()=>{
 const w=fixture(),s=stock();w.entities.banks=[{capitalAccount:'capital'}];
 assert.throws(()=>applyPrototypeEnterprises(w,s,[form]),/formation requires/);
 w.entities.banks=[];applyPrototypeEnterprises(w,s,[form]);w.year++;
 w.entities.creditPairs=[{borrowerId:'f',bankAccount:'bank',borrowerAccount:'borrower'}];
 s.accounts.set('borrower',{assets:0n,liabilities:110n,equity:-110n});
 applyPrototypeEnterprises(w,s);assert.equal(w.entities.firms[0].operatingCondition.insolvent,true);
 validatePrototypeEnterprises(w,s);
});

import {planPrototypeCommunityEnterprises} from '../../controller/prototype-enterprises.mjs'
import {ConservationLedger} from '../../engine/src/engine/conservation.mjs'
test('community firm is funded by real earmarked goods and preserves physical stock',()=>{
 const w=fixture(),t=w.tiles[0];w.prototypeCommunityEnterprise=true;t.legalOwnerId='n';t.effectiveControllerId='n';t.annualSocial={government:{institutionTrust:.8}}
 w.entities.industries[0].recipeId='recipe';w.entities.institutions=[{id:'community:t',tileId:'t',kind:'prototype-community'}]
 const s={population:new Map([['t',10]]),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:t',3]])}
 const result=[{id:'recipe',batches:1}],exchanges=[{donor:'other',recipient:'t',food:100,goods:1}]
 const plan=planPrototypeCommunityEnterprises(w,s,result,exchanges)
 assert.equal(plan.requests.length,1);assert.equal(plan.next.industrialInventory.get('goods:t'),2)
 const req=plan.requests[0];assert.equal(plan.next.industrialInventory.get(req.capitalReserveId),1);assert.equal(plan.next.accounts.get(req.accountId).equity,1n)
 assert.equal(s.industrialInventory.get('goods:t'),3);assert.equal(s.accounts.size,0)
 const ledger=new ConservationLedger(s);ledger.commit('fund',plan.operations);assert.deepEqual(ledger.snapshot(),plan.next)
 assert.deepEqual(ConservationLedger.restore(structuredClone(ledger.checkpoint())).snapshot(),plan.next)
 w.year++;applyPrototypeEnterprises(w,plan.next,plan.requests);validatePrototypeEnterprises(w,plan.next)
 assert.equal(w.entities.firms[0].communityOwnerId,'community:t');assert.equal(w.entities.firms[0].expectedProfit,25)
 assert.equal(planPrototypeCommunityEnterprises(w,plan.next,result,exchanges).requests.length,0)
 const bad=structuredClone(plan.next);bad.industrialInventory.set(req.capitalReserveId,0);assert.throws(()=>validatePrototypeEnterprises(w,bad),/in-kind/)
})

test('existing community firm accumulates additional real goods as retained equity',()=>{
 const w=fixture(),t=w.tiles[0];w.prototypeCommunityEnterprise=true;t.legalOwnerId='n';t.effectiveControllerId='n';t.annualSocial={government:{institutionTrust:.8}}
 w.entities.industries[0].recipeId='recipe';w.entities.institutions=[{id:'community:t',tileId:'t',kind:'prototype-community'}]
 const s={population:new Map([['t',10]]),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:t',6]])}
 const result=[{id:'recipe',batches:1}],exchanges=[{donor:'other',recipient:'t',food:100,goods:1}]
 const first=planPrototypeCommunityEnterprises(w,s,result,exchanges);w.year++;applyPrototypeEnterprises(w,first.next,first.requests)
 const f=w.entities.firms[0],next=planPrototypeCommunityEnterprises(w,first.next,result,exchanges)
 assert.equal(next.requests.length,0);assert.equal(next.next.industrialInventory.get(f.capitalReserveId),2)
 assert.equal(next.next.accounts.get(f.accountId).equity,2n);assert.equal(next.next.industrialInventory.get('goods:t'),4)
 w.year++;applyPrototypeEnterprises(w,next.next);validatePrototypeEnterprises(w,next.next)
 assert.equal(f.capitalGoods,2);assert.equal(w.annualChronicle.at(-1).kind,'firm-capital-expanded')
})

test('intermittent actual market receipts permit productive enterprise without same-year sale',()=>{
 const w=fixture(),t=w.tiles[0];w.prototypeCommunityEnterprise=true;w.prototypeCommunityTrade=true;t.legalOwnerId='n';t.effectiveControllerId='n';t.annualSocial={government:{institutionTrust:.8}}
 w.entities.industries[0].recipeId='recipe';w.entities.institutions=[{id:'community:t',tileId:'t',kind:'prototype-community'}]
 w.commodityCirculation=[{tileId:'t',partnerId:'other',direction:'spend',year:w.year-1,food:100}]
 const s={population:new Map([['t',10]]),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['goods:t',2]])}
 const result=[{id:'recipe',batches:1}],plan=planPrototypeCommunityEnterprises(w,s,result,[])
 assert.equal(plan.requests.length,1);assert.equal(plan.next.industrialInventory.get('goods:t'),1)
 w.year+=5;assert.equal(planPrototypeCommunityEnterprises(w,s,result,[]).requests.length,0)
})
