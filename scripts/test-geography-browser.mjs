import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,hasTouch:viewport.width<700,isMobile:viewport.width<700});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const start=Date.now();
  await page.goto("http://127.0.0.1:8000/",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("29136"),{},{timeout:90000});
  const startupMs=Date.now()-start;
  const canvas=page.locator("#map");
  assert(await canvas.isVisible());
  const earth=await page.evaluate(async()=>{const d=await fetch("./world/data/earth-v1.json").then(r=>r.json());return d.tiles.reduce((a,b)=>Math.abs(b.lat-45)+Math.abs(b.lon-10)<Math.abs(a.lat-45)+Math.abs(a.lon-10)?b:a);});
  const box=await canvas.boundingBox(),r=348*(90-earth.lat)/180,lon=earth.lon*Math.PI/180;
  await canvas.click({position:{x:(360+r*Math.sin(lon))*box.width/720,y:(360+r*Math.cos(lon))*box.height/720}});
  assert.notEqual(await page.locator("#detail").innerText(),"地図を選択してください");
  await page.locator("#zoomIn").click();
  await page.locator("#panE").click();
  await page.locator("#global").click();
  for(const mode of ["terrain","soil-ph","soil-carbon","landcover"])await page.locator("#mode").selectOption(mode);
  await page.locator("#seed").fill("43");
  await page.locator("#generate").click();
  assert.match(await page.locator("#status").innerText(),/seed 43/);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({viewport,startupMs,selection:true,zoomPan:true,layerSwitch:true,regenerate:true}));
  await page.close();
 }
}finally{await browser.close();}
