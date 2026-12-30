import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync(new URL('../evaluation/independent-market-02b/result.json',import.meta.url),'utf8'));
const color=['#5267a4','#b15a21','#238059','#9560a1'],names=['政府','生産者','労働者','商人'],goods=['食料','工業品','高級品'];
const f=x=>x===null?' — ':Math.abs(x)<.001&&x!==0?x.toExponential(2):x.toFixed(3);
function chart(title,series,max){
 const x=i=>46+i*6.4,y=v=>220-v/max*190;
 let svg='<svg viewBox="0 0 700 252" role="img" aria-label="'+title+'">';
 for(let i=0;i<=4;i++){let v=i*max/4;svg+='<line x1="46" x2="680" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#ddd"/><text x="39" y="'+(y(v)+4)+'" text-anchor="end">'+f(v)+'</text>'}
 for(const i of [0,24,49,74,99])svg+='<text x="'+x(i)+'" y="240" text-anchor="middle">'+(i+1)+'年</text>';
 for(const [i,s] of series.entries())svg+='<polyline fill="none" stroke="'+color[i]+'" stroke-width="2" points="'+s.data.map((v,j)=>x(j)+','+y(v??0)).join(' ')+'"/>';
 return '<section><h2>'+title+'</h2>'+svg+'</svg><p>'+series.map((s,i)=>'<span style="color:'+color[i]+'">● '+s.name+'</span>').join('　')+'</p></section>';
}
const cash=(run,title)=>chart(title,names.map((name,i)=>({name,data:run.map(a=>a.cash[i])})),120);
const prices=chart('調整あり：生活購入の約定価格',goods.map((name,i)=>({name,data:r.adaptive.map(a=>a.lifePrices[i])})),1.5);
const pay=chart('実支給賃金総額', [{name:'調整あり',data:r.adaptive.map(a=>a.wage)},{name:'固定価格対照',data:r.control.map(a=>a.wage)}],6);
const row=(run,label)=>[1,2,5,10,20,50,100].map(y=>{const a=run[y-1];return '<tr>'+[label,y,...a.cash.map(f),f(a.wage),...a.used.map(f)].map(x=>'<td>'+x+'</td>').join('')+'</tr>'}).join('');
console.log('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas 市場価格調整比較</title><style>body{font:15px/1.6 system-ui,sans-serif;background:#f5f5ef;margin:0;color:#25382c}main{max-width:950px;padding:18px;margin:auto}section{background:white;border:1px solid #ddd;border-radius:12px;padding:14px;margin:12px 0}svg{width:100%;height:auto;font-size:10px}h1{font-size:25px}h2{font-size:19px}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{padding:7px;border-bottom:1px solid #ddd;text-align:right}.scroll{overflow:auto}</style><main><h1>MARKET-02b｜価格調整比較</h1><p>100年・人口18・賃金設定6・生産固定・初期通貨120。α=0.5。従来モデルと価格調整のみを比較。</p>'+cash(r.control,'固定価格対照：現金残高')+cash(r.adaptive,'調整あり：現金残高')+prices+pay+'<section><h2>代表年の結果</h2><div class="scroll"><table><thead><tr>'+['条件','年','政府現金','生産者現金','労働者現金','商人現金','実支給賃金','食料消費','工業消費','高級消費'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+row(r.control,'対照')+row(r.adaptive,'調整')+'</tbody></table></div></section><p>契約賃金6は据置だが、旧モデルの現金制約により実支給額は減少する。価格調整だけでは固定生産のもとで定常化しない。未約定価格は欠損（表・グラフの比較対象は標準ケースの生活購入）。</p></main></html>');
