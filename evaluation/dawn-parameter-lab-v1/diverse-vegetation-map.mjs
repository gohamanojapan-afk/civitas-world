import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const source=readFileSync('docs/wet-history/index.html','utf8');
const geometry=JSON.parse(source.match(/const data=(\[.*?\]);const \$=/s)[1]);
const result=JSON.parse(readFileSync(process.argv[2]??'diverse.json','utf8'));
const years=result.normal.length;
if(geometry.length!==457||new Set(geometry.map(t=>t.id)).size!==457||!years||result.wet.length!==years)throw Error('geometry or years');
const maps=['normal','wet'].map(a=>result[a].map((y,i)=>{if(y.year!==i+1||y.tiles.length!==457||new Set(y.tiles.map(t=>t.id)).size!==457)throw Error('tile count');return new Map(y.tiles.map(t=>[t.id,t.cover]));}));
const data=geometry.map(({id,lat,lon,ring})=>({id,lat,lon,ring,values:maps.map(a=>a.map(m=>{const c=m.get(id);if(!c||c.length!==5||!c.every(v=>Number.isFinite(v)&&v>=0)||c.reduce((s,v)=>s+v,0)>1+1e-12)throw Error('cover');return c.map(v=>100*v);} ))}));
const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas 植物群の競争</title><style>body{font:16px system-ui;background:#101923;color:#e8eef4;margin:16px}main{max-width:1000px;margin:auto}select{font:inherit;padding:8px;background:#243447;color:white}svg{width:100%;background:#172534;border-radius:8px}p{line-height:1.6}</style><main><h1>植物群の競争</h1><p>457タイル・成長係数修正済み・種子バンクと休眠あり。暫定形質による感度実験。色は優占植物、濃さは合計被覆率。被覆率1%未満は裸地優勢として表示。</p><label>年 <select id="year">${Array.from({length:years},(_,i)=>'<option value="'+i+'"'+(i===years-1?' selected':'')+'>'+(i+1)+'年目</option>').join('')}</select></label> <label>気候 <select id="arm"><option value="0">通常</option><option value="1">湿潤期経験</option></select></label><p id="legend"></p><svg id="map" viewBox="0 0 800 380"></svg><p id="detail">タイルをタップ</p></main><script>
const data=${JSON.stringify(data)};
const $=id=>document.getElementById(id),names=['一年生草本','多年生草本','砂漠低木','河畔樹木','多肉植物'],colors=['#91b64b','#509e57','#bc9957','#267f69','#639da5'];
const pts=data.flatMap(t=>t.ring),xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0])),ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1])),c=Math.cos((ymin+ymax)/2*Math.PI/180),scale=Math.min(760/((xmax-xmin)*c),340/(ymax-ymin)),xy=p=>[20+(p[0]-xmin)*c*scale,20+(ymax-p[1])*scale];
names.forEach((n,i)=>{const span=document.createElement('span');span.style.color=colors[i];span.textContent='■ '+n+'　';$('legend').append(span);});
function draw(){const a=+$('arm').value,y=+$('year').value;$('map').replaceChildren();for(const t of data){const v=t.values[a][y],sum=v.reduce((s,x)=>s+x,0),j=v.indexOf(Math.max(...v)),p=document.createElementNS('http://www.w3.org/2000/svg','polygon');p.setAttribute('points',t.ring.map(xy).map(x=>x.join(',')).join(' '));p.setAttribute('fill',sum<1?'#8a8175':colors[j]);p.setAttribute('fill-opacity',sum<1?.25:.2+.8*Math.sqrt(sum/100));p.setAttribute('stroke','#75899a');p.setAttribute('stroke-width','.4');p.addEventListener('click',()=>{$('detail').textContent=t.id+' | 合計 '+sum.toFixed(3)+'% | '+names.map((n,i)=>n+' '+v[i].toFixed(3)+'%').join(' | ');});$('map').append(p);}}
for(const id of ['year','arm'])$(id).addEventListener('change',draw);draw();
</script></html>`;
new Function(html.match(/<script>(.*)<\/script>/s)[1]);mkdirSync('docs/vegetation-diverse',{recursive:true});writeFileSync('docs/vegetation-diverse/index.html',html);
console.log('Validated 457 tiles, '+years+' years, five guilds');
