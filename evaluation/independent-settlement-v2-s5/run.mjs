import {stepSettlementYearWithMigration as step,boundHappiness} from '../../engine/src/models/independent-settlement-v2.mjs';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const scenarios=[
 ['baseline',[4.5,4.5,4.5]],['scarce',[3,3,3]],['rich',[6,6,6]],
 ['food-rich',[6,4.5,4.5]],['industry-rich',[4.5,6,4.5]],['luxury-rich',[4.5,4.5,6]],
 ['food-poor',[3,4.5,4.5]],['industry-poor',[4.5,3,4.5]],['luxury-poor',[4.5,4.5,3]],['non-agricultural',[3,6,6]]
];
const boundedHappiness=process.argv.includes('--saturated');
const start=performance.now();
const results=[];
for(const [id,R] of scenarios){
 let state={N:20,K:20,S:1,R:[...R],V:[20,20,20],migrationCandidates:0,cumulativeMigrants:0};
 let failure=null,extinctionYear=null,maxPopulationResidual=0,maxRelativeGoodsResidual=0;
 const rows=[{year:0,N:20,K:20,S:1,V:[20,20,20],production:null,candidates:0,cumulativeMigrants:0,migrants:0,births:0,starvationDeaths:0,naturalDeaths:0}];
 for(let year=1;year<=100;year++){
   if(performance.now()-start>2000)throw Error('experiment budget exceeded');
   let y;
   try{y=step(state,{boundedHappiness});}catch(e){failure={year,message:e.message};break;}
   const pop=Math.abs(y.populationResidual);
   const relative=Math.max(...y.goodsResidual.map((v,i)=>Math.abs(v)/Math.max(1,state.V[i],y.production[i],y.next.V[i],y.cargo[i])));
   if(!Number.isFinite(pop)||!Number.isFinite(relative)||pop>1e-9*Math.max(1,state.N)||relative>1e-10){failure={year,message:'ledger invariant failure',pop,relative};break;}
   maxPopulationResidual=Math.max(maxPopulationResidual,pop);
   maxRelativeGoodsResidual=Math.max(maxRelativeGoodsResidual,relative);
   state=y.next;
   assert.ok([state.N,state.K,state.S,...state.V,...y.production,state.migrationCandidates,state.cumulativeMigrants].every(v=>Number.isFinite(v)&&v>=0));
   if(state.N===0&&extinctionYear===null)extinctionYear=year;
   rows.push({year,N:state.N,K:state.K,S:state.S,V:state.V,production:y.production,candidates:state.migrationCandidates,cumulativeMigrants:state.cumulativeMigrants,migrants:y.migrants,births:y.births,starvationDeaths:y.starvationDeaths,naturalDeaths:y.naturalDeaths});
 }
 results.push({id,R,rows,failure,extinctionYear,maxPopulationResidual,maxRelativeGoodsResidual});
}
if(process.argv.includes('--verify')){
 assert.equal(results.length,10);
 assert.equal(results[1].failure,null);
 assert.equal(results[1].rows.length,101);
 assert.ok(results[1].rows.every(r=>r.N===20&&r.K===20&&r.S===1&&r.cumulativeMigrants===0));
 if(boundedHappiness){
  assert.deepEqual([0,.5,1].map(boundHappiness),[0,.5,1]);
  assert.ok(boundHappiness(2)>1&&boundHappiness(2)<2&&boundHappiness(100)<=2);
  assert.ok(results.every(r=>r.failure===null&&r.rows.length===101&&r.rows.every(x=>x.S>=0&&x.S<=2)));
 }else{
  assert.deepEqual(results.map(r=>r.failure?.year??null),[20,null,18,20,19,19,20,21,21,18]);
  assert.ok(results.every(r=>r.maxPopulationResidual===0&&r.maxRelativeGoodsResidual===0&&r.rows.every(x=>x.cumulativeMigrants===0)));
 }
}
console.log(JSON.stringify({years:100,boundedHappiness,results,elapsedMs:performance.now()-start}));
