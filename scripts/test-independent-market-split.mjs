import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../docs/market-single-tile.html',import.meta.url),'utf8').match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const simulate=vm.runInNewContext(src+'\nsimulate');
const start=performance.now(), EPS=1e-9, sum=a=>a.reduce((s,v)=>s+v,0);
const input={years:100,priceAlpha:.5,optimizeProduction:true};
const control=simulate(input),split=simulate({...input,splitMarket:true});
const tests=[split,simulate({...input,years:5,cash:0,splitMarket:true}),simulate({...input,years:5,supply:[0,0,0],splitMarket:true})];
for(const run of tests){
 assert(run.maxResidual<EPS);let prior=[0,0,0],cost=[0,0,0],produced=[0,0,0],used=[0,0,0],references=new Map();
 for(const a of run.annual){
  assert(a.plan.employment>=0&&a.plan.employment<=6+EPS&&Math.abs(a.plan.employment+a.plan.unemployed-6)<EPS);
  assert(Math.abs(a.wage-a.plan.employment)<EPS);assert(a.cash.every(v=>v>=-EPS)&&a.stock.flat().every(v=>v>=-EPS));
  let stage=0,profit=0;
  for(const t of run.logs.filter(l=>l.year===a.year)){
   const i=Number(t.phase[0]); assert(i>=stage);stage=i;
   assert(Math.abs(sum(t.sellers.map(s=>s.qty))-t.qty)<EPS);
   const key=t.phase+':'+t.g;assert(Math.abs(t.reference-(references.get(key)??1))<EPS*Math.max(1,t.reference));
   assert(Math.abs(t.nextReference-t.reference*t.ratio**.5)<EPS*Math.max(1,t.nextReference));references.set(key,t.nextReference);
   if(i===1)assert(t.b===0&&t.sellers.every(s=>s.agent===1));
   if(i===2){
    assert(t.b===3&&t.sellers.every(s=>s.agent===0||s.agent===1));
    if(t.qty>0){cost[t.g]=(cost[t.g]*prior[t.g]+t.price*t.qty)/(prior[t.g]+t.qty);prior[t.g]+=t.qty;}
   }
   if(i>=3){
    assert(t.b===2&&t.sellers.every(s=>s.agent===3));
    if(t.qty>0){assert(t.qty<=prior[t.g]+EPS);prior[t.g]-=t.qty;const p=t.qty*(t.price-cost[t.g]);assert(Math.abs(p-t.profit)<EPS);profit+=p;}
   }
  }
  assert(Math.abs(profit-a.merchantProfit)<EPS);
  for(let g=0;g<3;g++){
   assert(Math.abs(prior[g]-a.stock[3][g])<EPS);assert(Math.abs(cost[g]-a.merchantUnitCost[g])<EPS);
   produced[g]+=[16,10,8][g]+a.plan.output[g];used[g]+=a.used[g];
   assert(Math.abs(produced[g]-used[g]-sum(a.stock.map(s=>s[g])))<EPS);
  }
 }
}
assert(split.logs.some(t=>t.phase==='2 卸売'&&t.sellers.some(s=>s.agent===0)));
assert(split.logs.some(t=>t.phase==='2 卸売'&&t.sellers.some(s=>s.agent===1)));
assert(split.logs.some(t=>t.phase==='3 小売'&&t.qty>0));
assert(split.annual.some(a=>a.stock[3].some(s=>s>EPS)));
const summarize=(r,mode)=>r.annual.map(a=>({year:a.year,cash:a.cash,used:a.used,wage:a.wage,labor:a.plan.labor,employment:a.plan.employment,output:a.plan.output,stock:a.stock,merchantProfit:a.merchantProfit,sales:a.sales,retail:[0,1,2].map(g=>r.logs.find(t=>t.year===a.year&&t.phase===(mode?'3 小売':'2 生活購入')&&t.g===g)?.price??null),...(mode?{wholesale:[0,1,2].map(g=>r.logs.find(t=>t.year===a.year&&t.phase==='2 卸売'&&t.g===g)?.price??null),merchantUnitCost:a.merchantUnitCost}:{})}));
const result={input,control:summarize(control,false),split:summarize(split,true),maxResidual:Math.max(control.maxResidual,...tests.map(t=>t.maxResidual)),sampleLedger:split.logs.filter(t=>[1,2,5,10,20,50,100].includes(t.year))};
assert(performance.now()-start<2000);
console.log(JSON.stringify(result,null,2));
