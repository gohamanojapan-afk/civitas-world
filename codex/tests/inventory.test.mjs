import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=n=>JSON.parse(readFileSync(new URL('../'+n,import.meta.url),'utf8'));
test('inventory and triage cover identical unique approval keys',()=>{const a=read('approval-inventory.json').rows,b=read('role-triage.json').rows;const key=x=>x.model+':'+x.ordinal;assert.equal(a.length,1767);assert.equal(new Set(a.map(key)).size,1767);assert.deepEqual(b.map(key),a.map(key))});
test('triage is not semantic review',()=>{const a=read('role-triage.json');assert.match(a.status,/not semantic review/);assert.ok(a.rows.every(x=>!Object.hasOwn(x,'review')));});
test('SM02 summary roles cover all 38 rows',()=>{const a=read('approval-inventory.json').rows.filter(x=>x.model==='SM-02');assert.equal(a.length,38);assert.ok(a.every(x=>x.review!=='pending'&&x.roles.length))});
