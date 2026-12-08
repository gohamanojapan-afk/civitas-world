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
