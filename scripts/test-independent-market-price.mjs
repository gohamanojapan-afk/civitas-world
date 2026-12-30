import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=fs.readFileSync(new URL('../docs/market-single-tile.html',import.meta.url),'utf8').match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const simulate=vm.runInNewContext(src+'\nsimulate');
const start=performance.now();
const input={years:100};
const control=simulate(input), adaptive=simulate({...input,priceAlpha:.5});
const frozen=JSON.parse(fs.readFileSync(new URL('../evaluation/independent-market/result.json',import.meta.url),'utf8'))[0];
assert.equal(JSON.stringify(simulate()),JSON.stringify(Object.fromEntries(Object.entries(frozen).filter(([k])=>k!=='input'))));
assert.equal(JSON.stringify(simulate({years:1}).annual),JSON.stringify(simulate({years:1,priceAlpha:.5}).annual));
for(const run of [control,adaptive,simulate({years:5,cash:0,priceAlpha:.5}),simulate({years:5,supply:[0,0,0],priceAlpha:.5})]){
 assert(run.maxResidual<1e-9);assert(run.annual.every(a=>a.cash.every(x=>x>=-1e-9)&&a.stock.flat().every(x=>x>=-1e-9)));
 assert(run.logs.every(l=>l.qty>=0&&l.profit>=-1e-9));
}
for(const l of adaptive.logs){assert(Number.isFinite(l.nextReference)&&l.nextReference>0);assert(Math.abs(l.nextReference-l.reference*l.ratio**.5)<1e-9);}
const summarize=r=>r.annual.map(a=>({year:a.year,cash:a.cash,used:a.used,wage:a.wage,stock:a.stock,merchantProfit:a.merchantProfit,lifePrices:[0,1,2].map(g=>r.logs.find(l=>l.year===a.year&&l.phase==='2 生活購入'&&l.g===g)?.price??null)}));
const result={input,priceAlpha:.5,control:summarize(control),adaptive:summarize(adaptive),maxResidual:Math.max(control.maxResidual,adaptive.maxResidual),adaptiveQuotes:adaptive.logs.filter(l=>[1,2,5,10,20,50,100].includes(l.year))};
assert(performance.now()-start<2000);
console.log(JSON.stringify(result,null,2));
