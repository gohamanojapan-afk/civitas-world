// SM-06 §§13–14. All amounts use the same currency and integer accounting unit.
import { finite, fraction, nonnegative } from './numeric.mjs'
export function balanceSheetEquity(assets, liabilities) {
  if (typeof assets !== 'bigint' || typeof liabilities !== 'bigint' || assets < 0n || liabilities < 0n) {
    throw new RangeError('assets and liabilities must be nonnegative bigint amounts')
  }
  return assets - liabilities
}

export function debtRatioAfterPeriod(debtRatio, effectiveInterest, growth, primaryBalance) {
  nonnegative(debtRatio, 'debt ratio')
  finite(effectiveInterest, 'effective interest')
  finite(growth, 'growth')
  finite(primaryBalance, 'primary balance')
  if (effectiveInterest < -1 || growth <= -1) throw new RangeError('invalid interest or growth factor')
  return finite(((1 + effectiveInterest) / (1 + growth)) * debtRatio - primaryBalance, 'resulting debt ratio')
}

// SM-06 §§29–32. Each category uses the same currency and accounting period.
export function collectedTaxes(categories) {
  return finite(categories.reduce((total, { base, rate, compliance, capacity }) => {
    return total + nonnegative(base, 'tax base') * nonnegative(rate, 'statutory tax rate') *
      fraction(compliance, 'compliance') * fraction(capacity, 'collection capacity')
  }, 0), 'tax revenue')
}

// SM-06 §§17–21. The probabilities and interest apply to the same period.
export function expectedLoanReturn(principal, interest, defaultProbability, lossGivenDefault, cost) {
  nonnegative(principal, 'principal')
  finite(interest, 'interest')
  const expectedLossRate = fraction(defaultProbability, 'default probability') *
    fraction(lossGivenDefault, 'loss given default')
  return finite((interest - expectedLossRate) * principal - nonnegative(cost, 'cost'), 'loan return')
}

// §§14–16: same-bank balance-sheet projection, integer currency units; no ledger mutation.
export function bankCreditProjection(loans,deposits,equity,issued,repaid,writtenOff){for(const v of [loans,deposits,issued,repaid,writtenOff])if(typeof v!=='bigint'||v<0n)throw new RangeError('invalid monetary amount');if(typeof equity!=='bigint')throw new RangeError('invalid equity');if(repaid>loans+issued||repaid>deposits+issued||writtenOff>loans+issued-repaid)throw new RangeError('infeasible credit flow');return {loans:loans+issued-repaid-writtenOff,deposits:deposits+issued-repaid,equity:equity-writtenOff}}
 // §19: signed base rate and inflation; risk premiums nonnegative.
export function nominalLoanRate(base,inflation,credit,liquidity,term){return finite(finite(base,'base')+finite(inflation,'inflation')+nonnegative(credit,'credit')+nonnegative(liquidity,'liquidity')+nonnegative(term,'term'),'rate')}
 // §21: bank period income, explicit losses.
export function bankIncome(interest,fees,funding,losses){for(const v of [interest,fees,funding,losses])nonnegative(v,'amount');return finite(interest+fees-funding-losses,'income')}
 // §27: policy candidate only.
export function taylorRate(neutral,inflation,target,gap,alpha,beta){return finite(finite(neutral,'neutral')+finite(inflation,'inflation')+nonnegative(alpha,'alpha')*(inflation-finite(target,'target'))+nonnegative(beta,'beta')*finite(gap,'gap'),'policy candidate')}
 // §§7–10: identity diagnostic, not a causal price model.
export function quantityIdentityResidual(money,velocity,price,output){for(const v of [money,velocity,price,output])nonnegative(v,'input');return finite(money*velocity-price*output,'residual')}
 // §48: signed cash flows; rate per period.
export function discountedCashFlows(flows,terminal,rate){finite(rate,'rate');finite(terminal,'terminal');if(rate<=-1||!flows.length)throw new RangeError('invalid discount inputs');return finite(flows.reduce((s,v,i)=>s+finite(v,'flow')/(1+rate)**(i+1),0)+terminal/(1+rate)**flows.length,'present value')}
 // §52: collateral valuation independent of liquidation decision.
export function leveragedEquity(assetValue,debt){nonnegative(assetValue,'assets');nonnegative(debt,'debt');return {equity:assetValue-debt,margin:assetValue===0?null:(assetValue-debt)/assetValue}}

