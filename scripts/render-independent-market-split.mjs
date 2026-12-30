import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync(new URL('../evaluation/independent-market-04/result.json',import.meta.url),'utf8'));
const colors=['#3d825c','#426eaa','#ad783d','#9063a2'], goods=['食料','工業品','高級品'], agents=['政府','生産者','労働者','商人'];
const fmt=x=>x===null?'—':Math.abs(x)<.001&&x!==0?x.toExponential(2):x.toFixed(3);
function chart(title,names,values,min,max,log=false){
 const x=i=>46+i*6.4,y=v=>225-(v-min)/(max-min)*195;
 let svg='<svg viewBox="0 0 700 256" role="img" aria-label="'+title+'">';
 for(let i=0;i<=4;i++){const v=min+i*(max-min)/4;svg+='<line x1="46" x2="680" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#ddd"/><text x="39" y="'+(y(v)+4)+'" text-anchor="end">'+(log?'10^'+Math.round(v):v.toFixed(1))+'</text>';}
 for(const i of [0,24,49,74,99])svg+='<text x="'+x(i)+'" y="247" text-anchor="middle">'+(i+1)+'年</text>';
 for(let i=0;i<names.length;i++){
  let d='',open=false;
  for(let j=0;j<values.length;j++){let v=values[j][i];if(v===null){open=false;continue;}if(log)v=Math.log10(v);d+=(open?' L':' M')+x(j)+' '+y(v);open=true;}
  svg+='<path fill="none" stroke="'+colors[i]+'" stroke-width="2" d="'+d+'"/>';
 }
 return '<section><h2>'+title+'</h2>'+svg+'</svg><p>'+names.map((n,i)=>'<span style="color:'+colors[i]+'">● '+n+'</span>').join('　')+'</p></section>';
}
const logs=r.split.flatMap(a=>[...a.retail,...a.wholesale]).filter(x=>x!==null).map(Math.log10), low=Math.floor(Math.min(...logs)),high=Math.ceil(Math.max(...logs));
const profit=r.split.map(a=>a.merchantProfit), minProfit=Math.floor(Math.min(0,...profit)),maxProfit=Math.ceil(Math.max(0,...profit));
const row=a=>'<tr>'+[a.year,fmt(a.employment),...a.used.map(fmt),...a.wholesale.map(fmt),...a.retail.map(fmt),fmt(a.merchantProfit),...a.stock[3].map(fmt)].map(x=>'<td>'+x+'</td>').join('')+'</tr>';
console.log('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas 卸売・小売比較</title><style>body{font:15px/1.6 system-ui,sans-serif;background:#f5f5ef;margin:0;color:#25382c}main{max-width:950px;padding:18px;margin:auto}section{background:white;border:1px solid #ddd;border-radius:12px;padding:14px;margin:12px 0}svg{width:100%;height:auto;font-size:10px}h1{font-size:25px}h2{font-size:19px}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{padding:7px;border-bottom:1px solid #ddd;text-align:right}.scroll{overflow:auto}</style><main><h1>MARKET-04｜卸売・小売分離</h1><p>政府→配給、政府・生産者→卸売→商人→小売→労働者。人口18、余剰6、年賃金1、初期各30、100年。</p>'+chart('雇用：MARKET-03対照と分離',['対照','分離'],r.split.map((a,i)=>[r.control[i].employment,a.employment]),0,6)+chart('分離：現金残高',agents,r.split.map(a=>a.cash),0,120)+chart('分離：消費量',goods,r.split.map(a=>a.used),0,20)+chart('卸売価格（対数）',goods,r.split.map(a=>a.wholesale),low,high,true)+chart('小売価格（対数）',goods,r.split.map(a=>a.retail),low,high,true)+chart('商人の実現粗利',['実現粗利'],r.split.map(a=>[a.merchantProfit]),minProfit,maxProfit)+'<section><h2>代表年の取引指標</h2><div class="scroll"><table><thead><tr>'+['年','雇用','食料消費','工業消費','高級消費','卸食','卸工','卸高','小食','小工','小高','商人粗利','商人食在庫','商人工在庫','商人高在庫'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+[1,2,5,6,10,20,30,32,50,100].map(y=>row(r.split[y-1])).join('')+'</tbody></table></div></section><p>空欄は未約定。価格は別々に調整し、利益保証なし。6年目停止の対照より雇用が長く続くが、分離モデルも32年目に雇用0。均衡未達。</p></main></html>');
