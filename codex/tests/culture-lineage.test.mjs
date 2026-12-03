import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/culture-lineage.mjs';
test('accumulation not capped',()=>assert.equal(m.describeCultureState({cultureId:'c',creativity:1,accumulation:1e9,prevalence:1,diversity:1,preservation:1,internationalInfluence:1}).state.accumulation,1e9));
test('fusion retains parents',()=>{const x={kind:'fusion',child:'c',parents:['a','b'],evidenceId:'e'};assert.equal(m.describeCultureLineage(x).retainParents,true);assert.throws(()=>m.describeCultureLineage({...x,parents:['a','a']}))});
test('artist affiliations separate',()=>assert.equal(m.describeArtistIdentity({artistId:'a',stateId:'s',ethnicityId:'e',patronId:'p'}).patronId,'p'));
