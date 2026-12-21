// Run against a static server rooted at the repository.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const url=process.env.CIVITAS_LAB_URL??'http://127.0.0.1:8000/prototype/economics-lab.html'
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})})
try{
 for(const viewport of [{width:1200,height:900},{width:390,height:844}]){
  const p=await b.newPage({viewport,acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForFunction(()=>document.getElementById('status').textContent.startsWith('完了'))
  assert.equal(await p.locator('#rows tr').count(),6);assert.match(await p.locator('#allocation').innerText(),/212人.*88人.*0人/)
  await p.selectOption('#experiment','trade');await p.waitForFunction(()=>document.getElementById('status').textContent.startsWith('完了')&&document.querySelectorAll('#rows tr').length===20)
  assert.equal(await p.locator('#scope').inputValue(),'E');assert.equal(await p.locator('#year').inputValue(),'2')
  const e=p.locator('#rows tr').filter({hasText:'街道交易あり'}).filter({hasText:'食料不足地 E'})
  assert.equal(await e.locator('td').nth(5).innerText(),'70.49');assert.equal(await e.locator('td').nth(7).innerText(),'0')
  await p.selectOption('#year','5');assert.equal(await p.locator('#rows tr').count(),20)
  await p.selectOption('#scope','all');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);assert.equal(d.suggestedFilename(),'civitas-lab-trade-42.json')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.equal(errors.length,0,errors.join('\n'))
  if(process.env.LAB_SCREENSHOT_DIR)await p.screenshot({path:process.env.LAB_SCREENSHOT_DIR+'/civ259-'+viewport.width+'.png',fullPage:true})
  console.log(JSON.stringify({economicsLabBrowser:{viewport,trade:true,population:true,yearSelector:true,graphScope:true,jsonExport:true,noHorizontalOverflow:true}}))
  await p.close()
 }
}finally{await b.close()}
