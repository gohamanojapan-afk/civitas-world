// Run against a static server rooted at the repository.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const url=process.env.CIVITAS_LAB_URL??'http://127.0.0.1:8000/prototype/economics-lab.html'
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})})
try{
 for(const viewport of [{width:1200,height:900},{width:390,height:844}]){
  const p=await b.newPage({viewport,acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText))
  await p.goto(url);
  const ready=async()=>{try{await p.waitForFunction(()=>/^(完了|エラー)/.test(document.getElementById('status').textContent))}catch(e){throw new Error('Lab did not initialize: '+await p.locator('#status').innerText()+'; '+errors.join('; '),{cause:e})}assert.match(await p.locator('#status').innerText(),/^完了/)};await ready()
  assert.equal(await p.locator('#rows tr').count(),6);assert.match(await p.locator('#allocation').innerText(),/212人.*88人.*0人/)
  await p.selectOption('#experiment','trade');await p.waitForFunction(()=>document.getElementById('status').textContent.startsWith('完了')&&document.querySelectorAll('#rows tr').length===20)
  assert.equal(await p.locator('#scope').inputValue(),'E');assert.equal(await p.locator('#year').inputValue(),'2')
  const e=p.locator('#rows tr').filter({hasText:'街道交易あり'}).filter({hasText:'食料不足地 E'})
  assert.equal(await e.locator('td').nth(5).innerText(),'70.49');assert.equal(await e.locator('td').nth(7).innerText(),'0')
  assert.equal(await p.locator('#traceRows tr').count(),3);assert.match(await p.locator('#traceRows').innerText(),/成立.*輸送枠不足.*購買力不足/s)
  await p.selectOption('#year','3');assert.match(await p.locator('#traceRows tr').first().innerText(),/輸送枠不足/);assert.match(await p.locator('#traceSettlements').innerText(),/A → B → C/)
  await p.selectOption('#year','5');assert.match(await p.locator('#traceRows tr').first().innerText(),/売却可能な食料がなくなった/);assert.equal(await p.locator('#rows tr').count(),20)
  await p.selectOption('#scope','all');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);assert.equal(d.suggestedFilename(),'civitas-lab-trade-42.json')
  await p.selectOption('#experiment','growth');await ready()
  assert.equal(await p.locator('#year').inputValue(),'4');assert.equal(await p.locator('#growthRows tr').count(),10);assert.equal(await p.locator('#growthHistory tr').count(),10)
  const build=p.locator('#growthRows tr').filter({hasText:'設備自律成長'}).filter({has:p.locator('td:nth-child(2)',{hasText:/^B$/})})
  assert.equal(await build.locator('td').nth(2).innerText(),'11');assert.equal(await build.locator('td').nth(3).innerText(),'9')
  await p.selectOption('#experiment','workers');await ready()
  assert.equal(await p.locator('#year').inputValue(),'2');assert.equal(await p.locator('#scope').inputValue(),'B');assert.equal(await p.locator('#workerHistory tr').count(),15)
  const wage=p.locator('#workerHistory tr').filter({hasText:'応募拡大・競争賃金'}).filter({has:p.locator('td:nth-child(2)',{hasText:/^2年$/})})
  assert.equal(await wage.locator('td').nth(4).innerText(),'814.56');assert.equal(await wage.locator('td').nth(7).innerText(),'794.55')
  assert.equal(await p.locator('#workerContracts tr').filter({hasText:'応募拡大・競争賃金'}).first().locator('td').nth(2).innerText(),'B → C')
  await p.selectOption('#experiment','cargo');await ready()
  assert.equal(await p.locator('#scope').inputValue(),'B');assert.equal(await p.locator('#year').inputValue(),'4')
  assert.equal(await p.locator('#cargoHistory tr').count(),10)
  assert.equal(await p.locator('#cargoContracts tr').count(),18)
  assert.match(await p.locator('#cargoContracts').innerText(),/A → B/)
  await p.selectOption('#experiment','entrepreneur');await ready()
  assert.equal(await p.locator('#year').inputValue(),'4')
  assert.equal(await p.locator('#entrepreneurHistory tr').count(),10)
  assert.equal(await p.locator('#entrepreneurContracts tr').count(),18)
  const venture=p.locator('#entrepreneurHistory tr').filter({hasText:'労働者出資の商人'}).filter({has:p.locator('td:nth-child(2)',{hasText:/^4年$/})})
  assert.equal(await venture.locator('td').nth(3).innerText(),'1.16')
  assert.equal(await venture.locator('td').nth(9).innerText(),'80.46')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.equal(errors.length,0,errors.join('\n'))
  if(process.env.LAB_SCREENSHOT_DIR)await p.screenshot({path:process.env.LAB_SCREENSHOT_DIR+'/civ259-'+viewport.width+'.png',fullPage:true})
  console.log(JSON.stringify({economicsLabBrowser:{viewport,trade:true,population:true,transportGrowth:true,workerMarket:true,temporaryCargo:true,entrepreneur:true,yearSelector:true,graphScope:true,jsonExport:true,noHorizontalOverflow:true}}))
  await p.close()
 }
}finally{await b.close()}
