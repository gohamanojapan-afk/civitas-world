import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedForageStep} from '../src/models/dawn-lab-mixed-forage.mjs';
function run(n=48,dryLeafFraction=.3){let s={grass:0,grassLitter:0,wood:1000,leaf:0,woodLitter:0},rows=[];for(let i=0;i<100*n;i++){const m=i%n,moisture=m>=5*n/12&&m<9*n/12?1:0;const r=mixedForageStep(s,{moisture,grassCapacity:600,woodCapacity:2000,dryLeafFraction},1/n);assert.ok(Math.abs(r.residual)<1e-8);s=r.state;if(i>=99*n)rows.push(s);}return rows;}
test('seasonal woody persistence and mass ledger',()=>{const a=run();assert.ok(a.at(-1).wood>0);assert.ok(a.at(-1).leaf>0);assert.ok(a.at(-1).grass<.3*Math.max(...a.map(x=>x.grass)));});
test('dry foliage and refinement',()=>{const a=run(),b=run(192),c=run(48,0);assert.ok(a.at(-1).leaf>c.at(-1).leaf);for(const k of Object.keys(a[0]))assert.ok(Math.abs(a.at(-1)[k]-b.at(-1)[k])/Math.max(1,b.at(-1)[k])<.04);});
