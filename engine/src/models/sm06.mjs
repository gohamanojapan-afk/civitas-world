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
