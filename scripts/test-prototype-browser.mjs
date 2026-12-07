import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true})
try{
 for(const viewport of [{width:1200,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('http://127.0.0.1:8000/prototype/',{waitUntil:'domcontentloaded'})
  await page.getByText('準備完了',{exact:true}).waitFor({timeout:90000})
  await page.locator('#tiles').fill('12');await page.locator('#new').click()
  await page.getByText('保存済み：0年',{exact:true}).waitFor()
  await page.locator('#ten').click();await page.getByText('保存済み：10年',{exact:true}).waitFor({timeout:90000})
  await page.reload();await page.getByText('保存済み：10年',{exact:true}).waitFor({timeout:90000})
  await page.locator('#hundred').click();await page.getByText('保存済み：110年',{exact:true}).waitFor({timeout:90000})
  assert.equal(await page.locator('#rows tr').count(),12)
  assert.equal(await page.locator('#map').getAttribute('width'),'720')
  assert.equal(await page.locator('#map').getAttribute('height'),'720')
  assert.match(await page.locator('#rows tr').first().innerText(),/region:/)
  assert.equal(await page.locator('#rows tr').first().locator('td').count(),9)
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/world/maps/natural-earth-v1.png')&&r.responseEnd>0)),true)
  assert.match(await page.locator('#metrics').innerText(),/国家 [1-9]/)
  assert.match(await page.locator('#metrics').innerText(),/宗教 [1-9]/)
  assert.match(await page.locator('#metrics').innerText(),/政党 [1-9]/)
  assert.equal(errors.length,0,errors.join('\n'))
  console.log(JSON.stringify({viewport,years:110,activeTiles:12,reload:true,events:true}))
  await page.close()
 }
}finally{await browser.close()}
