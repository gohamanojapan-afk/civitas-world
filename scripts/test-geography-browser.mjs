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
  const selectedId=await page.locator("#detail dt").filter({hasText:/^タイルID$/}).locator("xpath=following-sibling::dd[1]").innerText();
  const reference=await page.evaluate(async id=>{
    const data=await fetch("./world/data/terrain-v1.json").then(r=>r.json());
    return data.tiles.find(t=>t.id===id);
  },selectedId);
  assert(reference,"Selected tile must have a terrain reference");
  const detail=label=>page.locator("#detail dt").filter({hasText:label}).locator("xpath=following-sibling::dd[1]").innerText();
  assert.equal(await detail(/^標高（標本平均）$/),reference.elevationM+" m（ETOPO）");
  assert.equal(await detail(/^標本起伏$/),reference.reliefM+" m");
  assert.equal(await detail(/^地形推定$/),({plain:"平野",hills:"丘陵",mountain:"山岳"})[reference.terrainEstimate]);
  assert.match(await page.locator("#detail").innerText(),/標本には海底が含まれる可能性/);
  if(Object.hasOwn(reference,"landSampleCount")){
    assert.equal(await detail(/^陸域標本数$/),String(reference.landSampleCount));
    assert.equal(await detail(/^陸域平均標高$/),reference.landElevationM==null?"未取得":reference.landElevationM+" m");
    assert.equal(await detail(/^陸域標本起伏$/),reference.landReliefM==null?"未取得":reference.landReliefM+" m");
  }
  console.log(JSON.stringify({viewport,terrainReference:true,selectedId}));
  const water=await page.evaluate(async id=>{
    const [links,geo]=await Promise.all(["hydro-links-v1","hydrography-v1"].map(n=>fetch("./world/data/"+n+".json").then(r=>r.json())));
    return {link:links.tiles.find(t=>t.id===id),names:Object.fromEntries(geo.features.map(f=>[f.id,f.properties.name]))};
  },selectedId);
  assert(water.link);
  for(const [label,key] of [[/^河川（現代参考）$/,"riverIds"],[/^湖沼（現代参考）$/,"lakeIds"]]){
    const field=page.locator("#detail dt").filter({hasText:label}).locator("xpath=following-sibling::dd[1]");
    await page.waitForFunction(({label})=>{const dt=[...document.querySelectorAll("#detail dt")].find(e=>e.textContent===label);return dt&&dt.nextElementSibling&&!dt.nextElementSibling.textContent.includes("未取得");},{label:key==="riverIds"?"河川（現代参考）":"湖沼（現代参考）"},{timeout:30000});
    const actual=await field.innerText();
    for(const id of water.link[key])if(water.names[id])assert(actual.includes(water.names[id]),actual);
  }
  const soil=await page.evaluate(async id=>{
    const d=await fetch("./world/data/soil-vegetation-v1.json").then(r=>r.json());
    return d.tiles.find(t=>t.id===id).soil;
  },selectedId);
  assert(soil);
  for(const [key,label,unit] of [["pH","pH",""],["organicCarbonGKg","有機炭素"," g/kg"],["sandPercent","砂","%"],["clayPercent","粘土","%"]]){
    const expected=label+"："+(soil[key]==null?"未取得":soil[key]+unit);
    await page.locator("#detail div").filter({hasText:new RegExp("^"+expected.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,"\\$&")+"$")}).waitFor({timeout:30000});
  }
  const fractions=await page.evaluate(async id=>{const r=await fetch("./world/data/surface-fractions-v1.json");return r.ok?(await r.json()).tiles.find(t=>t.id===id):null;},selectedId);
  if(fractions){
    await page.locator("#detail h3").filter({hasText:"陸水面積比（地理参考・推定）"}).waitFor({timeout:30000});
    for(const [key,label] of [["landFraction","陸地"],["lakeFraction","湖沼"],["oceanFraction","海洋"],["unresolvedFraction","未分類"]])assert.equal(await detail(new RegExp("^"+label+"$")),(fractions[key]*100).toFixed(1)+"%");
    console.log(JSON.stringify({viewport,surfaceFractions:true}));
  }
  const labelsExist=await page.evaluate(async()=> (await fetch("./world/data/modern-labels-v1.json",{method:"HEAD"})).ok);
  if(labelsExist){
    await page.locator("#kind").selectOption("geography");
    await page.locator("#search").fill("日本");
    await page.locator("#entries button").first().waitFor({timeout:30000});
    await page.locator("#entries button").first().click();
    const found=JSON.parse(await page.locator("#definition").innerText());
    assert.equal(await detail(/^タイルID$/),found.id);
    assert(found.modernAdminCandidates.some(a=>a.nameJa==="日本"||a.name==="Japan"));
    assert.match(await page.locator("#mapTitle").innerText(),/地域地図/);
    assert.match(await page.locator("#detail").innerText(),/現代地理参照/);
    console.log(JSON.stringify({viewport,modernGeographySearch:true,selectedId:found.id}));
  }
  await page.locator("#localClimateFile").setInputFiles("world/data/climate-v1.json");
  await page.waitForFunction(()=>document.querySelector("#localClimateStatus").textContent.includes("WorldClim"));
  const climateId=await detail(/^タイルID$/);
  const climate=await page.evaluate(async id=>(await fetch("./world/data/climate-v1.json").then(r=>r.json())).tiles.find(t=>t.id===id),climateId);
  await page.locator("#climateMonth").selectOption("7");
  assert.equal(await detail(/^現代参考月平均気温$/),climate.monthlyTemperatureC[6]===null?"未取得":climate.monthlyTemperatureC[6]+" ℃");
  assert.equal(await detail(/^現代参考月降水量$/),climate.monthlyPrecipitationMm[6]===null?"未取得":climate.monthlyPrecipitationMm[6]+" mm");
  await page.locator("#mode").selectOption("local-rain");
  assert.match(await page.locator("#mapNote").innerText(),/現代参照降水量/);
  console.log(JSON.stringify({viewport,localClimateImport:true,monthlyClimateDetail:true}));
  const localId=await detail(/^タイルID$/);
  const fixtures=await page.evaluate(async id=>{
    const raw=await fetch("./world/data/earth-v1.json").then(r=>r.arrayBuffer()),earth=JSON.parse(new TextDecoder().decode(raw));
    const earthSha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),v=>v.toString(16).padStart(2,"0")).join("");
    return {basins:{earthSha256,source:"HydroBASINS v1c standard level 6",basins:[{id:1,nextDown:2,areaKm2:10,upstreamAreaKm2:10},{id:2,nextDown:0,areaKm2:20,upstreamAreaKm2:30}],tiles:earth.tiles.map(t=>({id:t.id,basinIds:t.id===id?[1]:[]}))},resources:{earthSha256,tiles:earth.tiles.map(t=>({id:t.id,coverage:"unknown",mineralOccurrenceIds:t.id===id?["mrds:fixture"]:[],coalMineIds:[],petroleumAssessmentProvinceIds:[]}))}};
  },localId);
  await page.locator("#localBasinFile").setInputFiles({name:"basin-fixture.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fixtures.basins))});
  await page.waitForFunction(()=>document.querySelector("#localBasinStatus").textContent.includes("読込済み"));
  assert.match(await page.locator("#detail").textContent(),/下流経路：1 → 2/);
  await page.locator("#localResourceFile").setInputFiles({name:"resource-fixture.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fixtures.resources))});
  await page.waitForFunction(()=>document.querySelector("#localResourceStatus").textContent.includes("読込済み"));
  assert.match(await page.locator("#detail").textContent(),/鉱物産出記録：1件/);
  assert.match(await page.locator("#detail").textContent(),/mrds:fixture/);
  console.log(JSON.stringify({viewport,localBasinFixture:true,localResourceFixture:true}));
  const localBundle={version:1,kind:"civitas-local-geography",earthSha256:fixtures.basins.earthSha256,references:{basins:fixtures.basins,resources:fixtures.resources}};
  await page.locator("#localBundleFile").setInputFiles({name:"local-geography-bundle.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(localBundle))});
  await page.waitForFunction(()=>document.querySelector("#localBundleStatus").textContent.includes("読込済み：流域・資源"));
  console.log(JSON.stringify({viewport,localBundleImport:true}));
  const transportFixture=await page.evaluate(async hash=>{
    const earth=await fetch("./world/data/earth-v1.json").then(r=>r.json()),by=new Map(earth.tiles.map(t=>[t.id,t]));
    const a=earth.tiles.find(t=>t.neighbors.some(id=>by.has(id)&&by.get(id).neighbors.includes(t.id))),b=by.get(a.neighbors.find(id=>by.has(id)&&by.get(id).neighbors.includes(a.id)));
    return {a:a.id,b:b.id,physical:{earthSha256:hash,edges:[{a:a.id,b:b.id,distanceKm:70,arcSurfaceSamples:{land:17,lake:0,ocean:0,unresolved:0}}]},water:{earthSha256:hash,permanentLandSurfaceReference:earth.tiles.map(t=>({id:t.id,surfaceReference:"land"})),nodes:[],edges:[],shore:[]}};
  },fixtures.basins.earthSha256);
  const routeBundle={...localBundle,references:{...localBundle.references,physical:transportFixture.physical,water:transportFixture.water}};
  await page.locator("#localBundleFile").setInputFiles({name:"local-transport-fixture.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(routeBundle))});
  await page.waitForFunction(()=>document.querySelector("#localBundleStatus").textContent.includes("交通網"));
  await page.locator("#routeCompute").evaluate(e=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS")p.open=true});
  await page.locator("#routeStart").fill(transportFixture.a);
  await page.locator("#routeEnd").fill(transportFixture.b);
  await page.locator("#routeCompute").click();
  assert.match(await page.locator("#routeStatus").textContent(),/70\.0 km \/ 1区間/);
  await page.locator("#routeClear").click();
  assert.equal(await page.locator("#routeStatus").textContent(),"交通網読込済み");
  console.log(JSON.stringify({viewport,localRoutePreview:true,syntheticEdgeFixture:true}));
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
