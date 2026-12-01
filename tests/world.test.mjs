import test from "node:test";import assert from "node:assert/strict";import {generate,validate,area} from "../world/state.mjs";
test("deterministic generation and validation",()=>{let land=([lon,lat])=>lon>0&&lon<20&&lat>0&&lat<20;let a=validate(generate(42,land));assert.deepEqual(a,generate(42,land));assert.notDeepEqual(a,generate(43,land));assert.deepEqual(validate(JSON.parse(JSON.stringify(a))),a)});
test("sphere area",()=>assert.ok(Math.abs(area(-90,90,360)-4*Math.PI*6371**2)<1e-6));
test("reject duplicate IDs",()=>{let w=generate(1,([x,y])=>x>0&&x<10&&y>0&&y<10);w.tiles.push(w.tiles[0]);assert.throws(()=>validate(w))});
