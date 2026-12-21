import test from 'node:test'
import assert from 'node:assert/strict'
import {forecastMerchantQuote as forecast} from '../../controller/prototype-merchant-forecast.mjs'
test('neutral observations retain current price',()=>{
 assert.equal(forecast({currentQuote:2}).expectedQuote,2)
})
test('rising prices and scarcity increase expectations',()=>{
 assert.ok(forecast({currentQuote:2,history:[1,1.5],stockCoverage:.3,seasonalPremium:.2}).expectedQuote>2)
})
test('falling prices and excess stock decrease expectations',()=>{
 assert.ok(forecast({currentQuote:2,history:[4,3],stockCoverage:2,seasonalPremium:-.2}).expectedQuote<2)
})
test('zero horizon retains current price and extreme inputs remain bounded',()=>{
 assert.equal(forecast({currentQuote:2,stockCoverage:0,horizon:0}).expectedQuote,2)
 const q=forecast({currentQuote:2,history:[.001],seasonalPremium:100,stockCoverage:0}).expectedQuote
 assert.ok(q>=1&&q<=4)
})
test('invalid inputs rejected',()=>{
 for(const args of [{currentQuote:0},{currentQuote:2,history:[NaN]},{currentQuote:2,stockCoverage:-1},{currentQuote:2,horizon:2}])assert.throws(()=>forecast(args),RangeError)
})