// §18: candidate incremental lending limits, same currency and period.
export function lendingHeadroom(equity,riskWeightedAssets,minCapitalRatio,newRiskWeight,liquidityLimit,borrowerLimit){finite(equity,'equity');nonnegative(riskWeightedAssets,'risk assets');fraction(minCapitalRatio,'capital ratio');nonnegative(newRiskWeight,'risk weight');nonnegative(liquidityLimit,'liquidity limit');nonnegative(borrowerLimit,'borrower limit');const k=minCapitalRatio*newRiskWeight;const capital=k===0?(equity<minCapitalRatio*riskWeightedAssets?0:Infinity):Math.max(0,(equity-minCapitalRatio*riskWeightedAssets)/k);return Math.min(capital,liquidityLimit,borrowerLimit)}
// §54: cash flows and yield per coupon period.
export function bondPresentValue(coupons,face,yieldRate){coupons.forEach(v=>nonnegative(v,'coupon'));return discountedCashFlows(coupons,nonnegative(face,'face'),yieldRate)}
// §§59–62: domestic currency per foreign unit.
export function purchasingPowerParity(domesticBasket,foreignBasket){nonnegative(domesticBasket,'domestic basket');nonnegative(foreignBasket,'foreign basket');if(domesticBasket===0||foreignBasket===0)throw new RangeError('positive basket prices required');return finite(domesticBasket/foreignBasket,'PPP')}
export function exchangeRateAfter(rate,ppp,orderSignal,riskSignal,coefficients){for(const v of [rate,ppp])nonnegative(v,'rate');if(rate===0||ppp===0||coefficients.length!==3)throw new RangeError('invalid FX inputs');coefficients.forEach(v=>nonnegative(v,'coefficient'));const change=finite(coefficients[0]*finite(orderSignal,'order')+coefficients[1]*(Math.log(ppp)-Math.log(rate))+coefficients[2]*finite(riskSignal,'risk'),'log change');const result=finite(Math.exp(Math.log(rate)+change),'exchange rate');if(result===0)throw new RangeError('FX underflow');return result}
// §§64–67: signed integer accounting amounts, common reporting currency.
export function internationalBalanceResidual(current,capital,financial,errors=0n){for(const v of [current,capital,financial,errors])if(typeof v!=='bigint')throw new RangeError('integer currency required');return current+capital-financial+errors}
export function externalNetAssetsAfter(opening,financial,valuation,other){for(const v of [opening,financial,valuation,other])if(typeof v!=='bigint')throw new RangeError('integer currency required');return opening+financial+valuation+other}
// §§33–34: interest separate from primary expenditure.
export function fiscalBalances(revenue,primarySpending,interest){for(const v of [revenue,primarySpending,interest])nonnegative(v,'amount');const primary=finite(revenue-primarySpending,'primary balance');return {primary,overall:finite(primary-interest,'overall balance')}}
 // §§75–77: price index expressed as a ratio, not base-100.
export function realDisposableIncome(incomes,taxes,priceIndex){if(incomes.length!==6)throw new RangeError('six income categories required');nonnegative(taxes,'taxes');nonnegative(priceIndex,'price index');if(priceIndex===0)throw new RangeError('positive price index required');return finite((incomes.reduce((s,v)=>s+finite(v,'income'),0)-taxes)/priceIndex,'real income')}

