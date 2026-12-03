import {test} from 'node:test'
import assert from 'node:assert/strict'
import {convertQuantity,exactStockResidual,floatingStockResidual} from '../src/models/quantity.mjs'
test('mass conversion',()=>assert.equal(convertQuantity(2,{dimension:'mass',scale:1000},{dimension:'mass',scale:1}),2000))
test('incompatible dimensions rejected',()=>assert.throws(()=>convertQuantity(1,{dimension:'mass',scale:1},{dimension:'time',scale:1})))
test('exact stock conservation beyond safe integer',()=>assert.equal(exactStockResidual(9007199254740993n,9007199254740994n,[2n],[1n]),0n))
test('missing stock detected',()=>assert.equal(exactStockResidual(10n,8n,[],[1n]),1n))
test('floating residual tolerances',()=>{assert.equal(floatingStockResidual(.1,.3,[.2],[],1e-12,0).balanced,true);assert.equal(floatingStockResidual(10,8,[],[1],1e-12,0).balanced,false)})
