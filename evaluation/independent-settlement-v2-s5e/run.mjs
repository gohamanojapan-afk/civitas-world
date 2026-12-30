import {stepSettlementYearWithReserve as legacy} from '../../engine/src/models/independent-settlement-v2.mjs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const cases=[['baseline',[4.5,4.5,4.5]],['scarce',[3,3,3]],['rich',[6,6,6]],['food-rich',[6,4.5,4.5]],['industry-rich',[4.5,6,4.5]],['luxury-rich',[4.5,4.5,6]],['food-poor',[3,4.5,4.5]],['industry-poor',[4.5,3,4.5]],['luxury-poor',[4.5,4.5,3]],['non-agricultural',[3,6,6]]];
const start=performance.now(),results=[];
const step=s=>legacy(s,{proportionalK:true,symmetricDemand:true});
for(const [id,R] of cases){
 let s={N:20,K:20,S:1,R,V:[20,20,20],migrationCandidates:0,cumulativeMigrants:0,migrationReserve:[0,0,0]};
 const rows=[{year:0,...s,production:null,births:0,starvationDeaths:0,migrants:0}];
 let maxPop=0,maxGoods=0,maxLabor=0,firstMigration=null;
 for(let year=1;year<=100;year++){
  if(performance.now()-start>2000)throw Error('budget exceeded');
  const y=step(s);
  const goods=Math.max(...y.goodsResidual.map((v,i)=>Math.abs(v)/Math.max(1,s.V[i]+s.migrationReserve[i],y.production[i],y.next.V[i]+y.next.migrationReserve[i])));
  assert.ok(goods<1e-10&&Math.abs(y.populationResidual)<1e-10*Math.max(1,s.N)&&Math.abs(y.budgetResidual)<1e-10*Math.max(1,s.N));
  assert.ok(y.next.S<=2&&y.births<=.04*s.N+1e-9&&y.next.migrationReserve.every(v=>v<=y.next.migrationCandidates+1e-9));
  assert.ok(y.next.cumulativeMigrants===s.cumulativeMigrants+y.migrants&&y.migrants%20===0);
  if(y.next.N>0)assert.deepEqual(y.homeDemand,[y.next.N,y.next.N,y.next.N]);
  if(s.N>0&&y.next.N>0)assert.deepEqual(y.homeForecast,[1.04*s.N,1.04*s.N,1.04*s.N]);
  if(y.migrants){assert.ok(y.homeDemand.every((d,i)=>y.next.V[i]>=d));assert.ok(Math.abs(y.next.K-y.consumed[1]*y.next.N/(y.next.N+y.migrants))<1e-10*Math.max(1,y.next.K));firstMigration??=year;}
  else assert.equal(y.next.K,y.consumed[1]);
  maxPop=Math.max(maxPop,Math.abs(y.populationResidual)); maxGoods=Math.max(maxGoods,goods); maxLabor=Math.max(maxLabor,Math.abs(y.budgetResidual));
  s=y.next;rows.push({year,...s,production:y.production,births:y.births,starvationDeaths:y.starvationDeaths,migrants:y.migrants,homeCovered:y.homeCovered});
 }
 results.push({id,R,rows,firstMigration,maxPop,maxGoods,maxLabor});
}
// Protected stock cannot enter ordinary consumption; withdrawal/candidate loss is conserved.
const fixture={N:60,K:60,S:1,R:[4.5,9,9],V:[60,60,60],migrationCandidates:20,cumulativeMigrants:0,migrationReserve:[20,20,20]};
const depart=step(fixture);assert.equal(depart.migrants,20);assert.deepEqual(depart.consumed,[60,60,60]);assert.equal(depart.births,1.2);
const loss=step({...fixture,V:[0,60,60]});assert.equal(loss.next.N,0);assert.deepEqual(loss.next.migrationReserve,[0,0,0]);assert.deepEqual(loss.released,[20,20,20]);assert.ok(loss.goodsResidual.every(v=>Math.abs(v)<1e-9));
const poor=step({...fixture,R:[0,0,0],migrationReserve:[0,0,0]});assert.equal(poor.migrants,0);
assert.deepEqual(step(fixture),depart);
const old=legacy(fixture);assert.equal(old.next.K,60);assert.ok(Math.abs(depart.next.K-60*depart.next.N/(depart.next.N+20))<1e-10);assert.deepEqual(depart.cargo,old.cargo);
const test={...fixture,K:120,V:[60,120,60],migrationCandidates:0,migrationReserve:[0,0,0]};
assert.deepEqual(step(test).homeForecast,[1.04*60,1.04*60,1.04*60]);
assert.deepEqual(legacy(test,{proportionalK:true}).homeForecast,[1.04*60,1.04*120,1.04*60]);
// Industrial/luxury-swapped resource pairs must mirror their production and population.
for(const [i,j] of [[4,5],[7,8]])for(let k=1;k<=100;k++){
 const a=results[i].rows[k],b=results[j].rows[k];
 for(const [x,y] of [[a.N,b.N],[a.S,b.S],[a.production[1],b.production[2]],[a.production[2],b.production[1]]])
  assert.ok(Math.abs(x-y)<=1e-10*Math.max(1,x,y));
}
console.log(JSON.stringify({results,elapsedMs:performance.now()-start}));