// §49: approved log-price candidate, signals per update interval.
export function assetPriceAfter(price,fairValue,order,momentum,coefficients){for(const v of [price,fairValue])nonnegative(v,'price');if(price===0||fairValue===0||coefficients.length!==3)throw new RangeError('invalid valuation');coefficients.forEach(v=>nonnegative(v,'coefficient'));const change=finite(coefficients[0]*finite(order,'order')+coefficients[1]*(Math.log(fairValue)-Math.log(price))+coefficients[2]*finite(momentum,'momentum'),'log change');const result=finite(Math.exp(Math.log(price)+change),'price');if(result===0)throw new RangeError('price underflow');return result}
// §§52–53: candidate collateral and margin diagnostics; no liquidation execution.
export function collateralHeadroom(value,debt,ltv){nonnegative(value,'value');nonnegative(debt,'debt');fraction(ltv,'ltv');return Math.max(0,value*ltv-debt)}
export function marginRestoration(value,debt,minimum){nonnegative(value,'value');nonnegative(debt,'debt');fraction(minimum,'minimum');const gap=Math.max(0,debt-(1-minimum)*value);return {cashRepayment:gap,saleForRepayment:minimum===0?(gap===0?0:null):Math.min(value,gap/minimum),uncoveredDebt:Math.max(0,debt-value)}}
// §80: nominal debt deflated by a positive price ratio.
export function realDebtBurden(debt,priceIndex){nonnegative(debt,'debt');nonnegative(priceIndex,'price index');if(priceIndex===0)throw new RangeError('positive price index required');return finite(debt/priceIndex,'real debt')}
// §§38,68: funding gap, not a crisis declaration.
export function refinancingGap(maturing,interest,cash,newFunding){for(const v of [maturing,interest,cash,newFunding])nonnegative(v,'funding');return Math.max(0,finite(maturing+interest-cash-newFunding,'gap'))}
// §§69–71: eight independently supplied normalized scores and weights.
export function internationalCurrencyScore(values,weights){if(values.length!==8||weights.length!==8)throw new RangeError('eight dimensions required');values.forEach(v=>fraction(v,'score'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one');return values.reduce((s,v,i)=>s+v*weights[i],0)}

// §78: independent institutional axes, 0–100 as in source profile.
export function economicInstitutionProfile(values){if(values.length!==8)throw new RangeError('eight axes required');values.forEach(v=>{nonnegative(v,'axis');if(v>100)throw new RangeError('axis exceeds 100')});return Object.fromEntries(['privateProperty','marketFreedom','stateIntervention','redistribution','financialFreedom','tradeOpenness','laborProtection','capitalMobility'].map((k,i)=>[k,values[i]]))}
// §90: exact half-life adjustment; half-life is external.
export function monetaryAdjustment(current,target,years,halfLife){fraction(current,'current');fraction(target,'target');nonnegative(years,'years');nonnegative(halfLife,'half life');if(halfLife===0)throw new RangeError('positive half life required');return current+(target-current)*(-Math.expm1(-Math.LN2*years/halfLife))}
// §§25–28,90: delayed policy signal, no policy decision.
export function delayedPolicySignal(history,delay){if(!Number.isSafeInteger(delay)||delay<0)throw new RangeError('invalid delay');history.forEach(v=>finite(v,'signal'));return history.length<=delay?null:history[history.length-1-delay]}
// §§75–77: candidate weighted Gini for nonnegative holdings only.
export function nonnegativeWeightedGini(groups){const sorted=groups.map(({value,population})=>({value:nonnegative(value,'value'),population:nonnegative(population,'population')})).sort((a,b)=>a.value-b.value);const n=finite(sorted.reduce((s,g)=>s+g.population,0),'population'),total=finite(sorted.reduce((s,g)=>s+g.value*g.population,0),'holdings');if(n===0||total===0)return null;const active=sorted.filter(g=>g.population>0);if(active[0].value===active[active.length-1].value)return 0;let cumulative=0,area=0;for(const g of sorted){const next=cumulative+g.value*g.population/total;area+=(cumulative+next)*g.population/n;cumulative=next}return Math.max(0,Math.min(1,1-area))}
 // §68: reserve adequacy diagnostic, no crisis trigger.
export function foreignReserveCoverage(reserves,obligations){nonnegative(reserves,'reserves');nonnegative(obligations,'obligations');return obligations===0?null:finite(reserves/obligations,'coverage')}

// §§4–6: candidate weighted equilibrium trust; eight source dimensions.
export function currencyTrustTarget(scores,weights){if(scores.length!==8||weights.length!==8)throw new RangeError('eight axes required');scores.forEach(v=>fraction(v,'score'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one');return scores.reduce((s,v,i)=>s+v*weights[i],0)}
export function currencyChoiceProbabilities(utilities,beta){nonnegative(beta,'beta');if(!utilities.length)throw new RangeError('empty currency set');utilities.forEach(v=>finite(v,'utility'));if(beta===0)return utilities.map(()=>1/utilities.length);const peak=utilities.reduce((a,b)=>Math.max(a,b),-Infinity);const w=utilities.map(v=>Math.exp(beta*(v-peak)));const total=w.reduce((a,b)=>a+b,0);return w.map(v=>v/total)}
// §§7–10: separate demand components, common currency and date.
export function moneyDemand(transaction,precautionary,asset){return finite(nonnegative(transaction,'transaction')+nonnegative(precautionary,'precautionary')+nonnegative(asset,'asset'),'demand')}
export function observedMoneyVelocity(nominalOutput,moneyStock){nonnegative(nominalOutput,'output');nonnegative(moneyStock,'money');return moneyStock===0?null:finite(nominalOutput/moneyStock,'velocity')}
// Candidate fixed-basket index; no causal money-to-price assignment.
export function fixedBasketPriceIndex(basket){let base=0,current=0;for(const g of basket){const q=nonnegative(g.quantity,'quantity');base+=q*nonnegative(g.basePrice,'base price');current+=q*nonnegative(g.currentPrice,'current price')}finite(base,'base');finite(current,'current');return base===0?null:finite(current/base,'index')}
export function periodInflation(previous,current){nonnegative(previous,'previous');nonnegative(current,'current');if(previous===0)return null;return finite(current/previous-1,'inflation')}

// §§1–3: formation hazard only; no event execution.
export function moneyFormationHazard(base,utility,sensitivity,threshold){nonnegative(base,'base hazard');nonnegative(sensitivity,'sensitivity');finite(utility,'utility');finite(threshold,'threshold');if(sensitivity===0)return base/2;const z=sensitivity*(utility-threshold);return base/(1+Math.exp(-z))}
// §24: separate liquidity and solvency diagnostics.
export function bankStress(assets,liabilities,liquidAssets,due){for(const v of [assets,liabilities,liquidAssets,due])if(typeof v!=='bigint'||v<0n)throw new RangeError('integer amounts required');if(liquidAssets>assets)throw new RangeError('liquid assets exceed assets');return {equity:assets-liabilities,liquidityGap:due>liquidAssets?due-liquidAssets:0n,insolvent:assets<liabilities}}
// §63: domestic currency per foreign unit.
export function foreignCurrencyValue(amount,rate){nonnegative(rate,'exchange rate');if(rate===0)throw new RangeError('positive exchange rate required');return finite(finite(amount,'foreign amount')*rate,'domestic value')}
