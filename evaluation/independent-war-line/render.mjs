import {readFileSync} from 'node:fs'
const r=JSON.parse(readFileSync(new URL('./result.json',import.meta.url)))
const data=r.rows.map(x=>[x.a,x.outcome,x.endDay,x.combatDays,x.A.loss,x.D.loss,x.A.arrived,x.D.arrived,x.A.arrivedLossPct,x.D.arrivedLossPct])
const table=data.map(x=>'<tr>'+x.map((v,i)=>'<td>'+ (i===1?(v==='A'?'攻撃':v==='D'?'防衛':'未決'):i===0?v.toFixed(2):i===6||i===7?v:v.toFixed(3))+'</td>').join('')+'</tr>').join('\n')
const page=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas — 直線22部隊</title>
<style>body{font:16px/1.65 system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;color:#17222e}h1{line-height:1.2}figure{margin:1.5rem 0}canvas{width:100%;height:auto;border:1px solid #ddd}figcaption{font-weight:600}.table{overflow:auto}table{border-collapse:collapse;font-variant-numeric:tabular-nums;white-space:nowrap}th,td{padding:.35rem .6rem;border-bottom:1px solid #ddd;text-align:right}th{background:#eef2f6}a{color:#1550a0}</style></head>
<body><h1>Civitas — 直線22部隊の独立実験</h1>
<p>仮想ゲーム内の決定論的41条件。k=0.1、SM=q=0.5、4ゲーム日/タイル。既存warJourneyの再利用。攻撃側26勝、防衛側15勝、未決0。条件分布に依存する集計であり確率推定ではない。</p>
<p>本隊を含む初期値：攻撃側100×a、防衛側100。a=1.00〜3.00、0.05刻み。攻撃本隊の到着が開戦日（宣戦から4日）。全て抽象ゲーム単位。実世界への適用なし。</p>
<figure><figcaption>勝敗（条件ごと）</figcaption><canvas id="wins" width="900" height="200" aria-label="各条件の勝敗"></canvas></figure>
<figure><figcaption>終結までの日数（宣戦から／開戦から）</figcaption><canvas id="time" width="900" height="280" aria-label="終結日数"></canvas></figure>
<figure><figcaption>両側の総損失（ゲーム人口単位）</figcaption><canvas id="loss" width="900" height="280" aria-label="総損失"></canvas></figure>
<figure><figcaption>終結までの到着部隊数（本隊を含む）</figcaption><canvas id="arrival" width="900" height="280" aria-label="到着部隊数"></canvas></figure>
<h2>全41条件</h2><div class="table"><table><thead><tr>${['a','勝者','終結日','戦闘日数','攻撃損失','防衛損失','攻撃到着','防衛到着','攻撃到着損失率%','防衛到着損失率%'].map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${table}</tbody></table></div>
<p><a href="https://github.com/gohamanojapan-afk/civitas-world/tree/main/evaluation/independent-war-line">条件・全個別部隊データ・再現コード</a> · <a href="independent-war-interval.html">既存独立WAR研究</a></p>
<script>
const d=${JSON.stringify(data)};
const colors=['#b34d37','#235ba6'];
function chart(id,cols,labels,max,ticks){
 const c=document.getElementById(id),g=c.getContext('2d'),L=55,R=20,T=38,B=40,w=c.width-L-R,h=c.height-T-B;
 const x=i=>L+i*w/40,y=v=>T+h*(1-v/max);
 g.font='14px system-ui';g.fillStyle='#17222e';
 ticks.forEach(v=>{g.strokeStyle='#e1e6ea';g.beginPath();g.moveTo(L,y(v));g.lineTo(L+w,y(v));g.stroke();g.fillStyle='#17222e';g.textAlign='right';g.fillText(v,L-7,y(v)+5)});
 for(let i=0;i<=40;i+=10){g.textAlign='center';g.fillText(d[i][0].toFixed(2),x(i),c.height-12)}
 g.textAlign='left';cols.forEach((col,j)=>{g.strokeStyle=colors[j];g.fillStyle=colors[j];g.fillRect(L+j*260,10,16,4);g.fillText(labels[j],L+22+j*260,17);g.lineWidth=2.5;g.beginPath();d.forEach((r,i)=>{let v=r[col];if(i===0)g.moveTo(x(i),y(v));else g.lineTo(x(i),y(v))});g.stroke()})
}
const c=document.getElementById('wins'),g=c.getContext('2d'),w=(c.width-75)/41;
g.font='15px system-ui';g.fillStyle=colors[0];g.fillText('攻撃側勝利',55,25);g.fillStyle=colors[1];g.fillText('防衛側勝利',190,25);
d.forEach((r,i)=>{g.fillStyle=r[1]==='A'?colors[0]:r[1]==='D'?colors[1]:'#888';g.fillRect(55+i*w,50,w-2,100);if(i%10===0){g.fillStyle='#17222e';g.fillText(r[0].toFixed(2),55+i*w-10,175)}});
chart('time',[2,3],['宣戦から','開戦から'],12,[0,4,8,12]);
chart('loss',[4,5],['攻撃側','防衛側'],100,[0,25,50,75,100]);
chart('arrival',[6,7],['攻撃側','防衛側'],11,[0,2,4,6,8,11]);
</script></body></html>
`
process.stdout.write(page)
