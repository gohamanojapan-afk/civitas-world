import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../docs/market-single-tile.html',import.meta.url),'utf8').match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const {simulate,allocateMarketProduction}=vm.runInNewContext(src+'\n({simulate,allocateMarketProduction})');
const start=performance.now(),EPS=1e-9;
const equal=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const plan=allocateMarketProduction({sales:[10,20,10],stock:[0,0,0],price:[1,1,.1],productivity:[2,4,2],cash:6});
equal(plan.labor,[1,5,0]);assert.equal(plan.wage,6);
const limited=allocateMarketProduction({sales:[0,20,0],stock:[0,12,0],price:[1,1,1],productivity:[2,4,2],cash:1});equal(limited.labor,[0,1,0]);
const input={years:100,priceAlpha:.5};
const before=simulate(input),after=simulate({...input,optimizeProduction:true});
const tests=[after,simulate({years:5,priceAlpha:.5,optimizeProduction:true,cash:0}),simulate({years:5,priceAlpha:.5,optimizeProduction:true,supply:[0,0,0]})];
for(const run of tests){
 assert(run.maxResidual<EPS);let expected=[0,0,0],used=[0,0,0];
 for(const a of run.annual){
  const p=a.plan;assert(p.employment>=0&&p.employment<=6+EPS&&Math.abs(p.unemployed+p.employment-6)<EPS);
  assert(Math.abs(a.wage-p.employment)<EPS);
  assert(a.cash.every(v=>v>=-EPS)&&a.stock.flat().every(v=>v>=-EPS));
  for(let g=0;g<3;g++){
   assert(p.output[g]>=0&&p.output[g]<=p.need[g]+EPS&&p.labor[g]>=0);
   if(p.margin[g]<=0)assert.equal(p.labor[g],0);
   expected[g]+=[16,10,8][g]+p.output[g];used[g]+=a.used[g];
   assert(Math.abs(expected[g]-used[g]-a.stock.reduce((s,v)=>s+v[g],0))<EPS);
  }
 }
 assert(run.logs.every(t=>t.profit>=-EPS));
}
equal(before.annual[0].cash,after.annual[0].cash);equal(before.annual[0].used,after.annual[0].used);
const summarize=r=>r.annual.map(a=>({year:a.year,cash:a.cash,used:a.used,wage:a.wage,stock:a.stock,merchantProfit:a.merchantProfit,prices:[0,1,2].map(g=>r.logs.find(l=>l.year===a.year&&l.phase==='2 生活購入'&&l.g===g)?.price??null),...(a.plan?{plan:a.plan,forecast:a.forecast,forecastPrice:a.forecastPrice,sales:a.sales,revenue:a.revenue}:{})}));
const result={input,control:summarize(before),adaptive:summarize(after),maxResidual:Math.max(before.maxResidual,...tests.map(t=>t.maxResidual))};
assert(performance.now()-start<2000);
console.log(JSON.stringify(result,null,2));
