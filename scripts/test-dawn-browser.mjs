import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({headless:true})
try{
 const page=await browser.newPage({viewport:{width:1100,height:950}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:8000/prototype/dawn.html')
 await page.waitForFunction(()=>document.getElementById('status').textContent.startsWith('観測データ'))
 assert.equal(await page.locator('#tileSelect option').count(),457)
 assert.match(await page.locator('#metrics').innerText(),/人間\s+100/)
 await page.selectOption('#arm','A')
 await page.waitForFunction(()=>document.getElementById('status').textContent.startsWith('観測データ'))
 assert.match(await page.locator('#metrics').innerText(),/人間\s+0/)
 await page.locator('#year').fill('0');assert.equal(await page.locator('#yearText').textContent(),'0')
 for(let i=0;i<6;i++)await page.selectOption('#layer',String(i))
 await page.selectOption('#species','0')
 await page.selectOption('#tileSelect','0')
 assert.equal(await page.locator('#detail dt').count(),13)
 await page.setViewportSize({width:390,height:844})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
 assert.deepEqual(errors,[])
 console.log('Dawn observer desktop/mobile controls and canvas smoke test passed')
}finally{await browser.close()}
