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
