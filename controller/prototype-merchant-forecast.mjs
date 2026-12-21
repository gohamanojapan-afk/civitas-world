// Forecast uses only information available at the decision date.
// History is oldest to newest, in the same quote units as currentQuote.
// Seasonal premium is a previously estimated log price ratio, not future data.
export function forecastMerchantQuote({currentQuote,history=[],seasonalPremium=0,stockCoverage=1,horizon=1}){
 if(!Number.isFinite(currentQuote)||currentQuote<=0)throw RangeError('currentQuote')
 if(!Array.isArray(history)||history.some(v=>!Number.isFinite(v)||v<=0))throw RangeError('history')
 if(!Number.isFinite(seasonalPremium)||!Number.isFinite(stockCoverage)||stockCoverage<0||!Number.isFinite(horizon)||horizon<0||horizon>1)throw RangeError('forecast inputs')
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
 const recent=[...history.slice(-4),currentQuote]
 const changes=recent.slice(1).map((v,i)=>clamp(Math.log(v/recent[i]),-.5,.5))
 const trend=changes.length?changes.reduce((a,b)=>a+b,0)/changes.length:0
 const scarcity=clamp(1-stockCoverage,-1,1)
 const logChange=clamp(horizon*(.35*trend+.35*clamp(seasonalPremium,-1,1)+.3*scarcity),-Math.log(2),Math.log(2))
 return {expectedQuote:currentQuote*Math.exp(logChange),trend,scarcity,logChange}
}
