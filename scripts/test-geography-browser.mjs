import { chromium } from "playwright";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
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
  const downloadPromise=page.waitForEvent("download");
  await page.locator("#save").click();
  const download=await downloadPromise;
  const saved=JSON.parse(await readFile(await download.path(),"utf8"));
  const fixed=await page.evaluate(async()=>await fetch("./world/data/earth-v1.json").then(r=>r.json()));
  const identity=t=>({id:t.id,lon:t.lon,lat:t.lat,ring:t.ring,neighbors:t.neighbors,areaKm2:t.areaKm2});
  assert.deepEqual(saved.tiles.map(identity),fixed.tiles.map(identity));
  assert.deepEqual(saved.regions,fixed.regions);
  await page.locator("#seed").fill("44");
  await page.locator("#generate").click();
  await page.locator("#load").setInputFiles({name:"world-43.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(saved))});
  await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("seed 43"));
  const restoredPromise=page.waitForEvent("download");
  await page.locator("#save").click();
  const restored=JSON.parse(await readFile(await (await restoredPromise).path(),"utf8"));
  assert.deepEqual(restored,saved);
  console.log(JSON.stringify({viewport,saveRestore:true,permanentIdentityCount:saved.tiles.length}));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({viewport,startupMs,selection:true,zoomPan:true,layerSwitch:true,regenerate:true}));
  await page.close();
 }
}finally{await browser.close();}
