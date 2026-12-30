import fs from 'node:fs';
import assert from 'node:assert/strict';
const input=JSON.parse(fs.readFileSync(new URL('../evaluation/independent-market/result.json',import.meta.url),'utf8'))[0];
const names=['政府','生産者','労働者','商人'], goods=['食料','工業品','高級品'], phases=['賃金','1 政府調達','2 生活購入','3 追加購入','4 商人仕入'];
const zeros=()=>[0,0,0,0], sum=a=>a.reduce((x,y)=>x+y,0);
let cash=[30,30,30,30], maxResidual=0, maxGoodsResidual=0;
const rows=[], transactions=[], annual=[];
function reconcile(a,b){const e=Math.abs(a-b);maxResidual=Math.max(e,maxResidual);assert(e<1e-9);}
const accumulated=Array(3).fill(0);
for(const y of input.annual){
 const start=[...cash], income=zeros(), expense=zeros(), purchases=zeros(), sales=zeros();
 for(const phase of phases){
  const startPhase=[...cash], inc=zeros(), out=zeros();
  function transfer(from,to,amount){
   assert(from!==to&&amount>=0&&Number.isFinite(amount));
   cash[from]-=amount;cash[to]+=amount;out[from]+=amount;inc[to]+=amount;
   assert(cash[from]>=-1e-9);
  }
  if(phase==='賃金')transfer(1,2,y.wage);
  for(const t of input.logs.filter(t=>t.year===y.year&&t.phase===phase)){
   reconcile(sum(t.sellers.map(s=>s.qty)),t.qty);
   assert(t.qty>=0&&t.qty<=t.demand+1e-9);
   for(const seller of t.sellers){
    assert(t.price!==null&&t.price>=0);
    const amount=t.price*seller.qty;
    transfer(t.b,seller.agent,amount);
    sales[seller.agent]+=amount;purchases[t.b]+=amount;
    transactions.push({year:y.year,phase,good:goods[t.g],seller:names[seller.agent],buyer:names[t.b],quantity:seller.qty,price:t.price,amount});
   }
  }
  const net=inc.map((v,i)=>v-out[i]);reconcile(sum(net),0);reconcile(sum(cash),120);
  for(let i=0;i<4;i++){income[i]+=inc[i];expense[i]+=out[i];reconcile(cash[i],startPhase[i]+net[i]);}
  rows.push({year:y.year,phase,income:inc,expense:out,net,cash:[...cash]});
 }
 for(let i=0;i<4;i++){reconcile(cash[i],y.cash[i]);reconcile(income[i]-expense[i],y.cashChange[i]);}
 for(let g=0;g<3;g++){
  accumulated[g]+=y.used[g];
  const err=Math.abs(sum(y.stock.map(s=>s[g]))+accumulated[g]-y.year*([16,10,8][g]+[9,12,15][g]));
  maxGoodsResidual=Math.max(maxGoodsResidual,err);assert(err<1e-9);
 }
 annual.push({year:y.year,start,end:[...cash],income,expense,sales,purchases,wage:y.wage,merchantProfit:y.merchantProfit});
}
for(let g=0;g<3;g++){assert(Math.abs(accumulated[g]-input.consumed[g])<1e-9);}
const result={agents:names,initial:[30,30,30,30],rows,transactions,annual,maxResidual,maxGoodsResidual};
if(!process.argv.includes('--html'))console.log(JSON.stringify(result,null,2));
else {
 const f=x=>(Math.abs(x)<1e-9?0:x).toFixed(3), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
 const table=(heads,rs)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const points=[{cash:result.initial},...rows], color=['#5267a4','#b15a21','#238059','#9560a1'], x=i=>50+i*64,y=n=>280-n*2.8;
 let svg='<svg viewBox="0 0 720 335" role="img" aria-label="各フェーズ終了時の現金残高">';
 for(let n=0;n<=90;n+=15)svg+='<line x1="50" x2="690" y1="'+y(n)+'" y2="'+y(n)+'" stroke="#ddd"/><text x="43" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text>';
 for(let i=0;i<points.length;i++){svg+='<text x="'+x(i)+'" y="303" text-anchor="middle">'+(i===0?'初期':(rows[i-1].year+'年-'+((i-1)%5)))+'</text>';}
 for(let a=0;a<4;a++){svg+='<polyline points="'+points.map((p,i)=>x(i)+','+y(p.cash[a])).join(' ')+'" fill="none" stroke="'+color[a]+'" stroke-width="3"/>';for(let i=0;i<points.length;i++)svg+='<circle cx="'+x(i)+'" cy="'+y(points[i].cash[a])+'" r="3" fill="'+color[a]+'"/>';}
 svg+='</svg>';
 console.log('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas MARKET-02a 通貨循環</title><style>body{font:15px/1.6 system-ui,sans-serif;background:#f5f5ef;color:#25382c;margin:0}main{max-width:980px;margin:auto;padding:18px}section{background:white;border:1px solid #dce3d9;padding:14px;margin:12px 0;border-radius:10px}table{border-collapse:collapse;width:100%}th,td{padding:8px;border-bottom:1px solid #ddd;text-align:right;white-space:nowrap}th:first-child,td:first-child{text-align:left}.scroll{overflow:auto}svg{width:100%;height:auto;font-size:11px}h1{font-size:25px}h2{font-size:19px}a{color:#236545}</style><main><h1>MARKET-02a｜通貨循環</h1><p>承認済み初回実験の取引台帳を再集計。既存モデル・指値は不変。</p><p><a href="market-single-tile.html">独立市場モデル</a></p><section><h2>現金残高の推移</h2>'+svg+'<p>'+names.map((n,i)=>'<span style="color:'+color[i]+'">● '+n+'</span>').join('　')+'</p><small>各年 0:賃金、1:政府調達、2:生活購入、3:追加購入、4:商人仕入。無料配給は現金移動なし。</small></section><section><h2>主体別・年間収支（通貨）</h2>'+table(['年','主体','期首','売上','購入費','賃金収支','純収支','期末'],annual.flatMap(a=>names.map((n,i)=>[a.year,n,f(a.start[i]),f(a.sales[i]),f(a.purchases[i]),f(i===1?-a.wage:i===2?a.wage:0),f(a.income[i]-a.expense[i]),f(a.end[i])])) )+'</section><section><h2>フェーズ別純収支（通貨）</h2>'+table(['年','フェーズ',...names],rows.map(r=>[r.year,r.phase,...r.net.map(f)]))+'</section><section><h2>成立した売買</h2>'+table(['年','フェーズ','財','売り手','買い手','数量','単価','代金'],transactions.map(t=>[t.year,t.phase,t.good,t.seller,t.buyer,f(t.quantity),f(t.price),f(t.amount)]))+'</section><p>各期現金総額120。最大現金残差 '+maxResidual.toExponential(3)+'、三財残差 '+maxGoodsResidual.toExponential(3)+'。商人実現粗利：1年目 '+f(annual[0].merchantProfit)+'、2年目 '+f(annual[1].merchantProfit)+'。生産者は賃金以外の費用・再投資・税を未モデル化しているため売上−賃金は現金純増であり、完全な会計利益ではない。</p></main></html>');
}
