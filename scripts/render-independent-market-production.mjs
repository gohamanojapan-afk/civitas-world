import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync(new URL('../evaluation/independent-market-03/result.json',import.meta.url),'utf8'));
const colors=['#3d825c','#426eaa','#ad783d','#9063a2'], goods=['食料','工業品','高級品'], agents=['政府','生産者','労働者','商人'];
const f=x=>Math.abs(x)<.001&&x!==0?x.toExponential(2):x.toFixed(3);
function chart(title,names,values,max){
 const x=i=>46+i*6.4,y=v=>225-v/max*195;
 let svg='<svg viewBox="0 0 700 256" role="img" aria-label="'+title+'">';
 for(let i=0;i<=4;i++){const v=i*max/4;svg+='<line x1="46" x2="680" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#ddd"/><text x="39" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';}
 for(const i of [0,24,49,74,99])svg+='<text x="'+x(i)+'" y="247" text-anchor="middle">'+(i+1)+'年</text>';
 for(let i=0;i<names.length;i++)svg+='<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2" points="'+values.map((v,j)=>x(j)+','+y(v[i])).join(' ')+'"/>';
 return '<section><h2>'+title+'</h2>'+svg+'</svg><p>'+names.map((n,i)=>'<span style="color:'+colors[i]+'">● '+n+'</span>').join('　')+'</p></section>';
}
const row=a=>'<tr>'+[a.year,...a.plan.labor.map(f),f(a.plan.unemployed),...a.plan.output.map(f),...a.used.map(f)].map(x=>'<td>'+x+'</td>').join('')+'</tr>';
console.log('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas 生産調整比較</title><style>body{font:15px/1.6 system-ui,sans-serif;background:#f5f5ef;margin:0;color:#25382c}main{max-width:950px;padding:18px;margin:auto}section{background:white;border:1px solid #ddd;border-radius:12px;padding:14px;margin:12px 0}svg{width:100%;height:auto;font-size:10px}h1{font-size:25px}h2{font-size:19px}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{padding:7px;border-bottom:1px solid #ddd;text-align:right}.scroll{overflow:auto}</style><main><h1>MARKET-03｜利益最大化と雇用</h1><p>100年・人口18・余剰労働6・1人年賃金1。前年販売量−在庫を生産上限とし、期待利益の高い財から雇用。</p>'+chart('余剰労働人口の配分',[...goods,'未雇用'],r.adaptive.map(a=>[...a.plan.labor,a.plan.unemployed]),6)+chart('民間生産量',goods,r.adaptive.map(a=>a.plan.output),15)+chart('消費量（調整あり）',goods,r.adaptive.map(a=>a.used),20)+chart('消費量（固定生産対照）',goods,r.control.map(a=>a.used),20)+chart('現金残高（調整あり）',agents,r.adaptive.map(a=>a.cash),120)+'<section><h2>代表年</h2><div class="scroll"><table><thead><tr>'+['年','食料労働','工業労働','高級労働','未雇用','食料生産','工業生産','高級生産','食料消費','工業消費','高級消費'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+[1,2,3,4,5,6,10,20,50,100].map(y=>row(r.adaptive[y-1])).join('')+'</tbody></table></div></section><p>実測：6年目から民間雇用0、以降再開せず。販売量ゼロが需要ゼロとして予測され、価格と雇用の回復経路がなくなる。政府基礎生産は継続。正式採用保留。</p></main></html>');
